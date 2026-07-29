import Link from "next/link";
import { ArrowRight, Building2, Sparkles } from "lucide-react";
import { HeroImage } from "./hero-image";

const translations = {
  fr: {
    badge: "Recrutement intelligent",
    heading1: "Recrutez mieux,",
    headingAccent: "postulez plus vite",
    description:
      "Publiez des offres d'emploi, recevez des candidatures qualifiées et recrutez plus efficacement.",
    ctaCompany: "Publier une offre",
    ctaJobs: "Trouver un emploi",
    stats: [
      { value: "5 000+", label: "Offres" },
      { value: "1 200+", label: "Entreprises" },
      { value: "50 000+", label: "Candidats" },
    ],
    imageAlt:
      "Interface de recrutement — matching intelligent entre candidats et offres d'emploi",
  },
  en: {
    badge: "Smart recruiting",
    heading1: "Hire smarter,",
    headingAccent: "apply faster",
    description:
      "Post job listings, receive qualified applications and hire more efficiently.",
    ctaCompany: "Post a job",
    ctaJobs: "Find a job",
    stats: [
      { value: "5,000+", label: "Jobs" },
      { value: "1,200+", label: "Companies" },
      { value: "50,000+", label: "Candidates" },
    ],
    imageAlt:
      "Recruitment platform — smart matching between candidates and job offers",
  },
};

interface Props {
  locale: string;
}

export async function HeroSection({ locale }: Props) {
  const t = translations[locale as keyof typeof translations] ?? translations.fr;

  return (
    <section
      className="relative overflow-hidden bg-background"
      aria-labelledby="hero-heading"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-56 -right-56 h-[600px] w-[600px] rounded-full bg-accent/[0.07] blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-[500px] w-[500px] rounded-full bg-accent/[0.04] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-12 sm:pt-24 sm:pb-16 lg:pt-28 lg:pb-20">
        <div className="flex flex-col items-center lg:grid lg:grid-cols-[45fr_55fr] lg:items-center lg:gap-16 xl:gap-24">

          {/* ── LEFT: copy ── */}
          <div className="w-full max-w-md mx-auto lg:max-w-[540px] lg:mx-0 text-center lg:text-left">

            {/* Badge */}
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-6 shadow-sm animate-fade-in-up"
              style={{ maxHeight: "32px" }}
            >
              <Sparkles size={11} className="text-accent shrink-0" aria-hidden="true" />
              {t.badge}
            </div>

            {/* H1 */}
            <header>
              <h1
                id="hero-heading"
                className="text-4xl lg:text-6xl font-extrabold text-foreground leading-[1.08] tracking-tight mb-5 animate-fade-in-up"
                style={{ animationDelay: "60ms" }}
              >
                {t.heading1}{" "}
                <span className="bg-gradient-to-br from-accent to-accent/60 bg-clip-text text-transparent">
                  {t.headingAccent}
                </span>
              </h1>
            </header>

            {/* Description */}
            <p
              className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8 animate-fade-in-up"
              style={{ animationDelay: "120ms" }}
            >
              {t.description}
            </p>

            {/* CTAs */}
            <div
              className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start mb-10 animate-fade-in-up"
              style={{ animationDelay: "180ms" }}
            >
              <Link
                href={`/${locale}/register/company`}
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-sm hover:bg-primary/90 hover:shadow-md active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Building2 size={16} aria-hidden="true" />
                {t.ctaCompany}
              </Link>
              <Link
                href={`/${locale}/jobs`}
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-card text-foreground text-sm font-semibold hover:border-accent/50 hover:text-accent hover:bg-accent/[0.04] active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {t.ctaJobs}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>

            {/* Mini stats */}
            <div
              className="grid grid-cols-3 pt-7 border-t border-border animate-fade-in-up"
              style={{ animationDelay: "240ms" }}
            >
              {t.stats.map((stat, i) => (
                <div
                  key={stat.label}
                  className={`text-center lg:text-left px-3 first:pl-0 last:pr-0 ${i > 0 ? "border-l border-border" : ""}`}
                >
                  <div className="text-xl sm:text-2xl font-bold text-foreground tabular-nums tracking-tight">
                    {stat.value}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT: image ── */}
          <div
            className="flex-1 mt-14 lg:mt-0 flex justify-center lg:justify-end animate-fade-in-up"
            style={{ animationDelay: "200ms" }}
          >
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-8 rounded-[2rem] bg-accent/[0.06] blur-3xl"
              />
              <div className="relative animate-float">
                <HeroImage alt={t.imageAlt} />
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
