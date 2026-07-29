import Link from "next/link";
import { getLocale } from "next-intl/server";
import { Bell, Eye, ClipboardCheck, Zap, Rocket, Database, Sparkles, FolderKanban, ArrowRight } from "lucide-react";

const translations = {
  fr: {
    badge: "Pourquoi nous choisir",
    title: "Tout ce dont vous avez besoin",
    titleAccent: "pour réussir",
    description: "Des outils pensés pour les candidats et les recruteurs.",
    ctaCandidates: "Créer mon profil",
    ctaRecruiters: "Publier une offre",
    panels: {
      candidates: {
        label: "Pour les candidats",
        description: "Accédez rapidement aux meilleures opportunités.",
        features: [
          { icon: Bell,            title: "Alertes emploi",        description: "Recevez automatiquement les nouvelles offres correspondant à votre profil." },
          { icon: Eye,             title: "Profil visible",         description: "Augmentez votre visibilité auprès des recruteurs." },
          { icon: ClipboardCheck,  title: "Suivi des candidatures", description: "Suivez l'avancement de toutes vos candidatures." },
          { icon: Zap,             title: "Candidature rapide",     description: "Postulez en quelques clics depuis n'importe quel appareil." },
        ],
      },
      recruiters: {
        label: "Pour les recruteurs",
        description: "Recrutez plus rapidement et plus efficacement.",
        features: [
          { icon: Rocket,       title: "Publication rapide",       description: "Diffusez vos offres en quelques minutes." },
          { icon: Database,     title: "CVthèque",                  description: "Accédez à une base de candidats qualifiés." },
          { icon: Sparkles,     title: "Matching intelligent",      description: "Identifiez les profils les plus pertinents rapidement." },
          { icon: FolderKanban, title: "Gestion des candidatures",  description: "Centralisez et gérez tous vos recrutements." },
        ],
      },
    },
  },
  en: {
    badge: "Why choose us",
    title: "Everything you need",
    titleAccent: "to succeed",
    description: "Tools built for candidates and recruiters.",
    ctaCandidates: "Create profile",
    ctaRecruiters: "Publish a job",
    panels: {
      candidates: {
        label: "For candidates",
        description: "Access the best opportunities faster.",
        features: [
          { icon: Bell,           title: "Job alerts",           description: "Receive new opportunities matching your profile." },
          { icon: Eye,            title: "Visible profile",       description: "Get discovered by recruiters." },
          { icon: ClipboardCheck, title: "Application tracking",  description: "Track every application in one place." },
          { icon: Zap,            title: "Quick apply",           description: "Apply in just a few clicks." },
        ],
      },
      recruiters: {
        label: "For recruiters",
        description: "Hire faster and smarter.",
        features: [
          { icon: Rocket,       title: "Fast publishing",        description: "Publish job offers in minutes." },
          { icon: Database,     title: "Talent database",        description: "Access qualified candidate profiles." },
          { icon: Sparkles,     title: "Smart matching",         description: "Find the best candidates faster." },
          { icon: FolderKanban, title: "Application management", description: "Manage all applications from one place." },
        ],
      },
    },
  },
} as const;

export async function WhyChooseUsSection() {
  const locale = await getLocale();
  const t = translations[locale as keyof typeof translations] ?? translations.fr;

  return (
    <section
      className="relative bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="why-choose-us-heading"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[900px] rounded-full bg-accent/[0.04] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <header className="text-center mb-12 sm:mb-14">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm"
            style={{ maxHeight: "32px" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
            {t.badge}
          </div>

          <h2
            id="why-choose-us-heading"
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 mb-10 sm:mb-12">
          {(["candidates", "recruiters"] as const).map((role) => {
            const panel = t.panels[role];
            return (
              <div
                key={role}
                className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm"
              >
                <div className="mb-6">
                  <p className="text-base font-bold text-foreground mb-1">{panel.label}</p>
                  <p className="text-sm text-muted-foreground">{panel.description}</p>
                </div>

                <ul role="list" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {panel.features.map((feature) => {
                    const Icon = feature.icon;
                    return (
                      <li
                        key={feature.title}
                        className="flex gap-3 p-3.5 rounded-xl border border-border bg-background hover:border-accent/30 hover:shadow-sm hover:bg-accent/[0.02] transition-all duration-200"
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent/10 text-accent shrink-0 mt-0.5">
                          <Icon size={15} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground leading-tight mb-1">
                            {feature.title}
                          </p>
                          <p className="text-xs text-muted-foreground leading-snug">
                            {feature.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href={`/${locale}/register/candidate`}
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-sm hover:bg-primary/90 hover:shadow-md active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {t.ctaCandidates}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link
            href={`/${locale}/register/company`}
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-card text-foreground text-sm font-semibold hover:border-accent/50 hover:text-accent hover:bg-accent/[0.04] active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {t.ctaRecruiters}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

      </div>
    </section>
  );
}
