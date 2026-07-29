import Link from "next/link";
import { getLocale } from "next-intl/server";
import { UserPlus, FileText, MousePointerClick, BarChart2, Building2, Megaphone, Inbox, CheckCheck } from "lucide-react";

const translations = {
  fr: {
    badge: "Simple et rapide",
    title: "Comment ça",
    titleAccent: "fonctionne",
    description: "Une expérience fluide, pensée pour les candidats et les recruteurs.",
    tabs: { candidates: "Je cherche un emploi", recruiters: "Je recrute" },
    candidates: {
      cta: { label: "Créer mon profil", href: "/register/candidate" },
      steps: [
        { icon: UserPlus,         title: "Créer son profil",         description: "Inscrivez-vous et complétez votre profil en quelques minutes." },
        { icon: FileText,         title: "Téléverser son CV",        description: "Importez votre CV pour postuler plus rapidement aux offres." },
        { icon: MousePointerClick, title: "Postuler en un clic",     description: "Candidatez aux offres qui correspondent à votre profil." },
        { icon: BarChart2,        title: "Suivre ses candidatures",  description: "Suivez l'avancement de vos candidatures en temps réel." },
      ],
    },
    recruiters: {
      cta: { label: "Publier une offre", href: "/register/company" },
      steps: [
        { icon: Building2,  title: "Créer un compte entreprise", description: "Inscrivez votre entreprise et faites-la vérifier rapidement." },
        { icon: Megaphone,  title: "Publier une offre",          description: "Rédigez et publiez vos offres d'emploi en quelques minutes." },
        { icon: Inbox,      title: "Recevoir des candidatures",  description: "Accédez aux dossiers des candidats qualifiés en temps réel." },
        { icon: CheckCheck, title: "Recruter",                   description: "Sélectionnez le bon profil et finalisez votre recrutement." },
      ],
    },
  },
  en: {
    badge: "Simple and fast",
    title: "How it",
    titleAccent: "works",
    description: "A seamless experience designed for both candidates and recruiters.",
    tabs: { candidates: "I'm looking for a job", recruiters: "I'm hiring" },
    candidates: {
      cta: { label: "Create my profile", href: "/register/candidate" },
      steps: [
        { icon: UserPlus,          title: "Create your profile",     description: "Sign up and complete your profile in just a few minutes." },
        { icon: FileText,          title: "Upload your CV",          description: "Import your CV to apply to jobs faster." },
        { icon: MousePointerClick, title: "Apply in one click",      description: "Apply to jobs that match your profile instantly." },
        { icon: BarChart2,         title: "Track applications",      description: "Monitor the progress of your applications in real time." },
      ],
    },
    recruiters: {
      cta: { label: "Post a job", href: "/register/company" },
      steps: [
        { icon: Building2,  title: "Create a company account", description: "Register your company and get verified quickly." },
        { icon: Megaphone,  title: "Post a job",               description: "Write and publish your job listings in minutes." },
        { icon: Inbox,      title: "Receive applications",     description: "Access qualified candidate profiles in real time." },
        { icon: CheckCheck, title: "Hire",                     description: "Select the right profile and finalize your recruitment." },
      ],
    },
  },
} as const;

export async function HowItWorksSection() {
  const locale = await getLocale();
  const t = translations[locale as keyof typeof translations] ?? translations.fr;

  return (
    <section
      className="relative bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="how-it-works-heading"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-[400px] bg-gradient-to-t from-accent/[0.025] to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <header className="text-center mb-12 sm:mb-16">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm"
            style={{ maxHeight: "32px" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
            {t.badge}
          </div>

          <h2
            id="how-it-works-heading"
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {(["candidates", "recruiters"] as const).map((role) => {
            const panel = t[role];
            const tabLabel = t.tabs[role];
            return (
              <div
                key={role}
                className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm"
              >
                <div className="flex items-center justify-between mb-8">
                  <p className="text-sm font-semibold text-foreground">{tabLabel}</p>
                  <Link
                    href={`/${locale}${panel.cta.href}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-accent text-accent-foreground text-xs font-semibold hover:bg-accent/90 active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 whitespace-nowrap"
                  >
                    {panel.cta.label}
                  </Link>
                </div>

                <ol role="list" className="relative flex flex-col gap-0">
                  {panel.steps.map((step, index) => {
                    const Icon = step.icon;
                    const isLast = index === panel.steps.length - 1;
                    return (
                      <li key={step.title} className="relative flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-accent/10 text-accent shrink-0 z-10">
                            <Icon size={17} aria-hidden="true" />
                          </div>
                          {!isLast && (
                            <div className="w-px flex-1 bg-border my-2" aria-hidden="true" />
                          )}
                        </div>

                        <div className={`pb-${isLast ? "0" : "6"} pt-1 flex-1 min-w-0`}>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold text-accent/70 tabular-nums">
                              0{index + 1}
                            </span>
                            <p className="text-sm font-semibold text-foreground leading-tight">
                              {step.title}
                            </p>
                          </div>
                          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
