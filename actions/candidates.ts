"use server";

import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { z } from "zod";
import { render } from "@react-email/components";
import { KycVerifiedEmail } from "@/emails/kyc-verified";
import { KycRejectedEmail } from "@/emails/kyc-rejected";

async function getSessionOrThrow() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Non authentifié");
  return session;
}

async function getCandidateOrThrow(userId: string) {
  const candidate = await prisma.candidate.findUnique({ where: { userId } });
  if (!candidate) throw new Error("Profil candidat introuvable");
  return candidate;
}

// ─────────────────────────────────────────────
// 4.1 — INSCRIPTION CANDIDAT
// ─────────────────────────────────────────────

export async function registerCandidate(data: {
  email: string;
  password: string;
}): Promise<{ success: boolean; error?: string }> {
  const { validatePassword } = await import("@/lib/password-validation");
  const pwdError = validatePassword(data.password);
  if (pwdError) return { success: false, error: pwdError };

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return { success: false, error: "Un compte existe déjà avec cet email" };

  const hashed = await bcrypt.hash(data.password, 12);

  let createdCandidateId: string | null = null;
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email: data.email, password: hashed, role: "CANDIDATE" },
    });
    const candidate = await tx.candidate.create({ data: { userId: user.id, isAvailable: true } });
    createdCandidateId = candidate.id;
  });

  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) return { success: false, error: "Erreur lors de la création du compte" };

  const token = crypto.randomBytes(32).toString("hex");
  await prisma.verificationToken.create({
    data: { identifier: user.email, token, expires: new Date(Date.now() + 24 * 60 * 60 * 1000) },
  });

  const verifyUrl = `${process.env.NEXTAUTH_URL}/api/auth/verify-email?token=${token}`;
  await resend.emails.send({
    from: "Recr8t <noreply@recr8t.com>",
    to: user.email,
    subject: "Bienvenue sur Recr8t — Vérifiez votre email",
    html: `<h2>Bienvenue sur Recr8t !</h2><p>Cliquez sur le lien ci-dessous pour vérifier votre email :</p><a href="${verifyUrl}" style="display:inline-block;background:#6366F1;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;">Vérifier mon email</a><p>Ce lien expire dans 24h.</p>`,
  });

  return { success: true };
}

// ─────────────────────────────────────────────
// 4.2 — PROFIL DE BASE
// ─────────────────────────────────────────────

const UpdateInfoSchema = z.object({
  firstName: z.string()
    .max(50, "Maximum 50 caractères")
    .refine((v) => !v || v.length >= 2, "Minimum 2 caractères")
    .optional(),
  lastName: z.string()
    .max(80, "Maximum 80 caractères")
    .refine((v) => !v || v.length >= 2, "Minimum 2 caractères")
    .optional(),
  phone: z.string().max(20).optional(),
  title: z.string()
    .max(100, "Maximum 100 caractères")
    .refine((v) => !v || v.length >= 5, "Minimum 5 caractères")
    .refine((v) => !v || !/^\d+$/.test(v), "Le titre ne peut pas être uniquement des chiffres")
    .refine((v) => !v || /[a-zA-ZÀ-ÿ]/.test(v), "Le titre doit contenir au moins une lettre")
    .optional(),
  bio: z.string()
    .max(1500, "Maximum 1500 caractères")
    .refine((v) => !v || v.length >= 150, "Minimum 150 caractères")
    .optional(),
  birthDate: z.string().optional(),
  nationality: z.string().max(100).optional(),
  countryId: z.string().cuid().optional(),
  cityId: z.string().cuid().optional(),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
  portfolioUrl: z.string().url().optional().or(z.literal("")),
  isPublic: z.boolean().optional(),
});

export async function updateCandidateInfo(
  data: z.infer<typeof UpdateInfoSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const parsed = UpdateInfoSchema.safeParse(data);
  if (!parsed.success) {
    const firstError = parsed.error.errors[0]?.message ?? "Données invalides";
    return { success: false, error: firstError };
  }

  const candidate = await getCandidateOrThrow(session.user.id);

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.birthDate) updateData.birthDate = new Date(parsed.data.birthDate);

  await prisma.candidate.update({ where: { id: candidate.id }, data: updateData });

  if (parsed.data.firstName || parsed.data.lastName) {
    const newFirst = parsed.data.firstName ?? candidate.firstName ?? "";
    const newLast = parsed.data.lastName ?? candidate.lastName ?? "";
    const fullName = `${newFirst} ${newLast}`.trim();
    if (fullName) await prisma.user.update({ where: { id: session.user.id }, data: { name: fullName } });
  }

  await computeAndSaveScore(candidate.id);
  return { success: true };
}

export async function updateCandidatePhoto(
  photoUrl: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);

  await prisma.candidate.update({ where: { id: candidate.id }, data: { photo: photoUrl } });
  await prisma.user.update({ where: { id: session.user.id }, data: { image: photoUrl } });
  await computeAndSaveScore(candidate.id);
  return { success: true };
}

// ─────────────────────────────────────────────
// 4.3 — COMPÉTENCES
// ─────────────────────────────────────────────

export async function addSkill(
  skillId: string,
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT" = "INTERMEDIATE"
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);

  const existing = await prisma.candidateSkill.findUnique({
    where: { candidateId_skillId: { candidateId: candidate.id, skillId } },
  });
  if (existing) return { success: false, error: "Compétence déjà ajoutée" };

  await prisma.candidateSkill.create({ data: { candidateId: candidate.id, skillId, level } });
  await computeAndSaveScore(candidate.id);
  return { success: true };
}

export async function updateSkillLevel(
  skillId: string,
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT"
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);

  await prisma.candidateSkill.update({
    where: { candidateId_skillId: { candidateId: candidate.id, skillId } },
    data: { level },
  });
  return { success: true };
}

export async function removeSkill(skillId: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);

  await prisma.candidateSkill.delete({
    where: { candidateId_skillId: { candidateId: candidate.id, skillId } },
  });
  await computeAndSaveScore(candidate.id);
  return { success: true };
}

// ─────────────────────────────────────────────
// 4.4 — EXPÉRIENCES
// ─────────────────────────────────────────────

const ExperienceSchema = z.object({
  title: z.string().min(1).max(150),
  company: z.string().min(1).max(150),
  location: z.string().max(150).optional(),
  startDate: z.string(),
  endDate: z.string().optional(),
  isCurrent: z.boolean().default(false),
  description: z.string().max(2000).optional(),
});

export async function addExperience(
  data: z.infer<typeof ExperienceSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const parsed = ExperienceSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: "Données invalides" };

  const candidate = await getCandidateOrThrow(session.user.id);
  await prisma.candidateExperience.create({
    data: {
      candidateId: candidate.id,
      ...parsed.data,
      startDate: new Date(parsed.data.startDate),
      endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
    },
  });
  await computeAndSaveScore(candidate.id);
  return { success: true };
}

export async function updateExperience(
  id: string,
  data: z.infer<typeof ExperienceSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const parsed = ExperienceSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: "Données invalides" };

  const candidate = await getCandidateOrThrow(session.user.id);
  const exp = await prisma.candidateExperience.findFirst({ where: { id, candidateId: candidate.id } });
  if (!exp) return { success: false, error: "Expérience introuvable" };

  await prisma.candidateExperience.update({
    where: { id },
    data: {
      ...parsed.data,
      startDate: new Date(parsed.data.startDate),
      endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
    },
  });
  return { success: true };
}

export async function deleteExperience(id: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);
  const exp = await prisma.candidateExperience.findFirst({ where: { id, candidateId: candidate.id } });
  if (!exp) return { success: false, error: "Expérience introuvable" };

  await prisma.candidateExperience.delete({ where: { id } });
  await computeAndSaveScore(candidate.id);
  return { success: true };
}

// ─────────────────────────────────────────────
// 4.5 — FORMATIONS
// ─────────────────────────────────────────────

const EducationSchema = z.object({
  degree: z.string().min(1).max(150),
  institution: z.string().min(1).max(150),
  fieldOfStudy: z.string().max(150).optional(),
  startDate: z.string(),
  endDate: z.string().optional(),
  isCurrent: z.boolean().default(false),
  description: z.string().max(2000).optional(),
});

export async function addEducation(
  data: z.infer<typeof EducationSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const parsed = EducationSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: "Données invalides" };

  const candidate = await getCandidateOrThrow(session.user.id);
  await prisma.candidateEducation.create({
    data: {
      candidateId: candidate.id,
      ...parsed.data,
      startDate: new Date(parsed.data.startDate),
      endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
    },
  });
  await computeAndSaveScore(candidate.id);
  return { success: true };
}

export async function updateEducation(
  id: string,
  data: z.infer<typeof EducationSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const parsed = EducationSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: "Données invalides" };

  const candidate = await getCandidateOrThrow(session.user.id);
  const edu = await prisma.candidateEducation.findFirst({ where: { id, candidateId: candidate.id } });
  if (!edu) return { success: false, error: "Formation introuvable" };

  await prisma.candidateEducation.update({
    where: { id },
    data: {
      ...parsed.data,
      startDate: new Date(parsed.data.startDate),
      endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
    },
  });
  return { success: true };
}

export async function deleteEducation(id: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);
  const edu = await prisma.candidateEducation.findFirst({ where: { id, candidateId: candidate.id } });
  if (!edu) return { success: false, error: "Formation introuvable" };

  await prisma.candidateEducation.delete({ where: { id } });
  await computeAndSaveScore(candidate.id);
  return { success: true };
}

// ─────────────────────────────────────────────
// 4.6 — Resume Versions
// ─────────────────────────────────────────────

export async function activateCv(resumeVersionId: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);

  const rv = await prisma.resumeVersion.findFirst({ where: { id: resumeVersionId, candidateId: candidate.id } });
  if (!rv) return { success: false, error: "Version de CV introuvable" };

  await prisma.$transaction([
    prisma.resumeVersion.updateMany({ where: { candidateId: candidate.id }, data: { isDefault: false } }),
    prisma.resumeVersion.update({ where: { id: resumeVersionId }, data: { isDefault: true } }),
  ]);
  return { success: true };
}

export async function renameCv(resumeVersionId: string, label: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);

  const rv = await prisma.resumeVersion.findFirst({ where: { id: resumeVersionId, candidateId: candidate.id } });
  if (!rv) return { success: false, error: "Version de CV introuvable" };

  await prisma.resumeVersion.update({ where: { id: resumeVersionId }, data: { label } });
  return { success: true };
}

export async function deleteCv(resumeVersionId: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);

  const rv = await prisma.resumeVersion.findFirst({ where: { id: resumeVersionId, candidateId: candidate.id } });
  if (!rv) return { success: false, error: "Version de CV introuvable" };

  const hasApplications = await prisma.application.findFirst({ where: { resumeVersionId } });
  if (hasApplications) {
    return { success: false, error: "Cette version est liée à une candidature et ne peut pas être supprimée." };
  }

  await prisma.resumeVersion.delete({ where: { id: resumeVersionId } });

  if (rv.isDefault) {
    const next = await prisma.resumeVersion.findFirst({
      where: { candidateId: candidate.id },
      orderBy: { createdAt: "asc" },
    });
    if (next) await prisma.resumeVersion.update({ where: { id: next.id }, data: { isDefault: true } });
  }

  await computeAndSaveScore(candidate.id);
  return { success: true };
}

// ─────────────────────────────────────────────
// 4.7 — KYC
// ─────────────────────────────────────────────

export async function uploadKycDocument(
  type: string,
  fileUrl: string,
  filePath: string,
  fileName: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);

  const existing = await prisma.candidateKycDocument.findFirst({
    where: { candidateId: candidate.id, type },
  });

  if (existing) {
    await prisma.candidateKycDocument.update({
      where: { id: existing.id },
      data: { fileUrl, filePath, fileName, status: "PENDING" },
    });
  } else {
    await prisma.candidateKycDocument.create({
      data: { candidateId: candidate.id, type, fileUrl, filePath, fileName, status: "PENDING" },
    });
  }

  await prisma.candidate.update({ where: { id: candidate.id }, data: { kycStatus: "PENDING" } });
  return { success: true };
}

export async function verifyCandidateKyc(
  candidateId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  const candidate = await prisma.candidate.findUnique({ where: { id: candidateId }, include: { user: true } });
  if (!candidate) return { success: false, error: "Candidat introuvable" };
  if (candidate.kycStatus !== "PENDING") {
    return { success: false, error: "Ce dossier a déjà été traité par un autre administrateur" };
  }

  await prisma.candidate.update({ where: { id: candidateId }, data: { kycStatus: "VERIFIED", kycRejectedReason: null } });
  await checkAndAwardBadges(candidateId);

  const html = await render(KycVerifiedEmail({ firstName: candidate.firstName ?? candidate.user.email }));
  await resend.emails.send({
    from: "Recr8t <noreply@recr8t.com>",
    to: candidate.user.email,
    subject: "Votre identité a été vérifiée — Recr8t",
    html,
  });

  return { success: true };
}

export async function rejectCandidateKyc(
  candidateId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  if (!reason || reason.trim().length < 10) {
    return { success: false, error: "Le motif de refus doit contenir au moins 10 caractères" };
  }

  const candidate = await prisma.candidate.findUnique({ where: { id: candidateId }, include: { user: true } });
  if (!candidate) return { success: false, error: "Candidat introuvable" };
  if (candidate.kycStatus !== "PENDING") {
    return { success: false, error: "Ce dossier a déjà été traité par un autre administrateur" };
  }

  await prisma.candidate.update({ where: { id: candidateId }, data: { kycStatus: "REJECTED", kycRejectedReason: reason } });

  const html = await render(KycRejectedEmail({ firstName: candidate.firstName ?? candidate.user.email, reason }));
  await resend.emails.send({
    from: "Recr8t <noreply@recr8t.com>",
    to: candidate.user.email,
    subject: "Vérification d'identité refusée — Recr8t",
    html,
  });

  return { success: true };
}

// ─────────────────────────────────────────────
// 4.8 — FAVORIS
// ─────────────────────────────────────────────

export async function toggleFavorite(
  jobId: string
): Promise<{ success: boolean; isFavorite: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const candidate = await getCandidateOrThrow(session.user.id);

  const existing = await prisma.candidateFavorite.findUnique({
    where: { candidateId_jobId: { candidateId: candidate.id, jobId } },
  });

  if (existing) {
    await prisma.candidateFavorite.delete({
      where: { candidateId_jobId: { candidateId: candidate.id, jobId } },
    });
    return { success: true, isFavorite: false };
  } else {
    await prisma.candidateFavorite.create({ data: { candidateId: candidate.id, jobId } });
    return { success: true, isFavorite: true };
  }
}

// ─────────────────────────────────────────────
// 4.9 — SCORE & BADGES (utilitaires internes)
// ─────────────────────────────────────────────

export async function computeAndSaveScore(candidateId: string): Promise<number> {
  const candidate = await prisma.candidate.findUnique({
    where: { id: candidateId },
    include: { resumeVersions: true, skills: true, experiences: true, educations: true },
  });
  if (!candidate) return 0;

  const hasPublishedResume = candidate.resumeVersions.some((rv) => rv.status === "PUBLISHED");
  let score = 0;
  if (hasPublishedResume) score += 40;
  if (candidate.skills.length >= 3) score += 20;
  if (candidate.experiences.length >= 1) score += 20;
  if (candidate.educations.length >= 1) score += 10;
  if (candidate.photo) score += 10;

  await prisma.candidate.update({ where: { id: candidateId }, data: { completenessScore: score } });
  if (score === 100) await checkAndAwardBadges(candidateId);
  return score;
}

export async function checkAndAwardBadges(candidateId: string): Promise<void> {
  const candidate = await prisma.candidate.findUnique({
    where: { id: candidateId },
    include: { resumeVersions: true, badges: true },
  });
  if (!candidate) return;

  const hasBadge = (type: "PROFILE_COMPLETE" | "CV_VERIFIED" | "TOP_CANDIDATE") =>
    candidate.badges.some((b) => b.type === type);

  if (candidate.completenessScore === 100 && !hasBadge("PROFILE_COMPLETE")) {
    await prisma.candidateBadge.create({ data: { candidateId, type: "PROFILE_COMPLETE" } });
  }

  const hasPublishedResume = candidate.resumeVersions.some((rv) => rv.status === "PUBLISHED");
  if (candidate.kycStatus === "VERIFIED" && hasPublishedResume && !hasBadge("CV_VERIFIED")) {
    await prisma.candidateBadge.create({ data: { candidateId, type: "CV_VERIFIED" } });
  }
}

export async function awardTopCandidateBadge(
  candidateId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  const existing = await prisma.candidateBadge.findUnique({
    where: { candidateId_type: { candidateId, type: "TOP_CANDIDATE" } },
  });
  if (existing) return { success: false, error: "Badge déjà attribué" };

  await prisma.candidateBadge.create({ data: { candidateId, type: "TOP_CANDIDATE", awardedBy: session.user.id } });
  return { success: true };
}
