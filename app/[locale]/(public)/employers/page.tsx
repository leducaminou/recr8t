import { getLocale } from "next-intl/server";
import Link from "next/link";
import { Zap, Users, BarChart2, ShieldCheck, ArrowRight } from "lucide-react";

const t = {
  fr: {
    badge: "Solutions Entreprises",
    title: "Recrutez plus efficacement",
    titleAccent: "avec Recr8t",
    subtitle: "Des outils pensés pour les équipes RH et les recruteurs professionnels.",
    features: [
      { icon: Zap, title: "Publication rapide", desc: "Publiez vos offres d'emploi en quelques minutes et touchez des milliers de candidats qualifiés." },
      { icon: Users, title: "CVthèque", desc: "Accédez à notre base de candidats vérifiés et filtrez selon vos critères de recrutement." },
      { icon: BarChart2, title: "Analytics", desc: "Mesurez la performance de vos offres : vues, candidatures, taux de conversion." },
      { icon: ShieldCheck, title: "Entreprise vérifiée", desc: "Votre badge de vérification renforce la confiance et attire les meilleurs profils." },
    ],
    ctaTitle: "Prêt à recruter les meilleurs talents ?",
    ctaText: "Créez votre compte entreprise et publiez votre première offre gratuitement.",
    ctaPrimary: "Créer mon compte entreprise",
    ctaSecondary: "Voir les tarifs",
  },
  en: {
    badge: "Employer Solutions",
    title: "Hire more efficiently",
    titleAccent: "with Recr8t",
    subtitle: "Tools built for HR teams and professional recruiters.",
    features: [
      { icon: Zap, title: "Fast publishing", desc: "Post your job listings in minutes and reach thousands of qualified candidates." },
      { icon: Users, title: "Talent database", desc: "Access our verified candidate pool and filter by your recruitment criteria." },
      { icon: BarChart2, title: "Analytics", desc: "Measure your job listing performance: views, applications, conversion rates." },
      { icon: ShieldCheck, title: "Verified company", desc: "Your verification badge builds trust and attracts the best candidates." },
    ],
    ctaTitle: "Ready to hire top talent?",
    ctaText: "Create your company account and post your first job for free.",
    ctaPrimary: "Create company account",
    ctaSecondary: "View pricing",
  },
};

export default async function EmployersPage() {
  const locale = await getLocale();
  const c = t[locale as keyof typeof t] ?? t.fr;

  return (
    <main className="bg-background min-h-screen">
      <section className="pt-16 sm:pt-24 pb-14 text-center px-4 sm:px-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {c.badge}
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-foreground tracking-tight mb-3">
          {c.title}{" "}
          <span className="bg-gradient-to-br from-accent to-accent/60 bg-clip-text text-transparent">{c.titleAccent}</span>
        </h1>
        <p className="text-sm sm:text-lg text-muted-foreground max-w-xl mx-auto">{c.subtitle}</p>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-14">
          {c.features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="flex gap-4 p-5 rounded-2xl border border-border bg-card">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent shrink-0">
                  <Icon size={18} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">{f.title}</p>
                  <p className="text-xs text-muted-foreground leading-snug">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-10 text-center">
          <h2 className="text-xl font-bold text-foreground mb-2">{c.ctaTitle}</h2>
          <p className="text-sm text-muted-foreground mb-6">{c.ctaText}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href={`/${locale}/register/company`} className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {c.ctaPrimary} <ArrowRight size={15} />
            </Link>
            <Link href={`/${locale}/pricing`} className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-border bg-background text-foreground text-sm font-semibold hover:border-accent/50 hover:text-accent active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {c.ctaSecondary} <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
