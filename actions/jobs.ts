"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { detectContactInJobFields } from "@/lib/contact-detector";
import { logAudit } from "@/lib/audit";
import slugify from "slugify";
import crypto from "crypto";
import { z } from "zod";

function makeJobSlug(title: string, companyName: string) {
  const base = slugify(`${title} ${companyName}`, { lower: true, strict: true });
  return `${base}-${crypto.randomBytes(3).toString("hex")}`;
}

async function getSessionOrThrow() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Non authentifié");
  return session;
}

async function getMembershipOrThrow(userId: string) {
  const member = await prisma.companyMember.findFirst({
    where: { userId },
    include: { company: { include: { subscription: { include: { plan: true } } } } },
  });
  if (!member) throw new Error("Accès refusé — aucune entreprise associée");
  return member;
}

const JobDraftSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(20),
  missions: z.string().min(10),
  requirements: z.string().min(10),
  contractTypeId: z.string().cuid(),
  jobCategoryId: z.string().cuid(),
  experienceLevelId: z.string().cuid(),
  educationLevelId: z.string().cuid().optional().nullable(),
  countryId: z.string().cuid(),
  cityId: z.string().cuid().optional().nullable(),
  isRemote: z.boolean().default(false),
  salaryMin: z.number().int().positive().optional().nullable(),
  salaryMax: z.number().int().positive().optional().nullable(),
  salaryCurrency: z.string().default("XAF"),
  lang: z.enum(["FR", "EN"]).default("FR"),
  skills: z.array(z.object({ skillId: z.string().cuid(), isRequired: z.boolean().default(true) })).default([]),
  questions: z
    .array(
      z.object({
        text: z.string().min(3),
        type: z.enum(["TEXT", "YES_NO", "MULTIPLE_CHOICE"]),
        options: z.array(z.string()).optional().nullable(),
        order: z.number().int(),
        isRequired: z.boolean().default(false),
      })
    )
    .max(5)
    .default([]),
  templateId: z.string().cuid().optional().nullable(),
});

export type JobDraftInput = z.infer<typeof JobDraftSchema>;

export async function saveJobDraft(
  data: JobDraftInput,
  jobId?: string
): Promise<{ success: boolean; jobId?: string; error?: string }> {
  const session = await getSessionOrThrow();
  const member = await getMembershipOrThrow(session.user.id);

  if (!["OWNER", "ADMIN", "RECRUITER"].includes(member.role)) {
    return { success: false, error: "Rôle insuffisant pour créer une offre" };
  }

  const parsed = JobDraftSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: "Données invalides" };

  const d = parsed.data;
  const company = member.company;

  try {
    if (jobId) {
      // Update existing draft
      const existing = await prisma.job.findFirst({
        where: { id: jobId, companyId: company.id, status: "DRAFT" },
      });
      if (!existing) return { success: false, error: "Brouillon introuvable" };

      await prisma.$transaction(async (tx) => {
        await tx.job.update({
          where: { id: jobId },
          data: {
            title: d.title,
            description: d.description,
            missions: d.missions,
            requirements: d.requirements,
            contractTypeId: d.contractTypeId,
            jobCategoryId: d.jobCategoryId,
            experienceLevelId: d.experienceLevelId,
            educationLevelId: d.educationLevelId,
            countryId: d.countryId,
            cityId: d.cityId,
            isRemote: d.isRemote,
            salaryMin: d.salaryMin,
            salaryMax: d.salaryMax,
            salaryCurrency: d.salaryCurrency,
            lang: d.lang,
            templateId: d.templateId,
          },
        });

        await tx.jobSkill.deleteMany({ where: { jobId } });
        if (d.skills.length > 0) {
          await tx.jobSkill.createMany({
            data: d.skills.map((s) => ({ jobId: jobId!, skillId: s.skillId, isRequired: s.isRequired })),
          });
        }

        await tx.jobQuestion.deleteMany({ where: { jobId } });
        if (d.questions.length > 0) {
          await tx.jobQuestion.createMany({
            data: d.questions.map((q) => ({
              jobId: jobId!,
              text: q.text,
              type: q.type,
              options: q.options ?? undefined,
              order: q.order,
              isRequired: q.isRequired,
            })),
          });
        }
      });

      revalidatePath("/[locale]/company/jobs", "layout");
      return { success: true, jobId };
    } else {
      // Create new draft
      const slug = makeJobSlug(d.title, company.name);

      const job = await prisma.$transaction(async (tx) => {
        const j = await tx.job.create({
          data: {
            companyId: company.id,
            authorId: session.user.id,
            title: d.title,
            slug,
            description: d.description,
            missions: d.missions,
            requirements: d.requirements,
            contractTypeId: d.contractTypeId,
            jobCategoryId: d.jobCategoryId,
            experienceLevelId: d.experienceLevelId,
            educationLevelId: d.educationLevelId,
            countryId: d.countryId,
            cityId: d.cityId,
            isRemote: d.isRemote,
            salaryMin: d.salaryMin,
            salaryMax: d.salaryMax,
            salaryCurrency: d.salaryCurrency,
            lang: d.lang,
            status: "DRAFT",
            templateId: d.templateId,
          },
        });

        if (d.skills.length > 0) {
          await tx.jobSkill.createMany({
            data: d.skills.map((s) => ({ jobId: j.id, skillId: s.skillId, isRequired: s.isRequired })),
          });
        }

        if (d.questions.length > 0) {
          await tx.jobQuestion.createMany({
            data: d.questions.map((q) => ({
              jobId: j.id,
              text: q.text,
              type: q.type,
              options: q.options ?? undefined,
              order: q.order,
              isRequired: q.isRequired,
            })),
          });
        }

        return j;
      });

      revalidatePath("/[locale]/company/jobs", "layout");
      return { success: true, jobId: job.id };
    }
  } catch {
    return { success: false, error: "Erreur lors de la sauvegarde" };
  }
}

export async function publishJob(
  jobId: string
): Promise<{ success: boolean; error?: string; detectedContact?: string }> {
  const session = await getSessionOrThrow();
  const member = await getMembershipOrThrow(session.user.id);

  if (!["OWNER", "ADMIN", "RECRUITER"].includes(member.role)) {
    return { success: false, error: "Rôle insuffisant" };
  }

  const company = member.company;

  if (company.status !== "VERIFIED") {
    return { success: false, error: "Votre entreprise doit être vérifiée avant de publier des offres." };
  }

  const job = await prisma.job.findFirst({
    where: { id: jobId, companyId: company.id },
    include: { skills: true, questions: true },
  });

  if (!job) return { success: false, error: "Offre introuvable" };
  if (job.status === "PUBLISHED") return { success: false, error: "Offre déjà publiée" };

  // Guard plan FREE — max 3 offres actives
  const plan = company.subscription?.plan;
  if (plan && plan.maxActiveJobs !== -1) {
    const activeCount = await prisma.job.count({
      where: { companyId: company.id, status: "PUBLISHED" },
    });
    if (activeCount >= plan.maxActiveJobs) {
      return {
        success: false,
        error: `Votre plan ${plan.name} est limité à ${plan.maxActiveJobs} offre(s) active(s). Passez au plan PRO pour en publier davantage.`,
      };
    }
  }

  // Détection contact
  const detection = detectContactInJobFields({
    title: job.title,
    description: job.description,
    missions: job.missions,
    requirements: job.requirements,
  });

  if (detection.hasContact) {
    return {
      success: false,
      error: `Votre annonce contient un contact direct — retirez-le avant de publier.`,
      detectedContact: detection.match,
    };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000); // 60 jours

  await prisma.job.update({
    where: { id: jobId },
    data: { status: "PUBLISHED", publishedAt: now, expiresAt },
  });

  await logAudit({
    actorId: session.user.id,
    action: "job.published",
    targetType: "Job",
    targetId: jobId,
    metadata: { companyId: company.id, title: job.title },
  });

  // Déclencher alertes emploi de façon asynchrone
  triggerJobAlertsAsync(jobId);

  revalidatePath("/[locale]/company/jobs", "layout");
  return { success: true };
}

export async function closeJob(jobId: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const member = await getMembershipOrThrow(session.user.id);

  const job = await prisma.job.findFirst({ where: { id: jobId, companyId: member.companyId } });
  if (!job) return { success: false, error: "Offre introuvable" };
  if (job.status !== "PUBLISHED") return { success: false, error: "L'offre n'est pas publiée" };

  await prisma.job.update({ where: { id: jobId }, data: { status: "CLOSED" } });

  await logAudit({
    actorId: session.user.id,
    action: "job.closed",
    targetType: "Job",
    targetId: jobId,
  });

  revalidatePath("/[locale]/company/jobs", "layout");
  return { success: true };
}

export async function renewJob(jobId: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const member = await getMembershipOrThrow(session.user.id);

  const company = member.company;
  if (company.status !== "VERIFIED") {
    return { success: false, error: "Votre entreprise doit être vérifiée" };
  }

  const job = await prisma.job.findFirst({ where: { id: jobId, companyId: company.id } });
  if (!job) return { success: false, error: "Offre introuvable" };
  if (!["EXPIRED", "CLOSED"].includes(job.status)) {
    return { success: false, error: "Seules les offres expirées ou clôturées peuvent être renouvelées" };
  }

  // Guard plan — vérifie les limites d'offres actives comme pour publishJob
  const plan = company.subscription?.plan;
  if (plan && plan.maxActiveJobs !== -1) {
    const activeCount = await prisma.job.count({
      where: { companyId: company.id, status: "PUBLISHED" },
    });
    if (activeCount >= plan.maxActiveJobs) {
      return {
        success: false,
        error: `Votre plan ${plan.name} est limité à ${plan.maxActiveJobs} offre(s) active(s). Passez au plan PRO pour en publier davantage.`,
      };
    }
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

  await prisma.job.update({
    where: { id: jobId },
    data: { status: "PUBLISHED", publishedAt: now, expiresAt },
  });

  revalidatePath("/[locale]/company/jobs", "layout");
  return { success: true };
}

export async function deleteJobDraft(jobId: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const member = await getMembershipOrThrow(session.user.id);

  const job = await prisma.job.findFirst({ where: { id: jobId, companyId: member.companyId, status: "DRAFT" } });
  if (!job) return { success: false, error: "Brouillon introuvable" };

  await prisma.job.update({ where: { id: jobId }, data: { deletedAt: new Date() } });
  revalidatePath("/[locale]/company/jobs", "layout");
  return { success: true };
}

export async function incrementJobView(jobId: string): Promise<void> {
  await prisma.job.update({
    where: { id: jobId },
    data: { viewCount: { increment: 1 } },
  }).catch(() => null); // silencieux
}

// ─── Alertes emploi (déclenchement async) ────────────────────
async function triggerJobAlertsAsync(jobId: string): Promise<void> {
  try {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: { jobCategory: true },
    });
    if (!job) return;

    const alerts = await prisma.jobAlert.findMany({
      where: {
        isActive: true,
        OR: [
          { jobCategoryId: null },
          { jobCategoryId: job.jobCategoryId },
        ],
      },
      include: { user: true },
    });

    const now = new Date();
    const { JobAlertEmail } = await import("@/emails/job-alert");
    const { resend } = await import("@/lib/resend");
    const { render } = await import("@react-email/components");

    for (const alert of alerts) {
      // Vérifier critères additionnels
      if (alert.countryId && alert.countryId !== job.countryId) continue;
      if (alert.cityId && alert.cityId !== job.cityId) continue;
      if (alert.experienceLevelId && alert.experienceLevelId !== job.experienceLevelId) continue;
      if (alert.contractTypeId && alert.contractTypeId !== job.contractTypeId) continue;

      if (alert.frequency === "IMMEDIATE") {
        const html = await render(
          JobAlertEmail({
            jobTitle: job.title,
            jobSlug: job.slug,
            unsubscribeToken: alert.unsubscribeToken,
          })
        );
        await resend.emails.send({
          from: "Recr8t Alertes <alertes@recr8t.com>",
          to: alert.user.email,
          subject: `Nouvelle offre : ${job.title}`,
          html,
        });
      } else {
        // DAILY / WEEKLY — enregistrer en pending
        await prisma.jobAlertPending.upsert({
          where: { alertId_jobId: { alertId: alert.id, jobId } },
          update: {},
          create: { alertId: alert.id, jobId, createdAt: now },
        });
      }
    }
  } catch (err) {
    console.error("[triggerJobAlertsAsync]", err);
  }
}

// ─── JOB TEMPLATES (admin) ────────────────────────────────────────────────
const JobTemplateSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200),
  description: z.string().min(1),
  suggestedSkills: z.array(z.string()).default([]),
  sectorId: z.string().cuid().nullable().optional(),
});

export async function createJobTemplate(
  data: z.infer<typeof JobTemplateSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { success: false, error: "Non authentifié" };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  const parsed = JobTemplateSchema.parse(data);
  await prisma.jobTemplate.create({
    data: {
      title: parsed.title,
      slug: parsed.slug,
      description: parsed.description,
      suggestedSkills: parsed.suggestedSkills,
      sectorId: parsed.sectorId ?? null,
    },
  });

  revalidatePath("/[locale]/(admin)/admin/taxonomy/templates", "page");
  return { success: true };
}

export async function updateJobTemplate(
  id: string,
  data: z.infer<typeof JobTemplateSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { success: false, error: "Non authentifié" };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  const parsed = JobTemplateSchema.parse(data);
  await prisma.jobTemplate.update({
    where: { id },
    data: {
      title: parsed.title,
      slug: parsed.slug,
      description: parsed.description,
      suggestedSkills: parsed.suggestedSkills,
      sectorId: parsed.sectorId ?? null,
    },
  });

  revalidatePath("/[locale]/(admin)/admin/taxonomy/templates", "page");
  return { success: true };
}
