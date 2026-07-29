import { getLocale } from "next-intl/server";
import Link from "next/link";
import { Target, Users, Globe, ShieldCheck, ArrowRight } from "lucide-react";

const t = {
  fr: {
    badge: "Notre histoire",
    title: "À propos de Recr8t",
    subtitle: "Nous construisons la plateforme de recrutement de référence pour connecter les talents et les entreprises d'Afrique francophone.",
    missionTitle: "Notre mission",
    missionText: "Simplifier le recrutement et l'accès à l'emploi pour des millions de personnes. Recr8t est né d'un constat simple : les candidats qualifiés existent, les entreprises recrutent, mais la connexion entre les deux reste trop complexe, trop lente, trop opaque.",
    valuesTitle: "Nos valeurs",
    values: [
      { icon: Target, title: "Excellence", desc: "Nous visons les plus hauts standards pour chaque fonctionnalité." },
      { icon: Users, title: "Communauté", desc: "Candidats et recruteurs forment un écosystème que nous servons ensemble." },
      { icon: Globe, title: "Accessibilité", desc: "Une plateforme pensée pour tous, sur tous les appareils." },
      { icon: ShieldCheck, title: "Confiance", desc: "Vérification des entreprises, KYC candidats, données sécurisées." },
    ],
    ctaTitle: "Rejoignez l'aventure",
    ctaText: "Créez votre compte et commencez dès aujourd'hui.",
    ctaCandidate: "Je cherche un emploi",
    ctaRecruiter: "Je recrute",
  },
  en: {
    badge: "Our story",
    title: "About Recr8t",
    subtitle: "We're building the leading recruitment platform connecting talent and companies across French-speaking Africa.",
    missionTitle: "Our mission",
    missionText: "Simplify recruitment and job access for millions of people. Recr8t was born from a simple observation: qualified candidates exist, companies are hiring, but the connection between the two remains too complex, too slow, too opaque.",
    valuesTitle: "Our values",
    values: [
      { icon: Target, title: "Excellence", desc: "We aim for the highest standards in every feature we build." },
      { icon: Users, title: "Community", desc: "Candidates and recruiters form an ecosystem we serve together." },
      { icon: Globe, title: "Accessibility", desc: "A platform designed for everyone, on every device." },
      { icon: ShieldCheck, title: "Trust", desc: "Company verification, candidate KYC, secured data." },
    ],
    ctaTitle: "Join the adventure",
    ctaText: "Create your account and get started today.",
    ctaCandidate: "Find a job",
    ctaRecruiter: "Post a job",
  },
};

export default async function AboutPage() {
  const locale = await getLocale();
  const c = t[locale as keyof typeof t] ?? t.fr;

  return (
    <main className="bg-background min-h-screen">
      <section className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-6 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {c.badge}
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-foreground tracking-tight mb-6">{c.title}</h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">{c.subtitle}</p>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 mb-12">
          <h2 className="text-xl font-bold text-foreground mb-4">{c.missionTitle}</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{c.missionText}</p>
        </div>

        <h2 className="text-xl font-bold text-foreground mb-6">{c.valuesTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-14">
          {c.values.map((v) => {
            const Icon = v.icon;
            return (
              <div key={v.title} className="flex gap-4 p-5 rounded-2xl border border-border bg-card">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent shrink-0">
                  <Icon size={18} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">{v.title}</p>
                  <p className="text-xs text-muted-foreground leading-snug">{v.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 text-center">
          <h2 className="text-lg font-bold text-foreground mb-2">{c.ctaTitle}</h2>
          <p className="text-sm text-muted-foreground mb-6">{c.ctaText}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href={`/${locale}/register/candidate`} className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {c.ctaCandidate} <ArrowRight size={15} />
            </Link>
            <Link href={`/${locale}/register/company`} className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-border bg-background text-foreground text-sm font-semibold hover:border-accent/50 hover:text-accent active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {c.ctaRecruiter} <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
