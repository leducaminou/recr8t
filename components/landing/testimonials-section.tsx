import Link from "next/link";
import { getLocale } from "next-intl/server";
import { ArrowRight, Quote } from "lucide-react";

type Testimonial = {
  id: string;
  role: "candidate" | "recruiter";
  initials: string;
  color: string;
  quote: { fr: string; en: string };
  name: string;
  position: { fr: string; en: string };
  company?: string;
  city: string;
};

const testimonials: Testimonial[] = [
  {
    id: "1",
    role: "candidate",
    initials: "MN",
    color: "#6366f1",
    quote: {
      fr: "Grâce à la plateforme, j'ai trouvé un poste de Développeuse Full Stack en moins de deux semaines. Le système de matching m'a orientée vers des offres vraiment adaptées à mon profil.",
      en: "Thanks to the platform, I found a Full Stack Developer position in less than two weeks. The matching system directed me to opportunities that truly fit my profile.",
    },
    name: "Marie N.",
    position: { fr: "Développeuse Full Stack", en: "Full Stack Developer" },
    city: "Douala",
  },
  {
    id: "2",
    role: "recruiter",
    initials: "DK",
    color: "#10b981",
    quote: {
      fr: "Nous avons reçu plusieurs candidatures qualifiées dès les premiers jours de publication. La qualité des profils est bien supérieure à ce que nous trouvions avant.",
      en: "We received several qualified applications within the first days of posting. The quality of profiles is far better than what we found before.",
    },
    name: "David K.",
    position: { fr: "Responsable RH", en: "HR Manager" },
    company: "Tech Solutions",
    city: "Abidjan",
  },
  {
    id: "3",
    role: "candidate",
    initials: "AO",
    color: "#f59e0b",
    quote: {
      fr: "J'avais du mal à me faire remarquer. Ici, mon profil est visible et j'ai décroché trois entretiens en un mois. Je recommande à tous les candidats sérieux.",
      en: "I struggled to get noticed before. Here, my profile is visible and I landed three interviews in a month. I recommend it to every serious candidate.",
    },
    name: "Aminata O.",
    position: { fr: "Responsable Marketing", en: "Marketing Manager" },
    city: "Dakar",
  },
  {
    id: "4",
    role: "recruiter",
    initials: "PB",
    color: "#3b82f6",
    quote: {
      fr: "La vérification des entreprises nous donne confiance. Nos offres sont mieux perçues par les candidats et nous recevons des dossiers sérieux.",
      en: "Company verification builds trust. Our listings are better received and we get serious applicants.",
    },
    name: "Paul B.",
    position: { fr: "Directeur Général", en: "CEO" },
    company: "Ecobank CI",
    city: "Abidjan",
  },
  {
    id: "5",
    role: "candidate",
    initials: "KM",
    color: "#8b5cf6",
    quote: {
      fr: "L'interface est simple et rapide. J'ai postulé à six offres en une heure depuis mon téléphone. Deux semaines plus tard, j'avais une offre signée.",
      en: "The interface is clean and fast. I applied to six jobs in one hour from my phone. Two weeks later, I had a signed offer.",
    },
    name: "Kofi M.",
    position: { fr: "Data Analyst", en: "Data Analyst" },
    city: "Accra",
  },
  {
    id: "6",
    role: "recruiter",
    initials: "SL",
    color: "#ef4444",
    quote: {
      fr: "Nous recrutons régulièrement et cette plateforme nous fait gagner un temps considérable. Le suivi des candidatures est clair et bien organisé.",
      en: "We hire regularly and this platform saves us considerable time. Application tracking is clear and well organized.",
    },
    name: "Sophie L.",
    position: { fr: "DRH", en: "Head of HR" },
    company: "Société Générale",
    city: "Casablanca",
  },
];

const translations = {
  fr: {
    badge: "Ils nous font confiance",
    title: "Des résultats qui",
    titleAccent: "parlent d'eux-mêmes",
    description: "Découvrez comment la plateforme aide candidats et recruteurs.",
    roleCandidate: "Candidat",
    roleRecruiter: "Recruteur",
    ctaHeadline: "Rejoignez les milliers d'utilisateurs qui recrutent et trouvent un emploi.",
    ctaCandidate: "Créer mon profil",
    ctaRecruiter: "Publier une offre",
  },
  en: {
    badge: "Trusted by professionals",
    title: "Results that",
    titleAccent: "speak for themselves",
    description: "See how the platform helps candidates and recruiters succeed.",
    roleCandidate: "Candidate",
    roleRecruiter: "Recruiter",
    ctaHeadline: "Join thousands of users finding jobs and hiring talent.",
    ctaCandidate: "Create Profile",
    ctaRecruiter: "Publish Job",
  },
} as const;

export async function TestimonialsSection() {
  const locale = await getLocale();
  const t = translations[locale as keyof typeof translations] ?? translations.fr;

  return (
    <section
      className="relative bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="testimonials-heading"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[900px] rounded-full bg-accent/[0.04] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <header className="text-center mb-12 sm:mb-14">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm"
            style={{ maxHeight: "32px" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
            {t.badge}
          </div>

          <h2
            id="testimonials-heading"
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

        <ul role="list" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mb-14 sm:mb-16">
          {testimonials.map((item) => {
            const quote = item.quote[locale as keyof typeof item.quote] ?? item.quote.fr;
            const position = item.position[locale as keyof typeof item.position] ?? item.position.fr;
            const roleLabel = item.role === "candidate" ? t.roleCandidate : t.roleRecruiter;

            return (
              <li
                key={item.id}
                className="group flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-accent/20 transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full text-sm font-bold text-white shrink-0 select-none"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    >
                      {item.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground leading-tight">{item.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{position}</p>
                      {item.company && (
                        <p className="text-xs text-muted-foreground truncate">{item.company}</p>
                      )}
                      <p className="text-xs text-muted-foreground/70">{item.city}</p>
                    </div>
                  </div>

                  <span className="shrink-0 px-2 py-0.5 rounded-md bg-muted text-muted-foreground text-[10px] font-medium whitespace-nowrap">
                    {roleLabel}
                  </span>
                </div>

                <div className="relative flex-1">
                  <Quote
                    size={18}
                    className="absolute -top-1 -left-1 text-accent/25 shrink-0"
                    aria-hidden="true"
                  />
                  <blockquote className="pl-5 text-sm text-foreground leading-relaxed">
                    {quote}
                  </blockquote>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="rounded-2xl border border-border bg-card px-6 py-8 sm:px-10 sm:py-10 text-center shadow-sm">
          <p className="text-base sm:text-lg font-semibold text-foreground mb-6 max-w-lg mx-auto leading-snug">
            {t.ctaHeadline}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/${locale}/register/candidate`}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-sm hover:bg-primary/90 hover:shadow-md active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {t.ctaCandidate}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              href={`/${locale}/register/company`}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-background text-foreground text-sm font-semibold hover:border-accent/50 hover:text-accent hover:bg-accent/[0.04] active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {t.ctaRecruiter}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
