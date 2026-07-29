import { getLocale } from "next-intl/server";
import Link from "next/link";
import { Search, ArrowRight, Lock } from "lucide-react";

const t = {
  fr: {
    badge: "CVthèque",
    title: "Accédez aux meilleurs profils",
    subtitle: "Recherchez parmi des milliers de candidats qualifiés vérifiés.",
    lockedTitle: "Accès réservé aux recruteurs vérifiés",
    lockedText: "Créez un compte entreprise vérifié pour accéder à la CVthèque complète et contacter directement les candidats.",
    cta: "Créer un compte recruteur",
    ctaSecondary: "En savoir plus",
    filters: [
      { label: "Secteur", placeholder: "Ex : Informatique" },
      { label: "Localisation", placeholder: "Ex : Douala, Remote" },
      { label: "Expérience", placeholder: "Ex : 2–5 ans" },
    ],
  },
  en: {
    badge: "Talent Database",
    title: "Access top candidate profiles",
    subtitle: "Search thousands of verified qualified candidates.",
    lockedTitle: "Access reserved for verified recruiters",
    lockedText: "Create a verified company account to access the full talent database and contact candidates directly.",
    cta: "Create a recruiter account",
    ctaSecondary: "Learn more",
    filters: [
      { label: "Industry", placeholder: "E.g. Technology" },
      { label: "Location", placeholder: "E.g. Douala, Remote" },
      { label: "Experience", placeholder: "E.g. 2–5 years" },
    ],
  },
};

export default async function TalentDatabasePage() {
  const locale = await getLocale();
  const c = t[locale as keyof typeof t] ?? t.fr;

  return (
    <main className="bg-background min-h-screen">
      <section className="pt-16 sm:pt-24 pb-12 text-center px-4 sm:px-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {c.badge}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-3">{c.title}</h1>
        <p className="text-sm sm:text-base text-muted-foreground">{c.subtitle}</p>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            {c.filters.map((f) => (
              <div key={f.label} className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">{f.label}</label>
                <input type="text" placeholder={f.placeholder} className="px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition" />
              </div>
            ))}
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-accent-foreground text-sm font-semibold hover:bg-accent/90 transition-all" disabled>
            <Search size={15} /> Rechercher
          </button>
        </div>

        <div className="relative flex flex-col items-center text-center gap-5 p-8 sm:p-12 rounded-2xl border border-border bg-card overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 bg-background/60 backdrop-blur-sm" />
          <div className="relative z-10 flex flex-col items-center gap-4">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-muted">
              <Lock size={22} className="text-muted-foreground" />
            </div>
            <h2 className="text-lg font-bold text-foreground">{c.lockedTitle}</h2>
            <p className="text-sm text-muted-foreground max-w-sm">{c.lockedText}</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href={`/${locale}/register/company`} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                {c.cta} <ArrowRight size={14} />
              </Link>
              <Link href={`/${locale}/employers`} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm font-semibold hover:border-accent/50 hover:text-accent active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                {c.ctaSecondary}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
