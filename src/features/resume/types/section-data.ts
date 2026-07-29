export interface PersonalInfoData {
  firstName: string;
  lastName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  photo: string;
  summary: string;
}

export interface SummaryData {
  content: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

export interface ExperienceData {
  items: ExperienceItem[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
  grade: string;
}

export interface EducationData {
  items: EducationItem[];
}

export interface SkillItem {
  id: string;
  name: string;
  level: "beginner" | "intermediate" | "advanced" | "expert";
  category: string;
}

export interface SkillsData {
  items: SkillItem[];
  displayMode: "tags" | "bars" | "dots";
}

export interface LanguageItem {
  id: string;
  name: string;
  level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | "native";
}

export interface LanguagesData {
  items: LanguageItem[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  expiryDate: string;
  credentialId: string;
  url: string;
}

export interface CertificationsData {
  items: CertificationItem[];
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  url: string;
  repoUrl: string;
  technologies: string[];
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface ProjectsData {
  items: ProjectItem[];
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  date: string;
  issuer: string;
}

export interface AchievementsData {
  items: AchievementItem[];
}

export interface PublicationItem {
  id: string;
  title: string;
  authors: string;
  journal: string;
  date: string;
  url: string;
  doi: string;
  description: string;
}

export interface PublicationsData {
  items: PublicationItem[];
}

export interface OpenSourceItem {
  id: string;
  project: string;
  role: string;
  url: string;
  description: string;
  technologies: string[];
}

export interface OpenSourceData {
  items: OpenSourceItem[];
}

export interface VolunteeringItem {
  id: string;
  organization: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

export interface VolunteeringData {
  items: VolunteeringItem[];
}

export interface InterestItem {
  id: string;
  name: string;
}

export interface InterestsData {
  items: InterestItem[];
}

export interface ReferenceItem {
  id: string;
  name: string;
  position: string;
  company: string;
  email: string;
  phone: string;
  relationship: string;
}

export interface ReferencesData {
  items: ReferenceItem[];
  displayMode: "full" | "available_on_request";
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  tags: string[];
}

export interface PortfolioData {
  items: PortfolioItem[];
}

export interface LinkItem {
  id: string;
  label: string;
  url: string;
}

export interface LinksData {
  items: LinkItem[];
}

export interface CustomData {
  title: string;
  content: string;
}

export interface SectionDataMap {
  PERSONAL_INFO: PersonalInfoData;
  SUMMARY: SummaryData;
  EXPERIENCE: ExperienceData;
  EDUCATION: EducationData;
  SKILLS: SkillsData;
  LANGUAGES: LanguagesData;
  CERTIFICATIONS: CertificationsData;
  PROJECTS: ProjectsData;
  ACHIEVEMENTS: AchievementsData;
  PUBLICATIONS: PublicationsData;
  OPEN_SOURCE: OpenSourceData;
  VOLUNTEERING: VolunteeringData;
  INTERESTS: InterestsData;
  REFERENCES: ReferencesData;
  PORTFOLIO: PortfolioData;
  LINKS: LinksData;
  CUSTOM: CustomData;
}

export type SectionType = keyof SectionDataMap;

export type AnySectionData = SectionDataMap[SectionType];
