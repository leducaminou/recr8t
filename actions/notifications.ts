"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";

async function getSessionOrThrow() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Non authentifié");
  return session;
}

// ─────────────────────────────────────────────
// Créer une notification (helper interne)
// ─────────────────────────────────────────────
export async function createNotification(
  userId: string,
  type: "APPLICATION_RECEIVED" | "STATUS_CHANGED" | "COMPANY_VERIFIED" | "KYC_VERIFIED" | "KYC_REJECTED" | "JOB_ALERT" | "SYSTEM",
  title: string,
  body: string,
  link?: string
) {
  return prisma.notification.create({
    data: { userId, type, title, body, link: link ?? null },
  });
}

// ─────────────────────────────────────────────
// 9.2 — Marquer notifications comme lues
// ─────────────────────────────────────────────
export async function markNotificationRead(id: string): Promise<void> {
  const session = await getSessionOrThrow();
  await prisma.notification.updateMany({
    where: { id, userId: session.user.id },
    data: { isRead: true },
  });
}

export async function markAllNotificationsRead(): Promise<void> {
  const session = await getSessionOrThrow();
  await prisma.notification.updateMany({
    where: { userId: session.user.id, isRead: false },
    data: { isRead: true },
  });
  revalidatePath("/");
}

// ─────────────────────────────────────────────
// 9.3 — CRUD Alertes emploi
// ─────────────────────────────────────────────
const AlertSchema = z.object({
  jobCategoryId: z.string().cuid().optional().nullable(),
  countryId: z.string().cuid().optional().nullable(),
  cityId: z.string().cuid().optional().nullable(),
  experienceLevelId: z.string().cuid().optional().nullable(),
  contractTypeId: z.string().cuid().optional().nullable(),
  frequency: z.enum(["IMMEDIATE", "DAILY", "WEEKLY"]).default("IMMEDIATE"),
});

export async function createAlert(
  data: z.infer<typeof AlertSchema>
): Promise<{ success: boolean; error?: string }> {
  const session = await getSessionOrThrow();
  const parsed = AlertSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: "Données invalides" };

  await prisma.jobAlert.create({
    data: {
      userId: session.user.id,
      ...parsed.data,
      isActive: true,
    },
  });

  revalidatePath("/candidate/alerts");
  return { success: true };
}

export async function toggleAlert(alertId: string, isActive: boolean): Promise<void> {
  const session = await getSessionOrThrow();
  await prisma.jobAlert.updateMany({
    where: { id: alertId, userId: session.user.id },
    data: { isActive },
  });
  revalidatePath("/candidate/alerts");
}

export async function deleteAlert(alertId: string): Promise<void> {
  const session = await getSessionOrThrow();
  await prisma.jobAlert.deleteMany({
    where: { id: alertId, userId: session.user.id },
  });
  revalidatePath("/candidate/alerts");
}
