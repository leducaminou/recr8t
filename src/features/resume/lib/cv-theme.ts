import type { CvFontKey, CvTemplateKey } from "./cv-config";
import { CV_ACCENT_COLORS } from "./cv-config";

export interface CvTheme {
  templateKey: CvTemplateKey;
  fontKey: CvFontKey;
  accentColor: string;
  pageMargin: "compact" | "normal" | "relaxed";
  sectionSpacing: "compact" | "normal" | "relaxed";
  fontSize: "small" | "normal" | "large";
}

const TEMPLATE_DEFAULTS: Record<CvTemplateKey, CvTheme> = {
  classic: {
    templateKey: "classic",
    fontKey: "inter",
    accentColor: CV_ACCENT_COLORS[0],
    pageMargin: "normal",
    sectionSpacing: "normal",
    fontSize: "normal",
  },
  contemporary: {
    templateKey: "contemporary",
    fontKey: "montserrat",
    accentColor: CV_ACCENT_COLORS[1],
    pageMargin: "normal",
    sectionSpacing: "normal",
    fontSize: "normal",
  },
  executive: {
    templateKey: "executive",
    fontKey: "playfair",
    accentColor: CV_ACCENT_COLORS[0],
    pageMargin: "relaxed",
    sectionSpacing: "relaxed",
    fontSize: "normal",
  },
};

export function resolveCvTheme(
  templateKey: string,
  saved: Partial<CvTheme> | null | undefined
): CvTheme {
  const key = (
    templateKey === "default" ? "classic" : templateKey
  ) as CvTemplateKey;
  const defaults = TEMPLATE_DEFAULTS[key] ?? TEMPLATE_DEFAULTS.classic;
  return { ...defaults, ...saved, templateKey: key };
}

export function buildThemeVars(theme: CvTheme): Record<string, string> {
  const spacingMap = { compact: "0.75rem", normal: "1rem", relaxed: "1.5rem" };
  const fontSizeMap = { small: "13px", normal: "14px", large: "15px" };
  const marginMap = { compact: "1.5cm", normal: "2cm", relaxed: "2.5cm" };

  return {
    "--cv-accent": theme.accentColor,
    "--cv-font-size": fontSizeMap[theme.fontSize],
    "--cv-section-spacing": spacingMap[theme.sectionSpacing],
    "--cv-page-margin": marginMap[theme.pageMargin],
  };
}
