import type { SectionType, AnySectionData } from "../../types/section-data";
import type { ComponentType } from "react";
import { PersonalInfoSection } from "./PersonalInfoSection";
import { SummarySection } from "./SummarySection";
import { ExperienceSection } from "./ExperienceSection";
import { EducationSection } from "./EducationSection";
import { SkillsSection } from "./SkillsSection";
import { LanguagesSection } from "./LanguagesSection";
import { CertificationsSection } from "./CertificationsSection";
import { ProjectsSection } from "./ProjectsSection";
import { AchievementsSection } from "./AchievementsSection";
import { PublicationsSection } from "./PublicationsSection";
import { OpenSourceSection } from "./OpenSourceSection";
import { VolunteeringSection } from "./VolunteeringSection";
import { InterestsSection } from "./InterestsSection";
import { ReferencesSection } from "./ReferencesSection";
import { PortfolioSection } from "./PortfolioSection";
import { LinksSection } from "./LinksSection";
import { CustomSection } from "./CustomSection";

export interface SectionFormProps {
  sectionId: string;
  sectionType: SectionType;
  instanceIndex: number;
  data: object;
}

const formMap: Record<SectionType, ComponentType<SectionFormProps>> = {
  PERSONAL_INFO: PersonalInfoSection,
  SUMMARY: SummarySection,
  EXPERIENCE: ExperienceSection,
  EDUCATION: EducationSection,
  SKILLS: SkillsSection,
  LANGUAGES: LanguagesSection,
  CERTIFICATIONS: CertificationsSection,
  PROJECTS: ProjectsSection,
  ACHIEVEMENTS: AchievementsSection,
  PUBLICATIONS: PublicationsSection,
  OPEN_SOURCE: OpenSourceSection,
  VOLUNTEERING: VolunteeringSection,
  INTERESTS: InterestsSection,
  REFERENCES: ReferencesSection,
  PORTFOLIO: PortfolioSection,
  LINKS: LinksSection,
  CUSTOM: CustomSection,
};

export function getSectionForm(type: SectionType): ComponentType<SectionFormProps> {
  return formMap[type];
}

const defaultDataMap: Record<SectionType, AnySectionData> = {
  PERSONAL_INFO: { firstName: "", lastName: "", title: "", email: "", phone: "", location: "", website: "", linkedin: "", github: "", photo: "", summary: "" },
  SUMMARY: { content: "" },
  EXPERIENCE: { items: [] },
  EDUCATION: { items: [] },
  SKILLS: { items: [], displayMode: "tags" },
  LANGUAGES: { items: [] },
  CERTIFICATIONS: { items: [] },
  PROJECTS: { items: [] },
  ACHIEVEMENTS: { items: [] },
  PUBLICATIONS: { items: [] },
  OPEN_SOURCE: { items: [] },
  VOLUNTEERING: { items: [] },
  INTERESTS: { items: [] },
  REFERENCES: { items: [], displayMode: "full" },
  PORTFOLIO: { items: [] },
  LINKS: { items: [] },
  CUSTOM: { title: "", content: "" },
};

export function getDefaultSectionData(type: SectionType): AnySectionData {
  return defaultDataMap[type];
}
