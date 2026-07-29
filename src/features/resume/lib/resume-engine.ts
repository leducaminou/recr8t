import type { ResumeSection } from "@/app/generated/prisma";
import { SECTION_REGISTRY, REQUIRED_SECTIONS } from "./section-registry";
import type { SectionType, SectionDataMap } from "../types/section-data";

export type ReadinessStatus = "INCOMPLETE" | "PUBLISHABLE" | "COMPLETE";

export interface ReadinessResult {
  status: ReadinessStatus;
  /** 0–100 progress score for UI */
  score: number;
  missingSections: SectionType[];
  weakSections: SectionType[];
}

function hasContent(section: ResumeSection): boolean {
  const data = section.data as Record<string, unknown>;
  if (!data) return false;

  const type = section.type as SectionType;
  const config = SECTION_REGISTRY[type];

  if (config.singleton) {
    if (type === "PERSONAL_INFO") {
      const d = data as Partial<SectionDataMap["PERSONAL_INFO"]>;
      return Boolean(d.firstName?.trim() && d.lastName?.trim() && d.email?.trim());
    }
    if (type === "SUMMARY") {
      const d = data as Partial<SectionDataMap["SUMMARY"]>;
      const text = d.content?.replace(/<[^>]+>/g, "").trim() ?? "";
      return text.length >= 50;
    }
    return true;
  }

  const items = (data.items as unknown[]) ?? [];
  return items.length > 0;
}

function sectionScore(section: ResumeSection): number {
  const type = section.type as SectionType;
  const config = SECTION_REGISTRY[type];
  if (!hasContent(section)) return 0;

  if (config.singleton) {
    if (type === "PERSONAL_INFO") {
      const d = section.data as Partial<SectionDataMap["PERSONAL_INFO"]>;
      const fields = [
        d.firstName, d.lastName, d.email, d.phone,
        d.title, d.location, d.linkedin,
      ];
      const filled = fields.filter((f) => f?.trim()).length;
      return filled / fields.length;
    }
    if (type === "SUMMARY") {
      const d = section.data as Partial<SectionDataMap["SUMMARY"]>;
      const text = d.content?.replace(/<[^>]+>/g, "").trim() ?? "";
      return Math.min(text.length / 300, 1);
    }
    return 1;
  }

  const items = ((section.data as Record<string, unknown>).items as unknown[]) ?? [];
  const maxItems = config.maxItems ?? 5;
  return Math.min(items.length / Math.min(3, maxItems), 1);
}

export function computeReadiness(sections: ResumeSection[]): ReadinessResult {
  const byType = new Map(sections.map((s) => [s.type as SectionType, s]));

  const missingSections: SectionType[] = REQUIRED_SECTIONS.filter(
    (t) => !byType.has(t) || !hasContent(byType.get(t)!)
  );

  let totalWeight = 0;
  let earnedWeight = 0;
  const weakSections: SectionType[] = [];

  for (const [type, config] of Object.entries(SECTION_REGISTRY) as [SectionType, (typeof SECTION_REGISTRY)[SectionType]][]) {
    const section = byType.get(type);
    if (!section) continue;
    if (!section.isVisible) continue;

    const score = sectionScore(section);
    totalWeight += config.weight;
    earnedWeight += config.weight * score;

    if (score > 0 && score < 0.5 && config.required) {
      weakSections.push(type);
    }
  }

  const normalizedScore = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  let status: ReadinessStatus;
  if (missingSections.length > 0) {
    status = "INCOMPLETE";
  } else if (normalizedScore >= 80) {
    status = "COMPLETE";
  } else {
    status = "PUBLISHABLE";
  }

  return { status, score: normalizedScore, missingSections, weakSections };
}
