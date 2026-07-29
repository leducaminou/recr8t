import { getLocale } from "next-intl/server";
import Link from "next/link";
import { Search, BookOpen, UserCircle, Building2, CreditCard, ArrowRight } from "lucide-react";

const t = {
  fr: {
    badge: "Centre d'aide",
    title: "Comment pouvons-nous vous aider ?",
    searchPlaceholder: "Rechercher dans l'aide...",
    categories: [
      { icon: UserCircle, title: "Compte candidat", desc: "Inscription, profil, CV, candidatures", href: "/help/candidate" },
      { icon: Building2, title: "Compte recruteur", desc: "Création, vérification, publication d'offres", href: "/help/recruiter" },
      { icon: Search, title: "Recherche d'emploi", desc: "Filtres, alertes, matching", href: "/help/search" },
      { icon: CreditCard, title: "Abonnements", desc: "Plans, facturation, annulation", href: "/help/billing" },
      { icon: BookOpen, title: "Guides", desc: "Tutoriels et bonnes pratiques", href: "/help/guides" },
    ],
    popularTitle: "Questions fréquentes",
    popular: [
      { q: "Comment postuler à une offre ?", href: "/faq" },
      { q: "Comment publier une offre d'emploi ?", href: "/faq" },
      { q: "La plateforme est-elle gratuite ?", href: "/faq" },
      { q: "Comment modifier mon profil ?", href: "/faq" },
    ],
    contactText: "Vous n'avez pas trouvé de réponse ?",
    contactLink: "Contactez le support",
  },
  en: {
    badge: "Help Center",
    title: "How can we help you?",
    searchPlaceholder: "Search the help center...",
    categories: [
      { icon: UserCircle, title: "Candidate account", desc: "Sign up, profile, CV, applications", href: "/help/candidate" },
      { icon: Building2, title: "Recruiter account", desc: "Registration, verification, job posting", href: "/help/recruiter" },
      { icon: Search, title: "Job search", desc: "Filters, alerts, matching", href: "/help/search" },
      { icon: CreditCard, title: "Subscriptions", desc: "Plans, billing, cancellation", href: "/help/billing" },
      { icon: BookOpen, title: "Guides", desc: "Tutorials and best practices", href: "/help/guides" },
    ],
    popularTitle: "Frequently asked questions",
    popular: [
      { q: "How do I apply for a job?", href: "/faq" },
      { q: "How do I post a job listing?", href: "/faq" },
      { q: "Is the platform free?", href: "/faq" },
      { q: "How do I edit my profile?", href: "/faq" },
    ],
    contactText: "Didn't find an answer?",
    contactLink: "Contact support",
  },
};

export default async function HelpPage() {
  const locale = await getLocale();
  const c = t[locale as keyof typeof t] ?? t.fr;

  return (
    <main className="bg-background min-h-screen">
      <section className="pt-16 sm:pt-24 pb-10 text-center px-4 sm:px-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {c.badge}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-6">{c.title}</h1>
        <div className="max-w-lg mx-auto flex items-center gap-2 px-4 py-3 rounded-xl border border-border bg-card shadow-sm">
          <Search size={16} className="text-muted-foreground shrink-0" />
          <input type="text" placeholder={c.searchPlaceholder} className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          {c.categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link key={cat.title} href={`/${locale}${cat.href}`} className="group flex gap-4 p-5 rounded-2xl border border-border bg-card hover:border-accent/40 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent shrink-0 group-hover:bg-accent/15 transition-colors">
                  <Icon size={18} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{cat.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{cat.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-base font-bold text-foreground mb-5">{c.popularTitle}</h2>
          <ul role="list" className="flex flex-col divide-y divide-border">
            {c.popular.map((item) => (
              <li key={item.q}>
                <Link href={`/${locale}${item.href}`} className="flex items-center justify-between gap-4 py-3.5 text-sm text-foreground hover:text-accent transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
                  {item.q}
                  <ArrowRight size={14} className="text-muted-foreground group-hover:text-accent shrink-0 transition-colors" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 pt-6 border-t border-border text-sm text-muted-foreground">
            {c.contactText}{" "}
            <Link href={`/${locale}/contact`} className="text-accent hover:underline font-medium">{c.contactLink}</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
