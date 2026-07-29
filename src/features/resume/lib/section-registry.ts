import type { SectionType } from "../types/section-data";

export interface SectionConfig {
  type: SectionType;
  /** i18n key prefix within builder namespace */
  labelKey: string;
  /** Whether this section must be present for PUBLISHABLE status */
  required: boolean;
  /** Weight used in readiness computation (0–1) */
  weight: number;
  /** Maximum items for list sections (undefined for singleton sections) */
  maxItems?: number;
  /** Singleton sections have no add-item button */
  singleton: boolean;
  /** Whether DnD reorder is available within items */
  reorderable: boolean;
  /** Icon name (Lucide) */
  icon: string;
  /** Section can have multiple instances (only CUSTOM) */
  multiInstance: boolean;
}

export const SECTION_REGISTRY: Record<SectionType, SectionConfig> = {
  PERSONAL_INFO: {
    type: "PERSONAL_INFO",
    labelKey: "sections.personalInfo",
    required: true,
    weight: 0.25,
    singleton: true,
    reorderable: false,
    icon: "User",
    multiInstance: false,
  },
  SUMMARY: {
    type: "SUMMARY",
    labelKey: "sections.summary",
    required: true,
    weight: 0.1,
    singleton: true,
    reorderable: false,
    icon: "AlignLeft",
    multiInstance: false,
  },
  EXPERIENCE: {
    type: "EXPERIENCE",
    labelKey: "sections.experience",
    required: true,
    weight: 0.25,
    maxItems: 20,
    singleton: false,
    reorderable: true,
    icon: "Briefcase",
    multiInstance: false,
  },
  EDUCATION: {
    type: "EDUCATION",
    labelKey: "sections.education",
    required: true,
    weight: 0.15,
    maxItems: 10,
    singleton: false,
    reorderable: true,
    icon: "GraduationCap",
    multiInstance: false,
  },
  SKILLS: {
    type: "SKILLS",
    labelKey: "sections.skills",
    required: true,
    weight: 0.1,
    maxItems: 50,
    singleton: false,
    reorderable: true,
    icon: "Zap",
    multiInstance: false,
  },
  LANGUAGES: {
    type: "LANGUAGES",
    labelKey: "sections.languages",
    required: false,
    weight: 0.05,
    maxItems: 10,
    singleton: false,
    reorderable: true,
    icon: "Globe",
    multiInstance: false,
  },
  CERTIFICATIONS: {
    type: "CERTIFICATIONS",
    labelKey: "sections.certifications",
    required: false,
    weight: 0.03,
    maxItems: 20,
    singleton: false,
    reorderable: true,
    icon: "Award",
    multiInstance: false,
  },
  PROJECTS: {
    type: "PROJECTS",
    labelKey: "sections.projects",
    required: false,
    weight: 0.05,
    maxItems: 20,
    singleton: false,
    reorderable: true,
    icon: "FolderOpen",
    multiInstance: false,
  },
  ACHIEVEMENTS: {
    type: "ACHIEVEMENTS",
    labelKey: "sections.achievements",
    required: false,
    weight: 0.02,
    maxItems: 20,
    singleton: false,
    reorderable: true,
    icon: "Trophy",
    multiInstance: false,
  },
  PUBLICATIONS: {
    type: "PUBLICATIONS",
    labelKey: "sections.publications",
    required: false,
    weight: 0.02,
    maxItems: 20,
    singleton: false,
    reorderable: true,
    icon: "BookOpen",
    multiInstance: false,
  },
  OPEN_SOURCE: {
    type: "OPEN_SOURCE",
    labelKey: "sections.openSource",
    required: false,
    weight: 0.02,
    maxItems: 20,
    singleton: false,
    reorderable: true,
    icon: "Code2",
    multiInstance: false,
  },
  VOLUNTEERING: {
    type: "VOLUNTEERING",
    labelKey: "sections.volunteering",
    required: false,
    weight: 0.01,
    maxItems: 10,
    singleton: false,
    reorderable: true,
    icon: "Heart",
    multiInstance: false,
  },
  INTERESTS: {
    type: "INTERESTS",
    labelKey: "sections.interests",
    required: false,
    weight: 0.01,
    maxItems: 20,
    singleton: false,
    reorderable: true,
    icon: "Smile",
    multiInstance: false,
  },
  REFERENCES: {
    type: "REFERENCES",
    labelKey: "sections.references",
    required: false,
    weight: 0.01,
    maxItems: 5,
    singleton: false,
    reorderable: true,
    icon: "Users",
    multiInstance: false,
  },
  PORTFOLIO: {
    type: "PORTFOLIO",
    labelKey: "sections.portfolio",
    required: false,
    weight: 0.02,
    maxItems: 20,
    singleton: false,
    reorderable: true,
    icon: "Image",
    multiInstance: false,
  },
  LINKS: {
    type: "LINKS",
    labelKey: "sections.links",
    required: false,
    weight: 0.01,
    maxItems: 10,
    singleton: false,
    reorderable: true,
    icon: "Link",
    multiInstance: false,
  },
  CUSTOM: {
    type: "CUSTOM",
    labelKey: "sections.custom",
    required: false,
    weight: 0.01,
    singleton: false,
    reorderable: false,
    icon: "Plus",
    multiInstance: true,
  },
};

export const REQUIRED_SECTIONS = Object.values(SECTION_REGISTRY)
  .filter((s) => s.required)
  .map((s) => s.type);
