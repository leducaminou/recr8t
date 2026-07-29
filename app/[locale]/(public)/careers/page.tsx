import { getLocale } from "next-intl/server";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";

const t = {
  fr: {
    badge: "Carrières",
    title: "Rejoignez l'équipe Recr8t",
    subtitle: "Nous construisons la plateforme de recrutement de référence pour l'Afrique francophone. Rejoignez-nous.",
    openRoles: "Postes ouverts",
    location: "Localisation",
    apply: "Postuler",
    noRolesTitle: "Pas de poste ouvert pour le moment",
    noRolesText: "Envoyez-nous une candidature spontanée à jobs@recr8t.com",
    roles: [
      { title: "Développeur Full Stack Senior", team: "Engineering", location: "Remote / Douala", type: "CDI" },
      { title: "Product Designer", team: "Design", location: "Remote", type: "CDI" },
      { title: "Customer Success Manager", team: "Success", location: "Abidjan / Remote", type: "CDI" },
    ],
    values: ["Travail à distance", "Équipe internationale", "Impact réel", "Croissance rapide"],
    valuesTitle: "Pourquoi nous rejoindre ?",
  },
  en: {
    badge: "Careers",
    title: "Join the Recr8t team",
    subtitle: "We're building the leading recruitment platform for French-speaking Africa. Come build with us.",
    openRoles: "Open positions",
    location: "Location",
    apply: "Apply",
    noRolesTitle: "No open positions right now",
    noRolesText: "Send us an open application at jobs@recr8t.com",
    roles: [
      { title: "Senior Full Stack Developer", team: "Engineering", location: "Remote / Douala", type: "Full-time" },
      { title: "Product Designer", team: "Design", location: "Remote", type: "Full-time" },
      { title: "Customer Success Manager", team: "Success", location: "Abidjan / Remote", type: "Full-time" },
    ],
    values: ["Remote-first", "International team", "Real impact", "Fast growth"],
    valuesTitle: "Why join us?",
  },
};

export default async function CareersPage() {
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
        <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">{c.subtitle}</p>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex flex-wrap gap-2 mb-10 justify-center">
          {c.values.map((v) => (
            <span key={v} className="px-3 py-1.5 rounded-full border border-border bg-card text-sm text-foreground">{v}</span>
          ))}
        </div>

        <h2 className="text-lg font-bold text-foreground mb-5">{c.openRoles}</h2>
        <ul role="list" className="flex flex-col gap-3 mb-10">
          {c.roles.map((role) => (
            <li key={role.title}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl border border-border bg-card hover:border-accent/30 transition-colors">
                <div>
                  <p className="text-sm font-semibold text-foreground">{role.title}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-muted-foreground">{role.team}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin size={11} aria-hidden="true" />{role.location}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-accent/10 text-accent text-[11px] font-semibold">{role.type}</span>
                  </div>
                </div>
                <Link href={`/${locale}/contact`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  {c.apply} <ArrowRight size={13} />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
