"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { render } from "@react-email/components";
import { resend } from "@/lib/resend";
import { ApplicationReceivedEmail } from "@/emails/application-received";
import { ApplicationSubmittedEmail } from "@/emails/application-submitted";
import { StatusChangedEmail } from "@/emails/status-changed";

async function getSessionOrThrow() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Non authentifié");
  return session;
}

// ─────────────────────────────────────────────
// 7.2 — SOUMETTRE UNE CANDIDATURE
// ─────────────────────────────────────────────

export async function submitApplication(data: {
  jobId: string;
  answers: { questionId: string; answer: string }[];
}): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();

  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    include: { resumeVersions: { where: { status: "PUBLISHED" }, orderBy: [{ isDefault: "desc" }, { publishedAt: "desc" }] }, user: true },
  });

  if (!candidate) return { success: false, error: "Profil candidat introuvable" };

  // Vérifications pré-requis (côté serveur)
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user?.emailVerified) {
    return { success: false, error: "Veuillez vérifier votre email avant de postuler." };
  }
  if (candidate.kycStatus !== "VERIFIED") {
    return { success: false, error: "Votre identité doit être vérifiée (KYC) avant de postuler." };
  }
  if (!candidate.firstName || !candidate.lastName || !candidate.phone || !candidate.countryId) {
    return { success: false, error: "Complétez votre profil (prénom, nom, téléphone, pays) avant de postuler." };
  }
  const defaultResume = candidate.resumeVersions.find((rv) => rv.isDefault) ?? candidate.resumeVersions[0];
  if (!defaultResume) {
    return { success: false, error: "Publiez au moins une version de CV avant de postuler." };
  }

  const job = await prisma.job.findUnique({
    where: { id: data.jobId, status: "PUBLISHED", deletedAt: null },
    include: { company: true, author: true },
  });

  if (!job) return { success: false, error: "Offre introuvable ou expirée" };

  // Unicité
  const existing = await prisma.application.findUnique({
    where: { jobId_candidateId: { jobId: data.jobId, candidateId: candidate.id } },
  });
  if (existing) return { success: false, error: "Vous avez déjà postulé à cette offre." };

  try {
    const app = await prisma.$transaction(async (tx) => {
      const application = await tx.application.create({
        data: {
          jobId: data.jobId,
          candidateId: candidate.id,
          resumeVersionId: defaultResume.id,
          status: "SUBMITTED",
        },
      });

      if (data.answers.length > 0) {
        await tx.applicationAnswer.createMany({
          data: data.answers.map((a) => ({
            applicationId: application.id,
            questionId: a.questionId,
            answer: a.answer,
          })),
        });
      }

      await tx.applicationStatusHistory.create({
        data: {
          applicationId: application.id,
          toStatus: "SUBMITTED",
          changedById: session.user.id,
        },
      });

      return application;
    });

    // Notification in-app pour le recruteur
    await prisma.notification.create({
      data: {
        userId: job.authorId,
        type: "APPLICATION_RECEIVED",
        title: "Nouvelle candidature",
        body: `${candidate.firstName} ${candidate.lastName} a postulé à "${job.title}"`,
        link: `/company/jobs/${job.id}/applications`,
      },
    });

    // Emails
    try {
      const recruiterHtml = await render(
        ApplicationReceivedEmail({
          candidateName: `${candidate.firstName} ${candidate.lastName}`,
          jobTitle: job.title,
          applicationId: app.id,
        })
      );
      await resend.emails.send({
        from: "Recr8t <noreply@recr8t.com>",
        to: job.author.email,
        subject: `Nouvelle candidature : ${candidate.firstName} ${candidate.lastName}`,
        html: recruiterHtml,
      });

      const candidateHtml = await render(
        ApplicationSubmittedEmail({
          firstName: candidate.firstName ?? "",
          jobTitle: job.title,
          companyName: job.company.name,
          applicationId: app.id,
        })
      );
      await resend.emails.send({
        from: "Recr8t <noreply@recr8t.com>",
        to: candidate.user.email,
        subject: `Votre candidature pour "${job.title}" a été envoyée`,
        html: candidateHtml,
      });
    } catch (emailErr) {
      console.error("[submitApplication] Email error:", emailErr);
    }

    // Trigger matching async
    computeMatchScoreAsync(candidate.id, data.jobId);

    revalidatePath(`/candidate/applications`);
    return { success: true };
  } catch (err) {
    console.error("[submitApplication]", err);
    return { success: false, error: "Erreur lors de la soumission" };
  }
}

// ─────────────────────────────────────────────
// 7.5 — CHANGER LE STATUT D'UNE CANDIDATURE
// ─────────────────────────────────────────────

const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  SUBMITTED: ["SHORTLISTED", "REJECTED"],
  SHORTLISTED: ["INTERVIEW", "REJECTED"],
  INTERVIEW: ["HIRED", "REJECTED"],
  REJECTED: [],
  HIRED: [],
};

export async function updateApplicationStatus(
  applicationId: string,
  newStatus: "SHORTLISTED" | "INTERVIEW" | "REJECTED" | "HIRED",
  note?: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();

  const member = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
  });
  if (!member || !["OWNER", "ADMIN", "RECRUITER"].includes(member.role)) {
    return { success: false, error: "Accès refusé" };
  }

  const app = await prisma.application.findFirst({
    where: { id: applicationId },
    include: {
      job: { include: { company: true } },
      candidate: { include: { user: true } },
    },
  });

  if (!app) return { success: false, error: "Candidature introuvable" };
  if (app.job.companyId !== member.companyId) return { success: false, error: "Accès refusé" };

  const allowed = VALID_STATUS_TRANSITIONS[app.status] ?? [];
  if (!allowed.includes(newStatus)) {
    return { success: false, error: `Transition ${app.status} → ${newStatus} non autorisée` };
  }

  await prisma.$transaction(async (tx) => {
    await tx.application.update({
      where: { id: applicationId },
      data: { status: newStatus },
    });

    await tx.applicationStatusHistory.create({
      data: {
        applicationId,
        fromStatus: app.status,
        toStatus: newStatus,
        changedById: session.user.id,
        note: note || null,
      },
    });
  });

  // Notification in-app pour le candidat
  const statusMessages: Record<string, string> = {
    SHORTLISTED: "Votre profil a retenu l'attention.",
    INTERVIEW: "Vous êtes invité(e) à un entretien.",
    REJECTED: "Votre candidature n'a pas été retenue cette fois.",
    HIRED: "Félicitations, vous avez été sélectionné(e) !",
  };

  await prisma.notification.create({
    data: {
      userId: app.candidate.user.id,
      type: "STATUS_CHANGED",
      title: "Mise à jour de votre candidature",
      body: `${app.job.title} : ${statusMessages[newStatus]}`,
      link: `/candidate/applications/${applicationId}`,
    },
  });

  // Email E13
  try {
    const html = await render(
      StatusChangedEmail({
        firstName: app.candidate.firstName ?? "",
        jobTitle: app.job.title,
        companyName: app.job.company.name,
        newStatus,
        message: statusMessages[newStatus],
        applicationId,
      })
    );
    await resend.emails.send({
      from: "Recr8t <noreply@recr8t.com>",
      to: app.candidate.user.email,
      subject: `Mise à jour de votre candidature — ${app.job.title}`,
      html,
    });
  } catch (err) {
    console.error("[updateApplicationStatus] Email error:", err);
  }

  revalidatePath(`/company/jobs/${app.job.id}/applications`);
  return { success: true };
}

// ─────────────────────────────────────────────
// Matching async (déclenché à la candidature)
// ─────────────────────────────────────────────
async function computeMatchScoreAsync(candidateId: string, jobId: string) {
  try {
    const { computeAndSaveMatchScore } = await import("@/lib/matching");
    await computeAndSaveMatchScore(candidateId, jobId);
  } catch (err) {
    console.error("[computeMatchScoreAsync]", err);
  }
}
