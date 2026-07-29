import type { ResumeVersion, ResumeSection } from "@/app/generated/prisma";
import type { SectionType } from "../types/section-data";
import type { CvTheme } from "./cv-theme";

export interface CvRenderSection {
  id: string;
  type: SectionType;
  instanceIndex: number;
  order: number;
  isVisible: boolean;
  data: object;
}

export interface CvRenderData {
  resume: Pick<ResumeVersion, "id" | "templateKey" | "lang" | "cvScore">;
  sections: CvRenderSection[];
  theme: CvTheme;
}

export function buildCvRenderData(
  resume: ResumeVersion & { sections: ResumeSection[] },
  theme: CvTheme
): CvRenderData {
  const sections = resume.sections
    .filter((s) => s.isVisible)
    .sort((a, b) => a.order - b.order)
    .map((s) => ({
      id: s.id,
      type: s.type as SectionType,
      instanceIndex: s.instanceIndex,
      order: s.order,
      isVisible: s.isVisible,
      data: s.data as object,
    }));

  return {
    resume: {
      id: resume.id,
      templateKey: resume.templateKey,
      lang: resume.lang,
      cvScore: resume.cvScore,
    },
    sections,
    theme,
  };
}
