import { getLocale } from "next-intl/server";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";

const t = {
  fr: {
    badge: "Blog",
    title: "Conseils emploi & recrutement",
    subtitle: "Astuces, guides et actualités pour candidats et recruteurs.",
    readMore: "Lire l'article",
    minRead: "min de lecture",
    posts: [
      { slug: "cv-parfait", title: "Comment rédiger un CV qui attire les recruteurs", excerpt: "Les 7 règles incontournables pour un CV moderne et efficace.", category: "Candidats", readTime: 5 },
      { slug: "entretien-embauche", title: "Réussir son entretien d'embauche : le guide complet", excerpt: "Préparation, attitude et questions pièges à déjouer.", category: "Candidats", readTime: 8 },
      { slug: "publier-offre-efficace", title: "Rédiger une offre d'emploi qui attire les meilleurs profils", excerpt: "Les éléments clés d'une annonce de recrutement performante.", category: "Recruteurs", readTime: 6 },
      { slug: "matching-intelligent", title: "Comment fonctionne le matching intelligent de Recr8t ?", excerpt: "Comprendre l'algorithme qui connecte talents et entreprises.", category: "Plateforme", readTime: 4 },
      { slug: "marche-emploi-afrique", title: "Les tendances du marché de l'emploi en Afrique francophone", excerpt: "Secteurs qui recrutent, compétences recherchées, évolutions.", category: "Marché", readTime: 7 },
      { slug: "lettre-motivation", title: "La lettre de motivation en 2026 : utile ou dépassée ?", excerpt: "Quand et comment l'utiliser pour maximiser vos candidatures.", category: "Candidats", readTime: 5 },
    ],
  },
  en: {
    badge: "Blog",
    title: "Jobs & Recruitment Insights",
    subtitle: "Tips, guides and news for candidates and recruiters.",
    readMore: "Read article",
    minRead: "min read",
    posts: [
      { slug: "cv-parfait", title: "How to write a CV that attracts recruiters", excerpt: "7 essential rules for a modern and effective resume.", category: "Candidates", readTime: 5 },
      { slug: "entretien-embauche", title: "Acing your job interview: the complete guide", excerpt: "Preparation, attitude and how to handle tough questions.", category: "Candidates", readTime: 8 },
      { slug: "publier-offre-efficace", title: "Writing a job posting that attracts top candidates", excerpt: "The key elements of a high-performing job listing.", category: "Recruiters", readTime: 6 },
      { slug: "matching-intelligent", title: "How Recr8t's smart matching works", excerpt: "Understanding the algorithm connecting talent and companies.", category: "Platform", readTime: 4 },
      { slug: "marche-emploi-afrique", title: "Job market trends in French-speaking Africa", excerpt: "Hiring sectors, sought-after skills and market shifts.", category: "Market", readTime: 7 },
      { slug: "lettre-motivation", title: "The cover letter in 2026: useful or outdated?", excerpt: "When and how to use it to maximize your applications.", category: "Candidates", readTime: 5 },
    ],
  },
};

export default async function BlogPage() {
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

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <ul role="list" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {c.posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/${locale}/blog/${post.slug}`} className="group flex flex-col h-full p-5 rounded-2xl border border-border bg-card hover:border-accent/40 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-accent/10 text-accent text-[11px] font-semibold mb-3 self-start">{post.category}</span>
                <h2 className="text-sm font-bold text-foreground leading-snug mb-2 flex-1">{post.title}</h2>
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">{post.excerpt}</p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock size={11} aria-hidden="true" />
                    {post.readTime} {c.minRead}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-medium text-accent group-hover:gap-2 transition-all">
                    {c.readMore} <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
