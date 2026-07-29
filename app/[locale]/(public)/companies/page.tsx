import { getLocale } from "next-intl/server";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";

const t = {
  fr: {
    title: "Entreprises qui recrutent",
    subtitle: "Découvrez les employeurs actifs sur la plateforme.",
    searchPlaceholder: "Rechercher une entreprise...",
    viewProfile: "Voir le profil",
    openPositions: (n: number) => `${n} offre${n > 1 ? "s" : ""}`,
  },
  en: {
    title: "Companies hiring",
    subtitle: "Discover employers actively posting on the platform.",
    searchPlaceholder: "Search a company...",
    viewProfile: "View profile",
    openPositions: (n: number) => `${n} job${n > 1 ? "s" : ""}`,
  },
};

const companies = [
  { slug: "orange", name: "Orange", sector: { fr: "Télécommunications", en: "Telecommunications" }, jobs: 24, initials: "OR", color: "#FF6600" },
  { slug: "mtn", name: "MTN", sector: { fr: "Télécommunications", en: "Telecommunications" }, jobs: 18, initials: "MT", color: "#FFCC00" },
  { slug: "ecobank", name: "Ecobank", sector: { fr: "Banque", en: "Banking" }, jobs: 12, initials: "EC", color: "#003087" },
  { slug: "societe-gen", name: "Société Générale", sector: { fr: "Banque", en: "Banking" }, jobs: 9, initials: "SG", color: "#E3000B" },
  { slug: "total", name: "TotalEnergies", sector: { fr: "Énergie", en: "Energy" }, jobs: 15, initials: "TE", color: "#DA291C" },
  { slug: "deloitte", name: "Deloitte", sector: { fr: "Conseil", en: "Consulting" }, jobs: 8, initials: "DL", color: "#86BC25" },
  { slug: "auchan", name: "Auchan", sector: { fr: "Commerce", en: "Retail" }, jobs: 21, initials: "AU", color: "#E2001A" },
  { slug: "nestle", name: "Nestlé", sector: { fr: "Industrie", en: "Industry" }, jobs: 6, initials: "NE", color: "#009CDE" },
];

export default async function CompaniesPage() {
  const locale = await getLocale();
  const c = t[locale as keyof typeof t] ?? t.fr;

  return (
    <main className="bg-background min-h-screen">
      <section className="pt-16 sm:pt-24 pb-10 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-3">{c.title}</h1>
        <p className="text-sm sm:text-base text-muted-foreground mb-8">{c.subtitle}</p>
        <div className="max-w-md mx-auto flex items-center gap-2 px-4 py-3 rounded-xl border border-border bg-card shadow-sm">
          <Search size={16} className="text-muted-foreground shrink-0" />
          <input type="text" placeholder={c.searchPlaceholder} className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <ul role="list" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {companies.map((co) => {
            const sector = co.sector[locale as keyof typeof co.sector] ?? co.sector.fr;
            return (
              <li key={co.slug}>
                <Link href={`/${locale}/companies/${co.slug}`} className="group flex flex-col gap-4 p-5 rounded-2xl border border-border bg-card hover:border-accent/40 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl border border-border bg-background text-sm font-bold" style={{ color: co.color }}>
                    {co.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground leading-tight">{co.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{sector}</p>
                  </div>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs text-muted-foreground">{c.openPositions(co.jobs)}</span>
                    <ArrowRight size={14} className="text-muted-foreground group-hover:text-accent transition-colors" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
