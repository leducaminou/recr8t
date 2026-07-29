"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { revalidatePath } from "next/cache";

export async function resendVerificationEmail(): Promise<{ success: boolean }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { success: false };

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });
  if (!user || user.emailVerified) return { success: false };

  // Rate limit: delete old token and create new one
  await prisma.verificationToken.deleteMany({
    where: { identifier: user.email },
  });

  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

  await prisma.verificationToken.create({
    data: {
      identifier: user.email,
      token,
      expires,
    },
  });

  const verifyUrl = `${process.env.NEXTAUTH_URL}/api/auth/verify-email?token=${token}`;

  await resend.emails.send({
    from: "Recr8t <noreply@recr8t.com>",
    to: user.email,
    subject: "Vérifiez votre email — Recr8t",
    html: `<p>Cliquez sur ce lien pour vérifier votre email : <a href="${verifyUrl}">${verifyUrl}</a></p><p>Ce lien expire dans 24h.</p>`,
  });

  return { success: true };
}

export async function requestPasswordReset(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return; // Silent — don't reveal if email exists

  // Invalidate existing tokens
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1h

  await prisma.passwordResetToken.create({
    data: { userId: user.id, token, expiresAt },
  });

  const resetUrl = `${process.env.NEXTAUTH_URL}/fr/reset-password/confirm?token=${token}`;

  await resend.emails.send({
    from: "Recr8t <noreply@recr8t.com>",
    to: email,
    subject: "Réinitialisation de votre mot de passe — Recr8t",
    html: `<p>Cliquez sur ce lien pour réinitialiser votre mot de passe : <a href="${resetUrl}">${resetUrl}</a></p><p>Ce lien expire dans 1h.</p>`,
  });
}

export async function confirmPasswordReset(
  token: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { token },
  });

  if (!resetToken) return { success: false, error: "TOKEN_EXPIRED" };
  if (resetToken.usedAt) return { success: false, error: "TOKEN_USED" };
  if (resetToken.expiresAt < new Date()) {
    return { success: false, error: "TOKEN_EXPIRED" };
  }

  const hashed = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { password: hashed },
    }),
    prisma.passwordResetToken.update({
      where: { token },
      data: { usedAt: new Date() },
    }),
  ]);

  return { success: true };
}

export async function deleteAccount(password: string): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { success: false, error: "UNAUTHORIZED" };

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });
  if (!user || !user.password) return { success: false, error: "NO_PASSWORD" };

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return { success: false, error: "INVALID_PASSWORD" };

  const anonymizedEmail = `deleted_${user.id}@deleted.com`;

  await prisma.$transaction([
    // Anonymize user
    prisma.user.update({
      where: { id: user.id },
      data: {
        email: anonymizedEmail,
        name: "Utilisateur supprimé",
        password: null,
        image: null,
        emailVerified: null,
        deletedAt: new Date(),
      },
    }),
    // Delete all sessions
    prisma.session.deleteMany({ where: { userId: user.id } }),
  ]);

  revalidatePath("/");
  return { success: true };
}
