import Link from "next/link";
import { getLocale } from "next-intl/server";
import { MapPin, Clock, ArrowRight, Banknote, Building2, BadgeCheck } from "lucide-react";
import Image from "next/image";
import { prisma } from "@/lib/prisma";

const t = {
  fr: {
    badge: "Offres récentes",
    title: "Offres d'emploi",
    titleAccent: "à la une",
    description: "Découvrez les opportunités les plus récentes publiées par les entreprises.",
    viewJob: "Voir l'offre",
    cta: "Voir toutes les offres",
    today: "Aujourd'hui",
    yesterday: "Hier",
    daysAgo: (n: number) => `Il y a ${n}j`,
    noJobs: "Aucune offre pour le moment. Revenez bientôt !",
    at: "chez",
  },
  en: {
    badge: "Latest jobs",
    title: "Featured",
    titleAccent: "Jobs",
    description: "Explore the latest opportunities published by employers.",
    viewJob: "View Job",
    cta: "Browse All Jobs",
    today: "Today",
    yesterday: "Yesterday",
    daysAgo: (n: number) => `${n}d ago`,
    noJobs: "No jobs yet. Check back soon!",
    at: "at",
  },
} as const;

type Translations = (typeof t)[keyof typeof t];

function formatDate(publishedAt: Date | null, translations: Translations): string {
  if (!publishedAt) return "";
  const diff = Math.floor((Date.now() - publishedAt.getTime()) / 86400000);
  if (diff === 0) return translations.today;
  if (diff === 1) return translations.yesterday;
  return translations.daysAgo(diff);
}

function formatSalary(min: number | null, max: number | null, currency: string | null): string | null {
  if (!min && !max) return null;
  const fmt = (n: number) => n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`;
  if (min && max) return `${fmt(min)}–${fmt(max)} ${currency ?? "XAF"}`;
  if (min) return `${fmt(min)}+ ${currency ?? "XAF"}`;
  return `≤${fmt(max!)} ${currency ?? "XAF"}`;
}

export async function FeaturedJobsSection() {
  const locale = await getLocale();
  const tr = t[locale as keyof typeof t] ?? t.fr;

  const jobs = await prisma.job.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    orderBy: { publishedAt: "desc" },
    take: 6,
    include: {
      company: { select: { name: true, logo: true, slug: true, status: true } },
      contractType: { select: { name: true } },
      experienceLevel: { select: { name: true } },
      country: { select: { name: true } },
      city: { select: { name: true } },
    },
  });

  return (
    <section
      className="relative bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="featured-jobs-heading"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse shrink-0" aria-hidden="true" />
            {tr.badge}
          </div>
          <h2
            id="featured-jobs-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight mb-3"
          >
            {tr.title}{" "}
            <span className="bg-gradient-to-br from-accent to-accent/60 bg-clip-text text-transparent">
              {tr.titleAccent}
            </span>
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-[400px] mx-auto leading-relaxed">
            {tr.description}
          </p>
        </header>

        {jobs.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-10">{tr.noJobs}</p>
        ) : (
          <ul role="list" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {jobs.map((job) => {
              const salary = formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency);
              const location = job.city ? `${job.city.name}, ${job.country.name}` : job.country.name;
              const date = formatDate(job.publishedAt, tr);

              return (
                <li key={job.id}>
                  <Link
                    href={`/${locale}/jobs/${job.slug}`}
                    className="group relative flex flex-col h-full rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm hover:shadow-lg hover:shadow-accent/[0.07] hover:-translate-y-0.5 hover:border-accent/30 active:scale-[0.99] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 overflow-hidden"
                    aria-label={`${job.title} ${tr.at} ${job.company.name}`}
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-br from-accent/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />

                    <div className="relative flex flex-col gap-3 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <div className="w-9 h-9 rounded-lg border border-border bg-muted flex items-center justify-center overflow-hidden shrink-0">
                            {job.company.logo ? (
                              <Image src={job.company.logo} alt={job.company.name} width={36} height={36} className="object-contain" />
                            ) : (
                              <Building2 size={15} className="text-muted-foreground" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <p className="text-xs font-medium text-muted-foreground truncate">{job.company.name}</p>
                              {job.company.status === "VERIFIED" && <BadgeCheck size={11} className="text-emerald-500 shrink-0" />}
                            </div>
                            <h3 className="text-sm font-bold text-foreground leading-tight line-clamp-1">{job.title}</h3>
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] text-muted-foreground whitespace-nowrap mt-0.5">{date}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin size={12} className="shrink-0" aria-hidden="true" />
                        <span className="truncate">{location}</span>
                        {job.isRemote && <span className="text-accent font-medium shrink-0">· Remote</span>}
                      </div>

                      {salary && (
                        <div className="flex items-center gap-1.5 text-xs text-foreground font-medium">
                          <Banknote size={12} className="shrink-0 text-accent" aria-hidden="true" />
                          <span>{salary}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 flex-wrap mt-auto pt-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-accent/10 text-accent text-[11px] font-semibold">
                          {job.contractType.name}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted text-muted-foreground text-[11px] font-medium">
                          <Clock size={10} className="mr-1 shrink-0" aria-hidden="true" />
                          {job.experienceLevel.name}
                        </span>
                      </div>
                    </div>

                    <div className="relative mt-4 pt-4 border-t border-border">
                      <span className="inline-flex items-center gap-1.5 w-full sm:w-auto justify-center sm:justify-start px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold group-hover:bg-primary/90 transition-colors duration-200">
                        {tr.viewJob}
                        <ArrowRight size={13} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-10 sm:mt-12 flex justify-center">
          <Link
            href={`/${locale}/jobs`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card text-sm font-semibold text-foreground hover:border-accent/50 hover:text-accent hover:bg-accent/[0.04] active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {tr.cta}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
