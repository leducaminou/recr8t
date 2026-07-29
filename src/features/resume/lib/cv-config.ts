export const AUTOSAVE_DEBOUNCE_MS = 600;
export const MAX_EXPERIENCE_ITEMS = 20;
export const MAX_EDUCATION_ITEMS = 10;
export const MAX_SKILLS_ITEMS = 50;
export const MAX_LANGUAGES_ITEMS = 10;
export const MAX_CERTIFICATIONS_ITEMS = 20;
export const MAX_PROJECTS_ITEMS = 20;
export const MAX_ACHIEVEMENTS_ITEMS = 20;
export const MAX_PUBLICATIONS_ITEMS = 20;
export const MAX_OPEN_SOURCE_ITEMS = 20;
export const MAX_VOLUNTEERING_ITEMS = 10;
export const MAX_INTERESTS_ITEMS = 20;
export const MAX_REFERENCES_ITEMS = 5;
export const MAX_PORTFOLIO_ITEMS = 20;
export const MAX_LINKS_ITEMS = 10;
export const MAX_CUSTOM_SECTIONS = 5;

export const CV_TEMPLATES = ["classic", "contemporary", "executive"] as const;
export type CvTemplateKey = (typeof CV_TEMPLATES)[number];

export const CV_FONTS = [
  { key: "inter", label: "Inter", family: "Inter, sans-serif" },
  { key: "roboto", label: "Roboto", family: "Roboto, sans-serif" },
  { key: "lato", label: "Lato", family: "Lato, sans-serif" },
  { key: "opensans", label: "Open Sans", family: "'Open Sans', sans-serif" },
  { key: "montserrat", label: "Montserrat", family: "Montserrat, sans-serif" },
  { key: "playfair", label: "Playfair Display", family: "'Playfair Display', serif" },
  { key: "merriweather", label: "Merriweather", family: "Merriweather, serif" },
  { key: "georgia", label: "Georgia", family: "Georgia, serif" },
  { key: "sourcesans", label: "Source Sans Pro", family: "'Source Sans Pro', sans-serif" },
  { key: "nunito", label: "Nunito", family: "Nunito, sans-serif" },
] as const;

export type CvFontKey = (typeof CV_FONTS)[number]["key"];

export const CV_ACCENT_COLORS = [
  "#1a1a2e", "#2563eb", "#7c3aed", "#059669",
  "#dc2626", "#d97706", "#0891b2", "#be185d",
] as const;

export const DEFAULT_SECTION_ORDER = [
  "PERSONAL_INFO",
  "SUMMARY",
  "EXPERIENCE",
  "EDUCATION",
  "SKILLS",
  "LANGUAGES",
  "CERTIFICATIONS",
  "PROJECTS",
  "ACHIEVEMENTS",
  "OPEN_SOURCE",
  "PUBLICATIONS",
  "VOLUNTEERING",
  "PORTFOLIO",
  "LINKS",
  "INTERESTS",
  "REFERENCES",
  "CUSTOM",
] as const;
