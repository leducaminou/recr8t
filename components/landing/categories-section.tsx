import Link from "next/link";
import { getLocale } from "next-intl/server";
import {
  Monitor, Megaphone, Landmark, Users, HeartPulse,
  ShoppingBag, Hammer, Factory, Wifi, Truck,
} from "lucide-react";

const translations = {
  fr: {
    badge: "Explorer les métiers",
    title: "Trouvez des offres par catégorie",
    description: "Explorez rapidement les secteurs qui recrutent.",
    offersLabel: "offres",
    categories: [
      { slug: "technology",       icon: Monitor,     label: "Informatique",        count: 250 },
      { slug: "marketing",        icon: Megaphone,   label: "Marketing",           count: 134 },
      { slug: "finance",          icon: Landmark,    label: "Finance",             count: 98  },
      { slug: "human-resources",  icon: Users,       label: "Ressources Humaines", count: 76  },
      { slug: "healthcare",       icon: HeartPulse,  label: "Santé",               count: 112 },
      { slug: "sales",            icon: ShoppingBag, label: "Commerce",            count: 189 },
      { slug: "construction",     icon: Hammer,      label: "BTP",                 count: 63  },
      { slug: "industry",         icon: Factory,     label: "Industrie",           count: 81  },
      { slug: "telecom",          icon: Wifi,        label: "Télécommunications",  count: 44  },
      { slug: "logistics",        icon: Truck,       label: "Logistique",          count: 57  },
    ],
  },
  en: {
    badge: "Explore careers",
    title: "Find jobs by category",
    description: "Quickly explore industries that are hiring.",
    offersLabel: "jobs",
    categories: [
      { slug: "technology",       icon: Monitor,     label: "Technology",          count: 250 },
      { slug: "marketing",        icon: Megaphone,   label: "Marketing",           count: 134 },
      { slug: "finance",          icon: Landmark,    label: "Finance",             count: 98  },
      { slug: "human-resources",  icon: Users,       label: "Human Resources",     count: 76  },
      { slug: "healthcare",       icon: HeartPulse,  label: "Healthcare",          count: 112 },
      { slug: "sales",            icon: ShoppingBag, label: "Sales",               count: 189 },
      { slug: "construction",     icon: Hammer,      label: "Construction",        count: 63  },
      { slug: "industry",         icon: Factory,     label: "Industry",            count: 81  },
      { slug: "telecom",          icon: Wifi,        label: "Telecommunications",  count: 44  },
      { slug: "logistics",        icon: Truck,       label: "Logistics",           count: 57  },
    ],
  },
} as const;

export async function CategoriesSection() {
  const locale = await getLocale();
  const t = translations[locale as keyof typeof translations] ?? translations.fr;

  return (
    <section
      className="relative bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="categories-heading"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <header className="text-center mb-10 sm:mb-12">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm"
            style={{ maxHeight: "32px" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
            {t.badge}
          </div>

          <h2
            id="categories-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight mb-3"
          >
            {t.title}
          </h2>

          <p className="text-sm sm:text-base text-muted-foreground max-w-[360px] mx-auto leading-relaxed">
            {t.description}
          </p>
        </header>

        <ul
          role="list"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
        >
          {t.categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <li key={cat.slug}>
                <Link
                  href={`/${locale}/jobs?category=${cat.slug}`}
                  className="group relative flex flex-col items-center justify-center gap-3 min-h-[96px] rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm hover:shadow-lg hover:shadow-accent/[0.08] hover:-translate-y-0.5 hover:border-accent/40 active:scale-[0.98] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 overflow-hidden text-center"
                  aria-label={`${cat.label} — ${cat.count} ${t.offersLabel}`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-accent/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />

                  <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent group-hover:bg-accent/20 group-hover:scale-110 transition-all duration-300">
                    <Icon size={19} aria-hidden="true" />
                  </div>

                  <div className="relative">
                    <p className="text-sm font-semibold text-foreground leading-tight mb-0.5">
                      {cat.label}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {cat.count} {t.offersLabel}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

      </div>
    </section>
  );
}
