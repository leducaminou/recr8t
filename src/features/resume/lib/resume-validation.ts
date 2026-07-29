import { z } from "zod";

const nonEmpty = z.string().min(1);
const optStr = z.string().default("");
const optUrl = z.string().url().or(z.literal("")).default("");
const isoDate = z.string().regex(/^\d{4}-\d{2}$|^\d{4}-\d{2}-\d{2}$|^$/).default("");

// ─── Item base ────────────────────────────────────────────────────────────────
const itemId = z.string().cuid().or(z.string().min(1));

// ─── Personal Info ─────────────────────────────────────────────────────────────
export const PersonalInfoSchema = z.object({
  firstName: optStr,
  lastName: optStr,
  title: optStr,
  email: z.string().email().or(z.literal("")).default(""),
  phone: optStr,
  location: optStr,
  website: optUrl,
  linkedin: optUrl,
  github: optUrl,
  photo: optUrl,
  summary: z.string().max(5000).default(""),
});

// ─── Summary ──────────────────────────────────────────────────────────────────
export const SummarySchema = z.object({
  content: z.string().max(5000).default(""),
});

// ─── Experience ───────────────────────────────────────────────────────────────
const ExperienceItemSchema = z.object({
  id: itemId,
  company: nonEmpty,
  position: nonEmpty,
  location: optStr,
  startDate: isoDate,
  endDate: isoDate,
  isCurrent: z.boolean().default(false),
  description: z.string().max(5000).default(""),
});

export const ExperienceSchema = z.object({
  items: z.array(ExperienceItemSchema).max(20),
});

// ─── Education ────────────────────────────────────────────────────────────────
const EducationItemSchema = z.object({
  id: itemId,
  institution: nonEmpty,
  degree: optStr,
  field: optStr,
  location: optStr,
  startDate: isoDate,
  endDate: isoDate,
  isCurrent: z.boolean().default(false),
  description: z.string().max(3000).default(""),
  grade: optStr,
});

export const EducationSchema = z.object({
  items: z.array(EducationItemSchema).max(10),
});

// ─── Skills ───────────────────────────────────────────────────────────────────
const SkillItemSchema = z.object({
  id: itemId,
  name: nonEmpty,
  level: z.enum(["beginner", "intermediate", "advanced", "expert"]).default("intermediate"),
  category: optStr,
});

export const SkillsSchema = z.object({
  items: z.array(SkillItemSchema).max(50),
  displayMode: z.enum(["tags", "bars", "dots"]).default("tags"),
});

// ─── Languages ────────────────────────────────────────────────────────────────
const LanguageItemSchema = z.object({
  id: itemId,
  name: nonEmpty,
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2", "native"]).default("B2"),
});

export const LanguagesSchema = z.object({
  items: z.array(LanguageItemSchema).max(10),
});

// ─── Certifications ───────────────────────────────────────────────────────────
const CertificationItemSchema = z.object({
  id: itemId,
  name: nonEmpty,
  issuer: optStr,
  date: isoDate,
  expiryDate: isoDate,
  credentialId: optStr,
  url: optUrl,
});

export const CertificationsSchema = z.object({
  items: z.array(CertificationItemSchema).max(20),
});

// ─── Projects ─────────────────────────────────────────────────────────────────
const ProjectItemSchema = z.object({
  id: itemId,
  name: nonEmpty,
  description: z.string().max(3000).default(""),
  url: optUrl,
  repoUrl: optUrl,
  technologies: z.array(z.string()).default([]),
  startDate: isoDate,
  endDate: isoDate,
  isCurrent: z.boolean().default(false),
});

export const ProjectsSchema = z.object({
  items: z.array(ProjectItemSchema).max(20),
});

// ─── Achievements ─────────────────────────────────────────────────────────────
const AchievementItemSchema = z.object({
  id: itemId,
  title: nonEmpty,
  description: z.string().max(2000).default(""),
  date: isoDate,
  issuer: optStr,
});

export const AchievementsSchema = z.object({
  items: z.array(AchievementItemSchema).max(20),
});

// ─── Publications ─────────────────────────────────────────────────────────────
const PublicationItemSchema = z.object({
  id: itemId,
  title: nonEmpty,
  authors: optStr,
  journal: optStr,
  date: isoDate,
  url: optUrl,
  doi: optStr,
  description: z.string().max(2000).default(""),
});

export const PublicationsSchema = z.object({
  items: z.array(PublicationItemSchema).max(20),
});

// ─── Open Source ──────────────────────────────────────────────────────────────
const OpenSourceItemSchema = z.object({
  id: itemId,
  project: nonEmpty,
  role: optStr,
  url: optUrl,
  description: z.string().max(2000).default(""),
  technologies: z.array(z.string()).default([]),
});

export const OpenSourceSchema = z.object({
  items: z.array(OpenSourceItemSchema).max(20),
});

// ─── Volunteering ─────────────────────────────────────────────────────────────
const VolunteeringItemSchema = z.object({
  id: itemId,
  organization: nonEmpty,
  role: optStr,
  location: optStr,
  startDate: isoDate,
  endDate: isoDate,
  isCurrent: z.boolean().default(false),
  description: z.string().max(3000).default(""),
});

export const VolunteeringSchema = z.object({
  items: z.array(VolunteeringItemSchema).max(10),
});

// ─── Interests ────────────────────────────────────────────────────────────────
const InterestItemSchema = z.object({
  id: itemId,
  name: nonEmpty,
});

export const InterestsSchema = z.object({
  items: z.array(InterestItemSchema).max(20),
});

// ─── References ───────────────────────────────────────────────────────────────
const ReferenceItemSchema = z.object({
  id: itemId,
  name: nonEmpty,
  position: optStr,
  company: optStr,
  email: z.string().email().or(z.literal("")).default(""),
  phone: optStr,
  relationship: optStr,
});

export const ReferencesSchema = z.object({
  items: z.array(ReferenceItemSchema).max(5),
  displayMode: z.enum(["full", "available_on_request"]).default("full"),
});

// ─── Portfolio ────────────────────────────────────────────────────────────────
const PortfolioItemSchema = z.object({
  id: itemId,
  title: nonEmpty,
  description: z.string().max(2000).default(""),
  url: optUrl,
  imageUrl: optUrl,
  tags: z.array(z.string()).default([]),
});

export const PortfolioSchema = z.object({
  items: z.array(PortfolioItemSchema).max(20),
});

// ─── Links ────────────────────────────────────────────────────────────────────
const LinkItemSchema = z.object({
  id: itemId,
  label: nonEmpty,
  url: optUrl,
});

export const LinksSchema = z.object({
  items: z.array(LinkItemSchema).max(10),
});

// ─── Custom ───────────────────────────────────────────────────────────────────
export const CustomSchema = z.object({
  title: z.string().max(100).default(""),
  content: z.string().max(5000).default(""),
});

// ─── Registry map ─────────────────────────────────────────────────────────────
export const SectionDataSchemas = {
  PERSONAL_INFO: PersonalInfoSchema,
  SUMMARY: SummarySchema,
  EXPERIENCE: ExperienceSchema,
  EDUCATION: EducationSchema,
  SKILLS: SkillsSchema,
  LANGUAGES: LanguagesSchema,
  CERTIFICATIONS: CertificationsSchema,
  PROJECTS: ProjectsSchema,
  ACHIEVEMENTS: AchievementsSchema,
  PUBLICATIONS: PublicationsSchema,
  OPEN_SOURCE: OpenSourceSchema,
  VOLUNTEERING: VolunteeringSchema,
  INTERESTS: InterestsSchema,
  REFERENCES: ReferencesSchema,
  PORTFOLIO: PortfolioSchema,
  LINKS: LinksSchema,
  CUSTOM: CustomSchema,
} as const;

// ─── Theme validation ─────────────────────────────────────────────────────────
export const PartialCvThemeSchema = z.object({
  templateKey: z.enum(["classic", "contemporary", "executive"]).optional(),
  fontKey: z.string().optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  pageMargin: z.enum(["compact", "normal", "relaxed"]).optional(),
  sectionSpacing: z.enum(["compact", "normal", "relaxed"]).optional(),
  fontSize: z.enum(["small", "normal", "large"]).optional(),
}).strict();

// ─── Resume metadata ──────────────────────────────────────────────────────────
export const UpdateResumeMetadataSchema = z.object({
  resumeVersionId: z.string().cuid(),
  label: z.string().max(100).optional(),
  templateKey: z.enum(["classic", "contemporary", "executive"]).optional(),
  lang: z.enum(["FR", "EN"]).optional(),
  theme: PartialCvThemeSchema.optional(),
});
