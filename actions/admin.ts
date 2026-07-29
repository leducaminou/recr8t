"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidateTag, revalidatePath } from "next/cache";
import slugify from "slugify";
import { z } from "zod";

function slug(str: string) {
  return slugify(str, { lower: true, strict: true });
}

async function requireTaxonomyAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Non authentifié");

  const perms = await prisma.adminPermissions.findUnique({
    where: { userId: session.user.id },
  });

  const isSuperAdmin = session.user.role === "SUPER_ADMIN";
  const canManage = perms?.canManageTaxonomy ?? false;

  if (!isSuperAdmin && !canManage) {
    throw new Error("Permission refusée");
  }

  return session;
}

// ─────────────────────────────────────────────
// SECTORS
// ─────────────────────────────────────────────

const SectorSchema = z.object({
  name: z.string().min(2).max(100),
  icon: z.string().optional(),
});

export async function createSector(data: z.infer<typeof SectorSchema>) {
  await requireTaxonomyAdmin();
  const parsed = SectorSchema.parse(data);

  const sector = await prisma.sector.create({
    data: {
      name: parsed.name,
      slug: slug(parsed.name),
      icon: parsed.icon,
    },
  });

  revalidateTag("taxonomy:sectors");
  revalidateTag("taxonomy");
  return { success: true, sector };
}

export async function updateSector(id: string, data: z.infer<typeof SectorSchema>) {
  await requireTaxonomyAdmin();
  const parsed = SectorSchema.parse(data);

  const sector = await prisma.sector.update({
    where: { id },
    data: {
      name: parsed.name,
      slug: slug(parsed.name),
      icon: parsed.icon,
    },
  });

  revalidateTag("taxonomy:sectors");
  revalidateTag("taxonomy");
  return { success: true, sector };
}

export async function deleteSector(id: string) {
  await requireTaxonomyAdmin();

  await prisma.sector.delete({ where: { id } });

  revalidateTag("taxonomy:sectors");
  revalidateTag("taxonomy");
  return { success: true };
}

// ─────────────────────────────────────────────
// SKILLS
// ─────────────────────────────────────────────

const SkillSchema = z.object({
  name: z.string().min(2).max(100),
  category: z.string().optional(),
});

export async function createSkill(data: z.infer<typeof SkillSchema>) {
  await requireTaxonomyAdmin();
  const parsed = SkillSchema.parse(data);

  const skill = await prisma.skill.create({
    data: {
      name: parsed.name,
      slug: slug(parsed.name),
      category: parsed.category,
    },
  });

  revalidateTag("taxonomy:skills");
  revalidateTag("taxonomy");
  return { success: true, skill };
}

export async function updateSkill(id: string, data: z.infer<typeof SkillSchema>) {
  await requireTaxonomyAdmin();
  const parsed = SkillSchema.parse(data);

  const skill = await prisma.skill.update({
    where: { id },
    data: {
      name: parsed.name,
      slug: slug(parsed.name),
      category: parsed.category,
    },
  });

  revalidateTag("taxonomy:skills");
  revalidateTag("taxonomy");
  return { success: true, skill };
}

export async function deleteSkill(id: string) {
  await requireTaxonomyAdmin();

  await prisma.skill.delete({ where: { id } });

  revalidateTag("taxonomy:skills");
  revalidateTag("taxonomy");
  return { success: true };
}

// ─────────────────────────────────────────────
// CITIES
// ─────────────────────────────────────────────

const CitySchema = z.object({
  name: z.string().min(2).max(100),
  countryId: z.string().cuid(),
});

export async function createCity(data: z.infer<typeof CitySchema>) {
  await requireTaxonomyAdmin();
  const parsed = CitySchema.parse(data);

  const city = await prisma.city.create({
    data: {
      name: parsed.name,
      slug: slug(parsed.name),
      countryId: parsed.countryId,
    },
  });

  revalidateTag("taxonomy:cities");
  revalidateTag("taxonomy");
  return { success: true, city };
}

export async function updateCity(id: string, data: z.infer<typeof CitySchema>) {
  await requireTaxonomyAdmin();
  const parsed = CitySchema.parse(data);

  const city = await prisma.city.update({
    where: { id },
    data: {
      name: parsed.name,
      slug: slug(parsed.name),
      countryId: parsed.countryId,
    },
  });

  revalidateTag("taxonomy:cities");
  revalidateTag("taxonomy");
  return { success: true, city };
}

export async function deleteCity(id: string) {
  await requireTaxonomyAdmin();

  await prisma.city.delete({ where: { id } });

  revalidateTag("taxonomy:cities");
  revalidateTag("taxonomy");
  return { success: true };
}

// ─────────────────────────────────────────────
// JOB MODERATION
// ─────────────────────────────────────────────

async function requireAdminOrSuperAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Non authentifié");
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    throw new Error("Permission refusée");
  }
  return session;
}

export async function suspendJob(
  jobId: string,
  reason: string,
  customNote?: string
): Promise<{ success: boolean; error?: string }> {
  const session = await requireAdminOrSuperAdmin();

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { company: { include: { members: { where: { role: "OWNER" }, include: { user: true }, take: 1 } } } },
  });
  if (!job) return { success: false, error: "Offre introuvable" };
  if (job.status === "SUSPENDED") return { success: false, error: "L'offre est déjà suspendue" };

  const fullReason = customNote ? `${reason} — ${customNote}` : reason;

  await prisma.$transaction(async (tx) => {
    await tx.job.update({ where: { id: jobId }, data: { status: "SUSPENDED" } });

    await tx.auditLog.create({
      data: {
        action: "JOB_SUSPENDED",
        targetId: jobId,
        targetType: "Job",
        actorId: session.user.id,
        metadata: { reason, customNote: customNote ?? null, fullReason },
      },
    });

    // Notify company owner
    const ownerUserId = job.company.members[0]?.userId;
    if (ownerUserId) {
      await tx.notification.create({
        data: {
          userId: ownerUserId,
          type: "SYSTEM",
          title: "Votre offre a été suspendue",
          body: `L'offre "${job.title}" a été suspendue par notre équipe. Motif : ${fullReason}`,
          link: null,
        },
      });
    }
  });

  revalidatePath("/[locale]/(admin)/admin/jobs", "page");
  revalidatePath("/[locale]/(public)/jobs", "layout");
  return { success: true };
}

export async function restoreJob(jobId: string) {
  const session = await requireAdminOrSuperAdmin();

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw new Error("Offre introuvable");
  if (job.status !== "SUSPENDED") throw new Error("L'offre n'est pas suspendue");

  await prisma.job.update({
    where: { id: jobId },
    data: { status: "PUBLISHED" },
  });

  await prisma.auditLog.create({
    data: {
      action: "JOB_RESTORED",
      targetId: jobId,
      targetType: "Job",
      actorId: session.user.id,
      metadata: {},
    },
  });

  revalidatePath("/[locale]/(admin)/admin/jobs", "page");
  return { success: true };
}

// ─────────────────────────────────────────────
// USER MODERATION
// ─────────────────────────────────────────────

export async function banUser(
  userId: string,
  reason: string,
  customNote?: string
): Promise<{ success: boolean; error?: string }> {
  const session = await requireAdminOrSuperAdmin();
  if (userId === session.user.id) throw new Error("Impossible de se bannir soi-même");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { success: false, error: "Utilisateur introuvable" };
  if (user.isBanned) return { success: false, error: "Cet utilisateur est déjà banni" };

  const fullReason = customNote ? `${reason} — ${customNote}` : reason;

  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { isBanned: true } });

    await tx.auditLog.create({
      data: {
        action: "USER_BANNED",
        targetId: userId,
        targetType: "User",
        actorId: session.user.id,
        metadata: { reason, customNote: customNote ?? null, fullReason },
      },
    });

    await tx.notification.create({
      data: {
        userId,
        type: "SYSTEM",
        title: "Votre compte a été suspendu",
        body: `Votre compte a été suspendu. Motif : ${fullReason}. Contactez le support pour contester cette décision.`,
        link: null,
      },
    });
  });

  revalidatePath("/[locale]/(admin)/admin/users", "page");
  return { success: true };
}

export async function unbanUser(userId: string) {
  const session = await requireAdminOrSuperAdmin();

  await prisma.user.update({
    where: { id: userId },
    data: { isBanned: false },
  });

  await prisma.auditLog.create({
    data: {
      action: "USER_UNBANNED",
      targetId: userId,
      targetType: "User",
      actorId: session.user.id,
      metadata: {},
    },
  });

  revalidatePath("/[locale]/(admin)/admin/users", "page");
  return { success: true };
}

// ─────────────────────────────────────────────
// ADMIN PERMISSIONS (SUPER_ADMIN only)
// ─────────────────────────────────────────────

const AdminPermissionsSchema = z.object({
  userId: z.string().cuid(),
  canVerifyCompanies: z.boolean().optional(),
  canVerifyKyc: z.boolean().optional(),
  canModerateJobs: z.boolean().optional(),
  canManageUsers: z.boolean().optional(),
  canManageTaxonomy: z.boolean().optional(),
  canAwardBadges: z.boolean().optional(),
  canViewAnalytics: z.boolean().optional(),
});

export async function upsertAdminPermissions(data: z.infer<typeof AdminPermissionsSchema>) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Non authentifié");
  if (session.user.role !== "SUPER_ADMIN") throw new Error("Réservé au SUPER_ADMIN");

  const parsed = AdminPermissionsSchema.parse(data);
  const { userId, ...perms } = parsed;

  const previousPerms = await prisma.adminPermissions.findUnique({ where: { userId } });

  await prisma.adminPermissions.upsert({
    where: { userId },
    create: { userId, ...perms },
    update: perms,
  });

  await prisma.auditLog.create({
    data: {
      action: "PERMISSIONS_CHANGED",
      targetId: userId,
      targetType: "User",
      actorId: session.user.id,
      metadata: { before: previousPerms ?? {}, after: perms },
    },
  });

  revalidatePath("/[locale]/(admin)/admin/settings", "page");
  return { success: true };
}

// ─── MODERATION REPORTS ───────────────────────────────────────────────────
export async function reviewReport(
  reportId: string,
  verdict: "REVIEWED" | "DISMISSED"
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { success: false, error: "Non authentifié" };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  await prisma.moderationReport.update({
    where: { id: reportId },
    data: { status: verdict, reviewedById: session.user.id, reviewedAt: new Date() },
  });

  revalidatePath("/[locale]/(admin)/admin/moderation/reports", "page");
  return { success: true };
}

// ─── PLANS ────────────────────────────────────────────────────────────────
const PlanSchema = z.object({
  name: z.string().min(1).max(50),
  maxActiveJobs: z.number().int().min(0),
  hasCvtheque: z.boolean(),
  hasAdvancedAnalytics: z.boolean(),
  hasPriorityAlert: z.boolean(),
  priceMonthly: z.number().min(0),
  priceYearly: z.number().min(0),
});

export async function upsertPlan(
  id: string | null,
  data: z.infer<typeof PlanSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { success: false, error: "Non authentifié" };
  if (session.user.role !== "SUPER_ADMIN") return { success: false, error: "Réservé au SUPER_ADMIN" };

  const parsed = PlanSchema.parse(data);

  if (id) {
    await prisma.plan.update({ where: { id }, data: parsed });
  } else {
    await prisma.plan.create({ data: parsed });
  }

  revalidatePath("/[locale]/(admin)/admin/plans", "page");
  return { success: true };
}

// ─── REFERENCE DATA ───────────────────────────────────────────────────────
const ExperienceLevelSchema = z.object({
  name: z.string().min(1),
  nameEn: z.string().min(1),
  slug: z.string().min(1),
  order: z.number().int(),
  minYears: z.number().int().nullable().optional(),
  maxYears: z.number().int().nullable().optional(),
});

export async function upsertExperienceLevel(
  id: string | null,
  data: z.infer<typeof ExperienceLevelSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { success: false, error: "Non authentifié" };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  const parsed = ExperienceLevelSchema.parse(data);
  if (id) {
    await prisma.experienceLevel.update({ where: { id }, data: parsed });
  } else {
    await prisma.experienceLevel.create({ data: parsed });
  }

  revalidatePath("/[locale]/(admin)/admin/taxonomy/reference", "page");
  return { success: true };
}

const EducationLevelSchema = z.object({
  name: z.string().min(1),
  nameEn: z.string().min(1),
  slug: z.string().min(1),
  order: z.number().int(),
});

export async function upsertEducationLevel(
  id: string | null,
  data: z.infer<typeof EducationLevelSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { success: false, error: "Non authentifié" };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  const parsed = EducationLevelSchema.parse(data);
  if (id) {
    await prisma.educationLevel.update({ where: { id }, data: parsed });
  } else {
    await prisma.educationLevel.create({ data: parsed });
  }

  revalidatePath("/[locale]/(admin)/admin/taxonomy/reference", "page");
  return { success: true };
}

const ContractTypeSchema = z.object({
  name: z.string().min(1),
  nameEn: z.string().min(1),
  slug: z.string().min(1),
});

export async function upsertContractType(
  id: string | null,
  data: z.infer<typeof ContractTypeSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { success: false, error: "Non authentifié" };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  const parsed = ContractTypeSchema.parse(data);
  if (id) {
    await prisma.contractType.update({ where: { id }, data: parsed });
  } else {
    await prisma.contractType.create({ data: parsed });
  }

  revalidatePath("/[locale]/(admin)/admin/taxonomy/reference", "page");
  return { success: true };
}
