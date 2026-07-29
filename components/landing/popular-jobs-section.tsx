import Link from "next/link";
import { getLocale } from "next-intl/server";
import { TrendingUp } from "lucide-react";

const translations = {
  fr: {
    badge: "Tendances",
    title: "Emplois",
    titleAccent: "populaires",
    description: "Les métiers les plus recherchés par les candidats en ce moment.",
    jobsLabel: "offres",
    jobs: [
      { slug: "developpeur-web",     label: "Développeur Web",     count: 312 },
      { slug: "comptable",            label: "Comptable",            count: 198 },
      { slug: "commercial",           label: "Commercial",           count: 274 },
      { slug: "chauffeur",            label: "Chauffeur",            count: 156 },
      { slug: "assistant-rh",         label: "Assistant RH",         count: 143 },
      { slug: "community-manager",    label: "Community Manager",    count: 189 },
      { slug: "data-analyst",         label: "Data Analyst",         count: 97  },
      { slug: "chef-de-projet",       label: "Chef de Projet",       count: 221 },
    ],
  },
  en: {
    badge: "Trending",
    title: "Popular",
    titleAccent: "Jobs",
    description: "The most searched job titles by candidates right now.",
    jobsLabel: "jobs",
    jobs: [
      { slug: "developpeur-web",     label: "Web Developer",       count: 312 },
      { slug: "comptable",            label: "Accountant",           count: 198 },
      { slug: "commercial",           label: "Sales Representative", count: 274 },
      { slug: "chauffeur",            label: "Driver",               count: 156 },
      { slug: "assistant-rh",         label: "HR Assistant",         count: 143 },
      { slug: "community-manager",    label: "Community Manager",    count: 189 },
      { slug: "data-analyst",         label: "Data Analyst",         count: 97  },
      { slug: "chef-de-projet",       label: "Project Manager",      count: 221 },
    ],
  },
} as const;

export async function PopularJobsSection() {
  const locale = await getLocale();
  const t = translations[locale as keyof typeof translations] ?? translations.fr;

  const sorted = [...t.jobs].sort((a, b) => b.count - a.count);

  return (
    <section
      className="relative bg-background py-14 sm:py-18 lg:py-20"
      aria-labelledby="popular-jobs-heading"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-4 shadow-sm"
              style={{ maxHeight: "32px" }}
            >
              <TrendingUp size={11} className="text-accent shrink-0" aria-hidden="true" />
              {t.badge}
            </div>
            <h2
              id="popular-jobs-heading"
              className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight"
            >
              {t.title}{" "}
              <span className="bg-gradient-to-br from-accent to-accent/60 bg-clip-text text-transparent">
                {t.titleAccent}
              </span>
            </h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-[400px]">
              {t.description}
            </p>
          </div>
        </header>

        <ul
          role="list"
          className="flex flex-wrap gap-2.5 sm:gap-3"
        >
          {sorted.map((job, index) => {
            const isTop = index === 0;
            return (
              <li key={job.slug}>
                <Link
                  href={`/${locale}/jobs?q=${encodeURIComponent(job.label)}`}
                  className={`
                    group inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border
                    text-sm font-medium transition-all duration-200 active:scale-[0.97]
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                    ${isTop
                      ? "border-accent/40 bg-accent/[0.07] text-accent hover:bg-accent/[0.12] hover:border-accent/60 shadow-sm"
                      : "border-border bg-card text-foreground hover:border-accent/40 hover:text-accent hover:bg-accent/[0.04] shadow-sm"
                    }
                  `}
                  aria-label={`${job.label} — ${job.count} ${t.jobsLabel}`}
                >
                  <span>{job.label}</span>
                  <span
                    className={`
                      text-xs tabular-nums px-1.5 py-0.5 rounded-md font-semibold
                      ${isTop
                        ? "bg-accent/20 text-accent"
                        : "bg-muted text-muted-foreground group-hover:bg-accent/10 group-hover:text-accent transition-colors duration-200"
                      }
                    `}
                    aria-hidden="true"
                  >
                    {job.count}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

      </div>
    </section>
  );
}
