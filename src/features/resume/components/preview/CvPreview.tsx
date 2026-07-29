"use client";

import type { ResumeVersion, ResumeSection } from "@/app/generated/prisma";
import type { CvTheme } from "../../lib/cv-theme";
import { buildCvRenderData } from "../../lib/resume-renderer";
import { buildThemeVars } from "../../lib/cv-theme";
import { CvSectionRenderer } from "./CvSectionRenderer";

interface Props {
  resume: ResumeVersion & { sections: ResumeSection[] };
  sections?: ResumeSection[];
  theme: CvTheme;
}

export function CvPreview({ resume, theme }: Props) {
  const renderData = buildCvRenderData(resume, theme);
  const themeVars = buildThemeVars(theme);

  return (
    <div
      className="cv-root bg-white shadow-xl"
      style={{
        width: "794px", // A4 at 96dpi
        minHeight: "1122px",
        padding: "var(--cv-page-margin, 2cm)",
        fontFamily: theme.fontKey,
        fontSize: "var(--cv-font-size, 14px)",
        ...themeVars,
      }}
    >
      <style>{`
        .cv-root .cv-section-title {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--cv-accent);
          padding-bottom: 4px;
          border-bottom: 1.5px solid var(--cv-accent);
          margin-bottom: 8px;
        }
        .cv-root .cv-prose ul { list-style: disc; padding-left: 1rem; }
        .cv-root .cv-prose ol { list-style: decimal; padding-left: 1rem; }
        .cv-root .cv-prose p:not(:last-child) { margin-bottom: 0.25rem; }
      `}</style>

      {renderData.sections.map((section) => (
        <CvSectionRenderer key={`${section.id}-${section.instanceIndex}`} section={section} />
      ))}
    </div>
  );
}
