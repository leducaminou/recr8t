"use server";

import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import slugify from "slugify";
import { z } from "zod";
import { render } from "@react-email/components";
import { CompanyDocsReceivedEmail } from "@/emails/company-docs-received";
import { CompanyVerifiedEmail } from "@/emails/company-verified";
import { CompanyRejectedEmail } from "@/emails/company-rejected";
import { MemberInvitationEmail } from "@/emails/member-invitation";
import { logAudit } from "@/lib/audit";

function makeSlug(name: string) {
  return slugify(name, { lower: true, strict: true }) + "-" + crypto.randomBytes(3).toString("hex");
}

async function getSessionOrThrow() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Non authentifié");
  return session;
}

async function getCompanyMembership(userId: string, companyId: string) {
  return prisma.companyMember.findUnique({
    where: { companyId_userId: { companyId, userId } },
    include: { company: true },
  });
}

// ─────────────────────────────────────────────
// 3.2 — INSCRIPTION ENTREPRISE
// ─────────────────────────────────────────────

const RegisterSchema = z.object({
  companyName: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(15).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/),
  size: z.enum(["SIZE_1_10", "SIZE_11_50", "SIZE_51_200", "SIZE_201_1000", "SIZE_1000_PLUS"]),
  type: z.enum(["PME", "GRANDE_ENTREPRISE", "ONG", "ECOLE", "ADMINISTRATION", "CABINET_RH", "FREELANCE"]),
  sectorId: z.string().cuid().optional(),
  countryId: z.string().cuid().optional(),
  cityId: z.string().cuid().optional(),
});

export async function registerCompany(
  data: z.infer<typeof RegisterSchema>
): Promise<{ success: boolean; error?: string }> {
  const parsed = RegisterSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: "Données invalides" };

  const { companyName, email, password, size, type, sectorId, countryId, cityId } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { success: false, error: "Un compte existe déjà avec cet email" };

  const hashed = await bcrypt.hash(password, 12);
  const slug = makeSlug(companyName);

  const user = await prisma.$transaction(async (tx) => {
    const u = await tx.user.create({
      data: { email, password: hashed, name: companyName, role: "COMPANY_MEMBER" },
    });

    const company = await tx.company.create({
      data: {
        name: companyName,
        slug,
        size,
        type,
        status: "PENDING_EMAIL",
        sectorId,
        countryId,
        cityId,
      },
    });

    await tx.companyMember.create({
      data: { companyId: company.id, userId: u.id, role: "OWNER" },
    });

    return u;
  });

  const token = crypto.randomBytes(32).toString("hex");
  await prisma.verificationToken.create({
    data: {
      identifier: user.email,
      token,
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  const verifyUrl = `${process.env.NEXTAUTH_URL}/api/auth/verify-email?token=${token}`;

  await resend.emails.send({
    from: "Recr8t <noreply@recr8t.com>",
    to: user.email,
    subject: "Bienvenue sur Recr8t — Vérifiez votre email",
    html: `
      <h2>Bienvenue, ${companyName} !</h2>
      <p>Cliquez sur le lien ci-dessous pour vérifier votre email :</p>
      <a href="${verifyUrl}" style="display:inline-block;background:#6366F1;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;">Vérifier mon email</a>
      <p>Ce lien expire dans 24h.</p>
    `,
  });

  return { success: true };
}

// ─────────────────────────────────────────────
// 3.3 — UPLOAD DOCUMENTS
// ─────────────────────────────────────────────

export async function uploadCompanyDocument(
  companyId: string,
  type: "RCCM" | "NIU" | "CNI_PASSEPORT" | "STATUTS" | "AUTRE",
  fileUrl: string,
  filePath: string,
  fileName: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const membership = await getCompanyMembership(session.user.id, companyId);
  if (!membership) return { success: false, error: "Accès refusé" };

  await prisma.companyDocument.upsert({
    where: {
      id: (
        await prisma.companyDocument.findFirst({ where: { companyId, type } })
      )?.id ?? "nonexistent",
    },
    update: { fileUrl, filePath, fileName, status: "PENDING" },
    create: { companyId, type, fileUrl, filePath, fileName, status: "PENDING" },
  });

  const requiredDocs = getRequiredDocTypes(membership.company.type, membership.company.countryId);
  const uploadedTypes = await prisma.companyDocument.findMany({
    where: { companyId },
    select: { type: true },
  });
  const uploadedSet = new Set(uploadedTypes.map((d) => d.type as string));
  const allRequired = requiredDocs.every((t) => uploadedSet.has(t));

  if (allRequired && membership.company.status === "PENDING_DOCS") {
    await prisma.company.update({
      where: { id: companyId },
      data: { status: "UNDER_REVIEW" },
    });

    const html = await render(
      CompanyDocsReceivedEmail({
        companyName: membership.company.name,
        reviewUrl: `${process.env.NEXTAUTH_URL}/fr/company/onboarding/pending`,
      })
    );

    await resend.emails.send({
      from: "Recr8t <noreply@recr8t.com>",
      to: session.user.email!,
      subject: "Vos documents ont été reçus — Recr8t",
      html,
    });
  }

  return { success: true };
}

function getRequiredDocTypes(
  type: string,
  countryId: string | null
): string[] {
  if (type === "FREELANCE") return ["CNI_PASSEPORT"];
  const docs = ["RCCM"];
  return docs;
}

// ─────────────────────────────────────────────
// 3.4 — TRANSITIONS DE STATUT (admin)
// ─────────────────────────────────────────────

export async function verifyCompany(
  companyId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: { members: { where: { role: "OWNER" }, include: { user: true } } },
  });
  if (!company) return { success: false, error: "Entreprise introuvable" };

  await prisma.company.update({
    where: { id: companyId },
    data: { status: "VERIFIED" },
  });

  const session2 = await getSessionOrThrow();
  await logAudit({ actorId: session2.user.id, action: "company.verified", targetType: "Company", targetId: companyId });

  const owner = company.members[0]?.user;
  if (owner) {
    const html = await render(
      CompanyVerifiedEmail({
        companyName: company.name,
        dashboardUrl: `${process.env.NEXTAUTH_URL}/fr/company/dashboard`,
      })
    );
    await resend.emails.send({
      from: "Recr8t <noreply@recr8t.com>",
      to: owner.email,
      subject: "Votre compte entreprise est vérifié — Recr8t",
      html,
    });
  }

  return { success: true };
}

export async function rejectCompany(
  companyId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: { members: { where: { role: "OWNER" }, include: { user: true } } },
  });
  if (!company) return { success: false, error: "Entreprise introuvable" };

  await prisma.company.update({
    where: { id: companyId },
    data: { status: "REJECTED", rejectionReason: reason },
  });

  const owner = company.members[0]?.user;
  if (owner) {
    const html = await render(
      CompanyRejectedEmail({
        companyName: company.name,
        reason,
        supportUrl: `${process.env.NEXTAUTH_URL}/fr/support`,
      })
    );
    await resend.emails.send({
      from: "Recr8t <noreply@recr8t.com>",
      to: owner.email,
      subject: "Demande de vérification refusée — Recr8t",
      html,
    });
  }

  return { success: true };
}

export async function suspendCompany(companyId: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }
  await prisma.company.update({ where: { id: companyId }, data: { status: "SUSPENDED" } });

  await logAudit({ actorId: session.user.id, action: "company.suspended", targetType: "Company", targetId: companyId });

  return { success: true };
}

export async function reactivateCompany(companyId: string): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Permission refusée" };
  }
  await prisma.company.update({ where: { id: companyId }, data: { status: "VERIFIED" } });
  return { success: true };
}

// ─────────────────────────────────────────────
// 3.7 — GESTION MEMBRES
// ─────────────────────────────────────────────

const InviteSchema = z.object({
  companyId: z.string().cuid(),
  email: z.string().email(),
  role: z.enum(["ADMIN", "RECRUITER"]),
});

export async function inviteMember(
  data: z.infer<typeof InviteSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const parsed = InviteSchema.parse(data);

  const membership = await getCompanyMembership(session.user.id, parsed.companyId);
  if (!membership || (membership.role !== "OWNER" && membership.role !== "ADMIN")) {
    return { success: false, error: "Permission refusée" };
  }

  if (membership.company.type === "FREELANCE") {
    return { success: false, error: "Un compte FREELANCE ne peut pas avoir de membres supplémentaires" };
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

  await prisma.companyInvitation.create({
    data: {
      companyId: parsed.companyId,
      email: parsed.email,
      role: parsed.role,
      token,
      expiresAt,
    },
  });

  const acceptUrl = `${process.env.NEXTAUTH_URL}/api/invitations/accept?token=${token}`;
  const html = await render(
    MemberInvitationEmail({
      companyName: membership.company.name,
      invitedBy: session.user.name ?? session.user.email!,
      role: parsed.role,
      acceptUrl,
    })
  );

  await resend.emails.send({
    from: "Recr8t <noreply@recr8t.com>",
    to: parsed.email,
    subject: `Invitation à rejoindre ${membership.company.name} — Recr8t`,
    html,
  });

  return { success: true };
}

export async function removeMember(
  companyId: string,
  targetUserId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const membership = await getCompanyMembership(session.user.id, companyId);
  if (!membership || (membership.role !== "OWNER" && membership.role !== "ADMIN")) {
    return { success: false, error: "Permission refusée" };
  }

  const target = await getCompanyMembership(targetUserId, companyId);
  if (!target) return { success: false, error: "Membre introuvable" };
  if (target.role === "OWNER") return { success: false, error: "Impossible de retirer le propriétaire" };

  await prisma.companyMember.delete({
    where: { companyId_userId: { companyId, userId: targetUserId } },
  });

  return { success: true };
}

export async function updateMemberRole(
  companyId: string,
  targetUserId: string,
  role: "ADMIN" | "RECRUITER"
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const membership = await getCompanyMembership(session.user.id, companyId);
  if (!membership || membership.role !== "OWNER") {
    return { success: false, error: "Seul le propriétaire peut modifier les rôles" };
  }

  await prisma.companyMember.update({
    where: { companyId_userId: { companyId, userId: targetUserId } },
    data: { role },
  });

  return { success: true };
}

export async function transferOwnership(
  companyId: string,
  newOwnerUserId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const membership = await getCompanyMembership(session.user.id, companyId);
  if (!membership || membership.role !== "OWNER") {
    return { success: false, error: "Seul le propriétaire peut transférer la propriété" };
  }

  await prisma.$transaction([
    prisma.companyMember.update({
      where: { companyId_userId: { companyId, userId: session.user.id } },
      data: { role: "ADMIN" },
    }),
    prisma.companyMember.update({
      where: { companyId_userId: { companyId, userId: newOwnerUserId } },
      data: { role: "OWNER" },
    }),
  ]);

  return { success: true };
}

// ─────────────────────────────────────────────
// 3.8 — PARAMÈTRES ENTREPRISE
// ─────────────────────────────────────────────

const UpdateProfileSchema = z.object({
  companyId: z.string().cuid(),
  name: z.string().min(2).max(100).optional(),
  description: z.string().max(2000).optional(),
  phone: z.string().max(20).optional(),
  website: z.string().url().optional().or(z.literal("")),
  sectorId: z.string().cuid().optional(),
  countryId: z.string().cuid().optional(),
  cityId: z.string().cuid().optional(),
  size: z.enum(["SIZE_1_10", "SIZE_11_50", "SIZE_51_200", "SIZE_201_1000", "SIZE_1000_PLUS"]).optional(),
  logo: z.string().url().optional(),
});

export async function updateCompanyProfile(
  data: z.infer<typeof UpdateProfileSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const parsed = UpdateProfileSchema.parse(data);
  const { companyId, ...fields } = parsed;

  const membership = await getCompanyMembership(session.user.id, companyId);
  if (!membership || (membership.role !== "OWNER" && membership.role !== "ADMIN")) {
    return { success: false, error: "Permission refusée" };
  }

  const updateData: Record<string, unknown> = { ...fields };
  if (fields.name) {
    updateData.slug = makeSlug(fields.name);
  }

  await prisma.company.update({ where: { id: companyId }, data: updateData });
  return { success: true };
}
