import { getLocale } from "next-intl/server";
import Link from "next/link";
import { Bell, ArrowRight, Lock } from "lucide-react";

const t = {
  fr: {
    badge: "Alertes emploi",
    title: "Ne manquez plus aucune offre",
    subtitle: "Recevez par email les nouvelles offres d'emploi correspondant à votre profil.",
    lockedTitle: "Connectez-vous pour gérer vos alertes",
    lockedText: "Créez un compte candidat pour configurer vos alertes emploi personnalisées et recevoir les meilleures opportunités en avant-première.",
    ctaPrimary: "Créer mon profil",
    ctaSecondary: "Se connecter",
    features: [
      { icon: Bell, title: "Alertes personnalisées", desc: "Filtrez par secteur, localisation, type de contrat et niveau d'expérience." },
    ],
  },
  en: {
    badge: "Job Alerts",
    title: "Never miss a job opportunity",
    subtitle: "Receive new job listings matching your profile directly in your inbox.",
    lockedTitle: "Sign in to manage your alerts",
    lockedText: "Create a candidate account to set up personalized job alerts and receive the best opportunities first.",
    ctaPrimary: "Create my profile",
    ctaSecondary: "Sign in",
    features: [
      { icon: Bell, title: "Personalized alerts", desc: "Filter by industry, location, contract type and experience level." },
    ],
  },
};

export default async function JobAlertsPage() {
  const locale = await getLocale();
  const c = t[locale as keyof typeof t] ?? t.fr;

  return (
    <main className="bg-background min-h-screen">
      <section className="pt-16 sm:pt-24 pb-12 text-center px-4 sm:px-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" aria-hidden="true" />
          {c.badge}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-3">{c.title}</h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto">{c.subtitle}</p>
      </section>

      <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative flex flex-col items-center text-center gap-5 p-8 sm:p-10 rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 text-accent">
            <Lock size={22} aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-foreground">{c.lockedTitle}</h2>
          <p className="text-sm text-muted-foreground">{c.lockedText}</p>
          <div className="flex flex-col w-full gap-3">
            <Link href={`/${locale}/register/candidate`} className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {c.ctaPrimary} <ArrowRight size={15} />
            </Link>
            <Link href={`/${locale}/login`} className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl border border-border bg-background text-foreground text-sm font-semibold hover:border-accent/50 hover:text-accent active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {c.ctaSecondary}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
