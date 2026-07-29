import type { CvRenderSection } from "../../lib/resume-renderer";
import type {
  PersonalInfoData, SummaryData, ExperienceData, EducationData,
  SkillsData, LanguagesData, CertificationsData, ProjectsData,
  AchievementsData, PublicationsData, OpenSourceData, VolunteeringData,
  InterestsData, ReferencesData, PortfolioData, LinksData, CustomData,
} from "../../types/section-data";

interface Props {
  section: CvRenderSection;
}

function formatDate(date: string): string {
  if (!date) return "";
  const [year, month] = date.split("-");
  if (!month) return year;
  const d = new Date(parseInt(year), parseInt(month) - 1);
  return d.toLocaleDateString("fr-FR", { month: "short", year: "numeric" });
}

function DateRange({ start, end, isCurrent }: { start: string; end: string; isCurrent?: boolean }) {
  const s = formatDate(start);
  const e = isCurrent ? "Présent" : formatDate(end);
  if (!s && !e) return null;
  return <span className="cv-date text-muted-foreground text-xs">{s}{s && e ? " – " : ""}{e}</span>;
}

export function CvSectionRenderer({ section }: Props) {
  const d = section.data;

  switch (section.type) {
    case "PERSONAL_INFO": {
      const data = d as PersonalInfoData;
      return (
        <div className="cv-personal-info mb-6">
          <h1 className="cv-name text-2xl font-bold">{data.firstName} {data.lastName}</h1>
          {data.title && <p className="cv-title text-lg text-[var(--cv-accent)] font-medium mt-0.5">{data.title}</p>}
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
            {data.email && <span>{data.email}</span>}
            {data.phone && <span>{data.phone}</span>}
            {data.location && <span>{data.location}</span>}
            {data.linkedin && <a href={data.linkedin} className="text-[var(--cv-accent)]">LinkedIn</a>}
            {data.website && <a href={data.website} className="text-[var(--cv-accent)]">{data.website.replace(/^https?:\/\//, "")}</a>}
          </div>
        </div>
      );
    }

    case "SUMMARY": {
      const data = d as SummaryData;
      if (!data.content) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Profil</h2>
          <div className="cv-prose text-sm mt-1" dangerouslySetInnerHTML={{ __html: data.content }} />
        </div>
      );
    }

    case "EXPERIENCE": {
      const data = d as ExperienceData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Expérience</h2>
          <div className="space-y-3 mt-2">
            {data.items.map((item) => (
              <div key={item.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm">{item.position}</p>
                    <p className="text-sm text-[var(--cv-accent)]">{item.company}{item.location ? ` · ${item.location}` : ""}</p>
                  </div>
                  <DateRange start={item.startDate} end={item.endDate} isCurrent={item.isCurrent} />
                </div>
                {item.description && (
                  <div className="cv-prose text-xs mt-1 text-muted-foreground" dangerouslySetInnerHTML={{ __html: item.description }} />
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "EDUCATION": {
      const data = d as EducationData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Formation</h2>
          <div className="space-y-3 mt-2">
            {data.items.map((item) => (
              <div key={item.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm">{item.degree}{item.field ? ` – ${item.field}` : ""}</p>
                    <p className="text-sm text-[var(--cv-accent)]">{item.institution}</p>
                    {item.grade && <p className="text-xs text-muted-foreground">{item.grade}</p>}
                  </div>
                  <DateRange start={item.startDate} end={item.endDate} isCurrent={item.isCurrent} />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "SKILLS": {
      const data = d as SkillsData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Compétences</h2>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {data.items.map((item) => (
              <span key={item.id} className="rounded-full border px-2.5 py-0.5 text-xs">
                {item.name}
              </span>
            ))}
          </div>
        </div>
      );
    }

    case "LANGUAGES": {
      const data = d as LanguagesData;
      if (!data.items?.length) return null;
      const levelLabel: Record<string, string> = { A1: "Débutant", A2: "Élémentaire", B1: "Intermédiaire", B2: "Avancé", C1: "Confirmé", C2: "Maîtrisé", native: "Natif" };
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Langues</h2>
          <div className="space-y-1 mt-2">
            {data.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span>{item.name}</span>
                <span className="text-xs text-muted-foreground">{levelLabel[item.level] ?? item.level}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "CERTIFICATIONS": {
      const data = d as CertificationsData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Certifications</h2>
          <div className="space-y-2 mt-2">
            {data.items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">{item.name}</p>
                  {item.issuer && <p className="text-xs text-muted-foreground">{item.issuer}</p>}
                </div>
                {item.date && <span className="text-xs text-muted-foreground shrink-0">{formatDate(item.date)}</span>}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "PROJECTS": {
      const data = d as ProjectsData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Projets</h2>
          <div className="space-y-3 mt-2">
            {data.items.map((item) => (
              <div key={item.id}>
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-sm">{item.name}</p>
                  <DateRange start={item.startDate} end={item.endDate} isCurrent={item.isCurrent} />
                </div>
                {item.description && <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>}
                {item.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {item.technologies.map((t) => <span key={t} className="text-[10px] rounded border px-1.5 py-0.5">{t}</span>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "ACHIEVEMENTS": {
      const data = d as AchievementsData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Réalisations</h2>
          <div className="space-y-2 mt-2">
            {data.items.map((item) => (
              <div key={item.id}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{item.title}</p>
                  {item.date && <span className="text-xs text-muted-foreground shrink-0">{formatDate(item.date)}</span>}
                </div>
                {item.description && <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "INTERESTS": {
      const data = d as InterestsData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Centres d&apos;intérêt</h2>
          <p className="text-sm mt-1">{data.items.map((i) => i.name).filter(Boolean).join(" · ")}</p>
        </div>
      );
    }

    case "REFERENCES": {
      const data = d as ReferencesData;
      if (data.displayMode === "available_on_request") {
        return (
          <div className="cv-section mb-4">
            <h2 className="cv-section-title">Références</h2>
            <p className="text-sm text-muted-foreground mt-1">Disponibles sur demande</p>
          </div>
        );
      }
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Références</h2>
          <div className="grid grid-cols-2 gap-3 mt-2">
            {data.items.map((item) => (
              <div key={item.id}>
                <p className="text-sm font-medium">{item.name}</p>
                {item.position && <p className="text-xs text-muted-foreground">{item.position}{item.company ? ` · ${item.company}` : ""}</p>}
                {item.email && <p className="text-xs text-[var(--cv-accent)]">{item.email}</p>}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "LINKS": {
      const data = d as LinksData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Liens</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
            {data.items.map((item) => (
              <a key={item.id} href={item.url} className="text-xs text-[var(--cv-accent)]">{item.label || item.url}</a>
            ))}
          </div>
        </div>
      );
    }

    case "CUSTOM": {
      const data = d as CustomData;
      return (
        <div className="cv-section mb-4">
          {data.title && <h2 className="cv-section-title">{data.title}</h2>}
          {data.content && <div className="cv-prose text-sm mt-1" dangerouslySetInnerHTML={{ __html: data.content }} />}
        </div>
      );
    }

    // Sections with simpler renders
    case "PUBLICATIONS": {
      const data = d as PublicationsData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Publications</h2>
          <div className="space-y-2 mt-2">
            {data.items.map((item) => (
              <div key={item.id}>
                <p className="text-sm font-medium">{item.title}</p>
                {item.journal && <p className="text-xs text-muted-foreground">{item.journal}{item.date ? ` · ${formatDate(item.date)}` : ""}</p>}
                {item.authors && <p className="text-xs text-muted-foreground">{item.authors}</p>}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "OPEN_SOURCE": {
      const data = d as OpenSourceData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Open Source</h2>
          <div className="space-y-2 mt-2">
            {data.items.map((item) => (
              <div key={item.id}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{item.project}</p>
                  {item.role && <span className="text-xs text-muted-foreground">{item.role}</span>}
                </div>
                {item.description && <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "VOLUNTEERING": {
      const data = d as VolunteeringData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Bénévolat</h2>
          <div className="space-y-2 mt-2">
            {data.items.map((item) => (
              <div key={item.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{item.organization}</p>
                    {item.role && <p className="text-xs text-muted-foreground">{item.role}</p>}
                  </div>
                  <DateRange start={item.startDate} end={item.endDate} isCurrent={item.isCurrent} />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "PORTFOLIO": {
      const data = d as PortfolioData;
      if (!data.items?.length) return null;
      return (
        <div className="cv-section mb-4">
          <h2 className="cv-section-title">Portfolio</h2>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {data.items.map((item) => (
              <div key={item.id} className="rounded border p-2">
                <p className="text-xs font-medium">{item.title}</p>
                {item.url && <a href={item.url} className="text-[10px] text-[var(--cv-accent)]">{item.url.replace(/^https?:\/\//, "")}</a>}
              </div>
            ))}
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}
