import Link from "next/link";
import { getLocale } from "next-intl/server";
import { UserRound, BriefcaseBusiness, ArrowRight } from "lucide-react";

const translations = {
  fr: {
    badge: "Passez à l'action",
    title: "Votre prochaine opportunité",
    titleAccent: "commence ici",
    description: "Que vous recherchiez un emploi ou un talent, nous sommes là pour vous accompagner.",
    alreadyAccount: "Déjà inscrit ?",
    signIn: "Se connecter",
    signInHref: "/login",
    cards: [
      {
        role: "candidate",
        badge: "Candidat",
        icon: UserRound,
        title: "Prêt à trouver votre prochain emploi ?",
        description: "Créez votre profil, recevez des alertes et postulez rapidement.",
        cta: "Créer mon profil",
        href: "/register/candidate",
      },
      {
        role: "recruiter",
        badge: "Recruteur",
        icon: BriefcaseBusiness,
        title: "Prêt à recruter les meilleurs talents ?",
        description: "Publiez vos offres et accédez à des candidats qualifiés.",
        cta: "Publier une offre",
        href: "/register/company",
      },
    ],
  },
  en: {
    badge: "Take the next step",
    title: "Your next opportunity",
    titleAccent: "starts here",
    description: "Whether you're looking for a job or hiring talent, we're here to help.",
    alreadyAccount: "Already have an account?",
    signIn: "Sign in",
    signInHref: "/login",
    cards: [
      {
        role: "candidate",
        badge: "Candidate",
        icon: UserRound,
        title: "Ready to find your next job?",
        description: "Create your profile, receive alerts and apply faster.",
        cta: "Create my profile",
        href: "/register/candidate",
      },
      {
        role: "recruiter",
        badge: "Recruiter",
        icon: BriefcaseBusiness,
        title: "Ready to hire top talent?",
        description: "Publish jobs and connect with qualified candidates.",
        cta: "Post a job",
        href: "/register/company",
      },
    ],
  },
} as const;

export async function CtaSection() {
  const locale = await getLocale();
  const t = translations[locale as keyof typeof translations] ?? translations.fr;

  return (
    <section
      className="relative bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="cta-heading"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute -top-48 left-1/2 -translate-x-1/2 h-[600px] w-[1000px] rounded-full bg-accent/[0.05] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        <header className="text-center mb-10 sm:mb-12">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm"
            style={{ maxHeight: "32px" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse shrink-0" aria-hidden="true" />
            {t.badge}
          </div>

          <h2
            id="cta-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight mb-3"
          >
            {t.title}{" "}
            <span className="bg-gradient-to-br from-accent to-accent/60 bg-clip-text text-transparent">
              {t.titleAccent}
            </span>
          </h2>

          <p className="text-sm sm:text-base text-muted-foreground max-w-[440px] mx-auto leading-relaxed">
            {t.description}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 mb-8">
          {t.cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.role}
                className="group flex flex-col gap-6 rounded-3xl border border-border bg-card p-7 sm:p-8 shadow-sm hover:shadow-lg hover:shadow-accent/[0.07] hover:-translate-y-0.5 hover:border-accent/30 transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-accent/10 text-accent group-hover:bg-accent/15 transition-colors duration-300">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-xs font-semibold">
                    {card.badge}
                  </span>
                </div>

                <div className="flex flex-col gap-2 flex-1">
                  <h3 className="text-lg sm:text-xl font-bold text-foreground leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <Link
                  href={`/${locale}${card.href}`}
                  className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-sm hover:bg-primary/90 hover:shadow-md active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {card.cta}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>

        <div className="text-center text-sm text-muted-foreground">
          {t.alreadyAccount}{" "}
          <Link
            href={`/${locale}${t.signInHref}`}
            className="font-semibold text-accent hover:underline underline-offset-4 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
          >
            {t.signIn}
          </Link>
        </div>

      </div>
    </section>
  );
}
