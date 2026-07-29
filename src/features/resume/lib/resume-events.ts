"use server";

import { prisma } from "@/lib/prisma";

export type ResumeEventType =
  | "RESUME_CREATED"
  | "RESUME_PUBLISHED"
  | "RESUME_ARCHIVED"
  | "RESUME_VERSION_CREATED"
  | "SECTION_UPSERTED"
  | "SECTION_DELETED"
  | "SECTION_REORDERED"
  | "SECTION_VISIBILITY_TOGGLED"
  | "METADATA_UPDATED"
  | "DEFAULT_RESUME_SET";

interface LogResumeEventInput {
  userId: string;
  resumeVersionId: string;
  eventType: ResumeEventType;
  detail?: Record<string, unknown>;
}

export async function logResumeEvent({
  userId,
  resumeVersionId,
  eventType,
  detail,
}: LogResumeEventInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: userId,
        action: eventType,
        targetType: "ResumeVersion",
        targetId: resumeVersionId,
        metadata: detail ?? {},
      },
    });
  } catch {
    // Non-blocking — audit failures must never break the main flow
  }
}
