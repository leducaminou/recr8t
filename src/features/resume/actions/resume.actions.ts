"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { SectionDataSchemas, PartialCvThemeSchema, UpdateResumeMetadataSchema } from "../lib/resume-validation";
import { computeReadiness } from "../lib/resume-engine";
import { logResumeEvent } from "../lib/resume-events";
import { resolveCvTheme } from "../lib/cv-theme";
import type { SectionType } from "../types/section-data";
import { z } from "zod";

// ─── Auth guard ────────────────────────────────────────────────────────────────

async function requireCandidateSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!candidate) throw new Error("Candidate profile not found");

  return { userId: session.user.id, candidateId: candidate.id };
}

async function assertOwnsResume(resumeVersionId: string, candidateId: string) {
  const resume = await prisma.resumeVersion.findUnique({
    where: { id: resumeVersionId },
    select: { candidateId: true, status: true },
  });
  if (!resume) throw new Error("Resume not found");
  if (resume.candidateId !== candidateId) throw new Error("Forbidden");
  return resume;
}

// ─── Result type ──────────────────────────────────────────────────────────────

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

// ─── Create draft ─────────────────────────────────────────────────────────────

export async function createDraftResume(
  templateKey: string = "classic"
): Promise<ActionResult<{ id: string }>> {
  try {
    const { userId, candidateId } = await requireCandidateSession();

    const count = await prisma.resumeVersion.count({ where: { candidateId } });
    const isFirst = count === 0;

    const resume = await prisma.resumeVersion.create({
      data: {
        candidateId,
        versionNumber: count + 1,
        templateKey,
        isDefault: isFirst,
        status: "DRAFT",
      },
      select: { id: true },
    });

    await logResumeEvent({
      userId,
      resumeVersionId: resume.id,
      eventType: "RESUME_CREATED",
      detail: { templateKey, isFirst },
    });

    revalidatePath("/[locale]/(candidate)/candidate/resume", "page");
    return { success: true, data: { id: resume.id } };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ─── Get resume versions ──────────────────────────────────────────────────────

export async function getCandidateResumeVersions() {
  try {
    const { candidateId } = await requireCandidateSession();

    const versions = await prisma.resumeVersion.findMany({
      where: { candidateId, status: { not: "ARCHIVED" } },
      include: {
        sections: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
    });

    return { success: true as const, data: versions };
  } catch (e) {
    return { success: false as const, error: (e as Error).message };
  }
}

// ─── Get single resume for builder ───────────────────────────────────────────

export async function getResumeForBuilder(resumeVersionId: string) {
  try {
    const { candidateId } = await requireCandidateSession();
    await assertOwnsResume(resumeVersionId, candidateId);

    const resume = await prisma.resumeVersion.findUnique({
      where: { id: resumeVersionId },
      include: {
        sections: { orderBy: { order: "asc" } },
      },
    });

    if (!resume) return { success: false as const, error: "Not found" };
    return { success: true as const, data: resume };
  } catch (e) {
    return { success: false as const, error: (e as Error).message };
  }
}

// ─── Upsert section ───────────────────────────────────────────────────────────

const UpsertSectionInput = z.object({
  resumeVersionId: z.string().cuid(),
  type: z.string() as z.ZodType<SectionType>,
  instanceIndex: z.number().int().min(0).default(0),
  data: z.unknown(),
});

export async function upsertSection(
  input: z.infer<typeof UpsertSectionInput>
): Promise<ActionResult<{ id: string; score: number }>> {
  try {
    const { userId, candidateId } = await requireCandidateSession();
    const parsed = UpsertSectionInput.parse(input);
    const { resumeVersionId, type, instanceIndex, data } = parsed;

    await assertOwnsResume(resumeVersionId, candidateId);

    const schema = SectionDataSchemas[type];
    if (!schema) throw new Error(`Unknown section type: ${type}`);

    // Sanitize HTML fields before validation
    const sanitized = sanitizeJsonHtml(data, type);

    const validatedData = schema.parse(sanitized);

    // Determine next order if creating new section
    const existing = await prisma.resumeSection.findUnique({
      where: { resumeVersionId_type_instanceIndex: { resumeVersionId, type, instanceIndex } },
      select: { id: true, order: true },
    });

    let sectionOrder = existing?.order ?? 0;
    if (!existing) {
      const maxOrder = await prisma.resumeSection.aggregate({
        where: { resumeVersionId },
        _max: { order: true },
      });
      sectionOrder = (maxOrder._max.order ?? -1) + 1;
    }

    const section = await prisma.resumeSection.upsert({
      where: { resumeVersionId_type_instanceIndex: { resumeVersionId, type, instanceIndex } },
      create: {
        resumeVersionId,
        type,
        instanceIndex,
        order: sectionOrder,
        data: validatedData as object,
      },
      update: {
        data: validatedData as object,
      },
      select: { id: true },
    });

    // Recompute readiness score
    const allSections = await prisma.resumeSection.findMany({
      where: { resumeVersionId },
    });
    const { score } = computeReadiness(allSections);

    await prisma.resumeVersion.update({
      where: { id: resumeVersionId },
      data: { cvScore: score },
    });

    await logResumeEvent({
      userId,
      resumeVersionId,
      eventType: "SECTION_UPSERTED",
      detail: { type, instanceIndex },
    });

    return { success: true, data: { id: section.id, score } };
  } catch (e) {
    if (e instanceof z.ZodError) {
      return { success: false, error: "Données invalides: " + e.errors.map((e) => e.message).join(", ") };
    }
    return { success: false, error: (e as Error).message };
  }
}

// ─── Reorder sections ─────────────────────────────────────────────────────────

export async function reorderSections(
  resumeVersionId: string,
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    const { userId, candidateId } = await requireCandidateSession();
    await assertOwnsResume(resumeVersionId, candidateId);

    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.resumeSection.updateMany({
          where: { id, resumeVersionId },
          data: { order: index },
        })
      )
    );

    await logResumeEvent({
      userId,
      resumeVersionId,
      eventType: "SECTION_REORDERED",
    });

    revalidatePath(`/[locale]/(candidate)/candidate/resume/${resumeVersionId}/edit`, "page");
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ─── Toggle visibility ────────────────────────────────────────────────────────

export async function toggleSectionVisibility(
  resumeVersionId: string,
  sectionId: string
): Promise<ActionResult<{ isVisible: boolean }>> {
  try {
    const { userId, candidateId } = await requireCandidateSession();
    await assertOwnsResume(resumeVersionId, candidateId);

    const section = await prisma.resumeSection.findUnique({
      where: { id: sectionId },
      select: { isVisible: true, resumeVersionId: true },
    });
    if (!section || section.resumeVersionId !== resumeVersionId) {
      throw new Error("Section not found");
    }

    const updated = await prisma.resumeSection.update({
      where: { id: sectionId },
      data: { isVisible: !section.isVisible },
      select: { isVisible: true },
    });

    await logResumeEvent({
      userId,
      resumeVersionId,
      eventType: "SECTION_VISIBILITY_TOGGLED",
      detail: { sectionId, isVisible: updated.isVisible },
    });

    return { success: true, data: { isVisible: updated.isVisible } };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ─── Delete section ───────────────────────────────────────────────────────────

export async function deleteSection(
  resumeVersionId: string,
  sectionId: string
): Promise<ActionResult> {
  try {
    const { userId, candidateId } = await requireCandidateSession();
    await assertOwnsResume(resumeVersionId, candidateId);

    const section = await prisma.resumeSection.findUnique({
      where: { id: sectionId },
      select: { type: true, resumeVersionId: true },
    });
    if (!section || section.resumeVersionId !== resumeVersionId) {
      throw new Error("Section not found");
    }

    // PERSONAL_INFO cannot be deleted
    if (section.type === "PERSONAL_INFO") {
      throw new Error("La section identité ne peut pas être supprimée");
    }

    await prisma.resumeSection.delete({ where: { id: sectionId } });

    await logResumeEvent({
      userId,
      resumeVersionId,
      eventType: "SECTION_DELETED",
      detail: { sectionId, type: section.type },
    });

    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ─── Update metadata ──────────────────────────────────────────────────────────

export async function updateResumeMetadata(
  input: z.infer<typeof UpdateResumeMetadataSchema>
): Promise<ActionResult> {
  try {
    const { userId, candidateId } = await requireCandidateSession();
    const parsed = UpdateResumeMetadataSchema.parse(input);
    const { resumeVersionId, label, templateKey, lang, theme } = parsed;

    const resume = await assertOwnsResume(resumeVersionId, candidateId);

    // Validate and merge theme — never persist unvalidated themeJson
    let themeJson: object | undefined;
    if (theme) {
      const validatedTheme = PartialCvThemeSchema.parse(theme);
      const dbResume = await prisma.resumeVersion.findUnique({
        where: { id: resumeVersionId },
        select: { themeJson: true, templateKey: true },
      });
      const merged = resolveCvTheme(
        templateKey ?? dbResume?.templateKey ?? "classic",
        { ...(dbResume?.themeJson as object ?? {}), ...validatedTheme }
      );
      themeJson = merged;
    }

    await prisma.resumeVersion.update({
      where: { id: resumeVersionId },
      data: {
        ...(label !== undefined && { label }),
        ...(templateKey !== undefined && { templateKey }),
        ...(lang !== undefined && { lang }),
        ...(themeJson !== undefined && { themeJson }),
      },
    });

    await logResumeEvent({
      userId,
      resumeVersionId,
      eventType: "METADATA_UPDATED",
      detail: { label, templateKey, lang },
    });

    return { success: true, data: undefined };
  } catch (e) {
    if (e instanceof z.ZodError) {
      return { success: false, error: "Données invalides" };
    }
    return { success: false, error: (e as Error).message };
  }
}

// ─── Publish ──────────────────────────────────────────────────────────────────

export async function publishResume(resumeVersionId: string): Promise<ActionResult> {
  try {
    const { userId, candidateId } = await requireCandidateSession();
    await assertOwnsResume(resumeVersionId, candidateId);

    const sections = await prisma.resumeSection.findMany({
      where: { resumeVersionId },
    });

    const { status, missingSections } = computeReadiness(sections);
    if (status === "INCOMPLETE") {
      return {
        success: false,
        error: `Sections manquantes: ${missingSections.join(", ")}`,
      };
    }

    // Build snapshot for immutable publication record
    const resume = await prisma.resumeVersion.findUnique({
      where: { id: resumeVersionId },
      include: { sections: { orderBy: { order: "asc" } } },
    });

    await prisma.resumeVersion.update({
      where: { id: resumeVersionId },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        snapshotJson: { resume, publishedAt: new Date().toISOString() },
      },
    });

    await logResumeEvent({
      userId,
      resumeVersionId,
      eventType: "RESUME_PUBLISHED",
    });

    revalidatePath("/[locale]/(candidate)/candidate/resume", "page");
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ─── Archive ──────────────────────────────────────────────────────────────────

export async function archiveResume(resumeVersionId: string): Promise<ActionResult> {
  try {
    const { userId, candidateId } = await requireCandidateSession();
    await assertOwnsResume(resumeVersionId, candidateId);

    await prisma.resumeVersion.update({
      where: { id: resumeVersionId },
      data: { status: "ARCHIVED", archivedAt: new Date() },
    });

    await logResumeEvent({
      userId,
      resumeVersionId,
      eventType: "RESUME_ARCHIVED",
    });

    revalidatePath("/[locale]/(candidate)/candidate/resume", "page");
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ─── Create new version ───────────────────────────────────────────────────────

export async function createNewVersion(parentResumeId: string): Promise<ActionResult<{ id: string }>> {
  try {
    const { userId, candidateId } = await requireCandidateSession();
    await assertOwnsResume(parentResumeId, candidateId);

    const parent = await prisma.resumeVersion.findUnique({
      where: { id: parentResumeId },
      include: { sections: true },
    });
    if (!parent) throw new Error("Resume not found");

    const count = await prisma.resumeVersion.count({ where: { candidateId } });

    const newVersion = await prisma.resumeVersion.create({
      data: {
        candidateId,
        parentResumeId,
        versionNumber: count + 1,
        label: parent.label ? `${parent.label} (copie)` : undefined,
        templateKey: parent.templateKey,
        lang: parent.lang,
        themeJson: parent.themeJson ?? undefined,
        status: "DRAFT",
        sections: {
          create: parent.sections.map((s) => ({
            type: s.type,
            instanceIndex: s.instanceIndex,
            order: s.order,
            isVisible: s.isVisible,
            data: s.data as object,
          })),
        },
      },
      select: { id: true },
    });

    await logResumeEvent({
      userId,
      resumeVersionId: newVersion.id,
      eventType: "RESUME_VERSION_CREATED",
      detail: { parentResumeId },
    });

    revalidatePath("/[locale]/(candidate)/candidate/resume", "page");
    return { success: true, data: { id: newVersion.id } };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ─── Set default ──────────────────────────────────────────────────────────────

export async function setDefaultResume(resumeVersionId: string): Promise<ActionResult> {
  try {
    const { userId, candidateId } = await requireCandidateSession();
    await assertOwnsResume(resumeVersionId, candidateId);

    await prisma.$transaction([
      prisma.resumeVersion.updateMany({
        where: { candidateId },
        data: { isDefault: false },
      }),
      prisma.resumeVersion.update({
        where: { id: resumeVersionId },
        data: { isDefault: true },
      }),
    ]);

    await logResumeEvent({
      userId,
      resumeVersionId,
      eventType: "DEFAULT_RESUME_SET",
    });

    revalidatePath("/[locale]/(candidate)/candidate/resume", "page");
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// ─── HTML sanitization helper ─────────────────────────────────────────────────

const HTML_FIELDS = new Set(["description", "content", "summary"]);

function sanitizeJsonHtml(data: unknown, _type: SectionType): unknown {
  if (!data || typeof data !== "object") return data;

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeJsonHtml(item, _type));
  }

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (HTML_FIELDS.has(key) && typeof value === "string") {
      result[key] = sanitizeHtml(value);
    } else if (typeof value === "object" && value !== null) {
      result[key] = sanitizeJsonHtml(value, _type);
    } else {
      result[key] = value;
    }
  }
  return result;
}
