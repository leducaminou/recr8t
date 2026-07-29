import { getLocale } from "next-intl/server";
import { Briefcase, Building2, Users, CheckCircle2 } from "lucide-react";

const translations = {
  fr: {
    badge: "Plateforme de confiance",
    title: "Des résultats qui",
    titleAccent: "inspirent confiance",
    description: "Des milliers de candidats et d'entreprises utilisent déjà la plateforme.",
    trustItems: [
      "Entreprises vérifiées",
      "KYC candidats",
      "Données sécurisées",
      "Support dédié",
    ],
    stats: [
      { icon: Briefcase, value: "12 500+", label: "Offres d'emploi publiées" },
      { icon: Building2, value: "3 200+", label: "Entreprises" },
      { icon: Users, value: "95 000+", label: "Candidats" },
      { icon: CheckCircle2, value: "15 000+", label: "Recrutements réalisés" },
    ],
  },
  en: {
    badge: "Trusted platform",
    title: "Results that",
    titleAccent: "build trust",
    description: "Thousands of candidates and companies already trust the platform.",
    trustItems: [
      "Verified companies",
      "Candidate KYC",
      "Secure data",
      "Dedicated support",
    ],
    stats: [
      { icon: Briefcase, value: "12,500+", label: "Published Jobs" },
      { icon: Building2, value: "3,200+", label: "Companies" },
      { icon: Users, value: "95,000+", label: "Candidates" },
      { icon: CheckCircle2, value: "15,000+", label: "Successful Hires" },
    ],
  },
} as const;

export async function StatsSection() {
  const locale = await getLocale();
  const t = translations[locale as keyof typeof translations] ?? translations.fr;

  return (
    <section
      className="relative overflow-hidden bg-background"
      aria-labelledby="stats-heading"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-accent/[0.025] to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">

        <header className="text-center mb-12 sm:mb-14">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm"
            style={{ maxHeight: "32px" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse shrink-0" aria-hidden="true" />
            {t.badge}
          </div>

          <h2
            id="stats-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight mb-3"
          >
            {t.title}{" "}
            <span className="bg-gradient-to-br from-accent to-accent/60 bg-clip-text text-transparent">
              {t.titleAccent}
            </span>
          </h2>

          <p className="text-sm sm:text-base text-muted-foreground max-w-[360px] mx-auto leading-relaxed">
            {t.description}
          </p>
        </header>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
          {t.stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="group relative flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm hover:shadow-lg hover:shadow-accent/5 hover:-translate-y-0.5 hover:border-accent/30 transition-all duration-300 overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-accent/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"
                />

                <div className="relative flex items-center justify-between">
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent group-hover:bg-accent/15 transition-colors duration-300">
                    <Icon size={19} aria-hidden="true" />
                  </div>
                </div>

                <div className="relative">
                  <dd className="text-2xl sm:text-3xl font-extrabold text-foreground tabular-nums tracking-tight mb-1">
                    {stat.value}
                  </dd>
                  <dt className="text-xs sm:text-sm text-muted-foreground leading-snug">
                    {stat.label}
                  </dt>
                </div>
              </div>
            );
          })}
        </dl>

        <div className="mt-10 sm:mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {t.trustItems.map((item) => (
            <div key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="h-1 w-1 rounded-full bg-accent shrink-0" aria-hidden="true" />
              {item}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
