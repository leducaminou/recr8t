import { prisma } from "@/lib/prisma";

export async function logAudit({
  actorId,
  action,
  targetType,
  targetId,
  metadata,
}: {
  actorId: string;
  action: string;
  targetType: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId,
        action,
        targetType,
        targetId: targetId ?? "system",
        metadata: metadata ? (metadata as object) : undefined,
      },
    });
  } catch {
    // Audit logs are non-blocking — never throw on failure
  }
}
