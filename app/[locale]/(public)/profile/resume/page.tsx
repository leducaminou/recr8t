import { getLocale } from "next-intl/server";
import Link from "next/link";
import { FileText, ArrowRight, Lock } from "lucide-react";

const t = {
  fr: {
    badge: "Mon CV",
    title: "Téléversez votre CV",
    subtitle: "Importez votre CV pour postuler rapidement et être visible auprès des recruteurs.",
    lockedTitle: "Connectez-vous pour gérer votre CV",
    lockedText: "Créez un compte candidat pour téléverser votre CV, le rendre visible aux recruteurs et postuler en un clic.",
    ctaPrimary: "Créer mon profil",
    ctaSecondary: "Se connecter",
  },
  en: {
    badge: "My Resume",
    title: "Upload your resume",
    subtitle: "Import your CV to apply faster and be visible to recruiters.",
    lockedTitle: "Sign in to manage your resume",
    lockedText: "Create a candidate account to upload your CV, make it visible to recruiters and apply in one click.",
    ctaPrimary: "Create my profile",
    ctaSecondary: "Sign in",
  },
};

export default async function ResumePage() {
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
        <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto">{c.subtitle}</p>
      </section>

      <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex flex-col items-center text-center gap-5 p-8 sm:p-10 rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 text-accent">
            <Lock size={22} aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-foreground">{c.lockedTitle}</h2>
          <p className="text-sm text-muted-foreground">{c.lockedText}</p>
          <div className="flex flex-col w-full gap-3">
            <Link href={`/${locale}/register/candidate`} className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {c.ctaPrimary} <ArrowRight size={15} />
            </Link>
            <Link href={`/${locale}/login`} className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl border border-border bg-background text-foreground text-sm font-semibold hover:border-accent/50 hover:text-accent active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {c.ctaSecondary}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
