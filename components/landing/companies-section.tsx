import Link from "next/link";
import { getLocale } from "next-intl/server";
import { ArrowRight, Zap } from "lucide-react";

const translations = {
  fr: {
    badge: "Employeurs actifs",
    title: "Des entreprises qui recrutent",
    titleAccent: "dès maintenant",
    description: "Découvrez les employeurs qui publient activement des offres d'emploi.",
    openPositions: (n: number) => `${n} offre${n > 1 ? "s" : ""} ouverte${n > 1 ? "s" : ""}`,
    activeHiringLabel: "Recrute activement",
    cta: "Voir toutes les entreprises",
  },
  en: {
    badge: "Active employers",
    title: "Companies hiring",
    titleAccent: "right now",
    description: "Discover employers actively publishing job opportunities.",
    openPositions: (n: number) => `${n} open position${n > 1 ? "s" : ""}`,
    activeHiringLabel: "Actively hiring",
    cta: "Browse all companies",
  },
} as const;

const companies = [
  { slug: "orange",        name: "Orange",          initials: "OR", sector: { fr: "Télécommunications", en: "Telecommunications" }, openPositions: 24, color: "#FF6600" },
  { slug: "mtn",           name: "MTN",              initials: "MT", sector: { fr: "Télécommunications", en: "Telecommunications" }, openPositions: 18, color: "#FFCC00" },
  { slug: "ecobank",       name: "Ecobank",          initials: "EC", sector: { fr: "Banque",              en: "Banking"             }, openPositions: 12, color: "#003087" },
  { slug: "societe-gen",   name: "Société Générale", initials: "SG", sector: { fr: "Banque",              en: "Banking"             }, openPositions: 9,  color: "#E3000B" },
  { slug: "total",         name: "TotalEnergies",    initials: "TE", sector: { fr: "Énergie",             en: "Energy"              }, openPositions: 15, color: "#DA291C" },
  { slug: "deloitte",      name: "Deloitte",         initials: "DL", sector: { fr: "Conseil",             en: "Consulting"          }, openPositions: 8,  color: "#86BC25" },
  { slug: "auchan",        name: "Auchan",            initials: "AU", sector: { fr: "Commerce",            en: "Retail"              }, openPositions: 21, color: "#E2001A" },
  { slug: "nestlé",        name: "Nestlé",            initials: "NE", sector: { fr: "Industrie",           en: "Industry"            }, openPositions: 6,  color: "#009CDE" },
] as const;

export async function CompaniesSection() {
  const locale = await getLocale();
  const t = translations[locale as keyof typeof translations] ?? translations.fr;

  return (
    <section
      className="relative bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="companies-heading"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[400px] w-[800px] rounded-full bg-accent/[0.04] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <header className="text-center mb-10 sm:mb-12">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm"
            style={{ maxHeight: "32px" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse shrink-0" aria-hidden="true" />
            {t.badge}
          </div>

          <h2
            id="companies-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight mb-3"
          >
            {t.title}{" "}
            <span className="bg-gradient-to-br from-accent to-accent/60 bg-clip-text text-transparent">
              {t.titleAccent}
            </span>
          </h2>

          <p className="text-sm sm:text-base text-muted-foreground max-w-[380px] mx-auto leading-relaxed">
            {t.description}
          </p>
        </header>

        <ul role="list" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {companies.map((company) => {
            const sector = company.sector[locale as keyof typeof company.sector] ?? company.sector.fr;
            const isActiveHiring = company.openPositions >= 10;

            return (
              <li key={company.slug}>
                <Link
                  href={`/${locale}/companies/${company.slug}`}
                  className="group relative flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm hover:shadow-lg hover:shadow-accent/[0.08] hover:-translate-y-0.5 hover:border-accent/40 active:scale-[0.98] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 overflow-hidden h-full"
                  aria-label={`${company.name} — ${t.openPositions(company.openPositions)}`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-accent/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />

                  <div className="relative flex items-start justify-between gap-2">
                    <div
                      className="flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-xl border border-border bg-background shrink-0 text-sm font-bold overflow-hidden"
                      style={{ color: company.color }}
                    >
                      {company.initials}
                    </div>

                    {isActiveHiring && (
                      <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/10 border border-accent/20 shrink-0">
                        <Zap size={10} className="text-accent" aria-hidden="true" />
                        <span className="text-[10px] font-semibold text-accent leading-none whitespace-nowrap">
                          {t.activeHiringLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="relative flex flex-col gap-2 flex-1">
                    <p className="text-sm font-semibold text-foreground leading-tight line-clamp-1">
                      {company.name}
                    </p>

                    <span className="self-start px-2 py-0.5 rounded-md bg-muted text-muted-foreground text-[11px] font-medium leading-snug">
                      {sector}
                    </span>

                    <p className="text-xs text-muted-foreground mt-auto pt-1">
                      {t.openPositions(company.openPositions)}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 sm:mt-12 flex justify-center">
          <Link
            href={`/${locale}/companies`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card text-sm font-semibold text-foreground hover:border-accent/50 hover:text-accent hover:bg-accent/[0.04] active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {t.cta}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

      </div>
    </section>
  );
}
