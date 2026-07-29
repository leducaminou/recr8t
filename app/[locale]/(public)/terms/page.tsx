import { getLocale } from "next-intl/server";

const t = {
  fr: {
    badge: "Légal",
    title: "Conditions d'utilisation",
    updated: "Dernière mise à jour : juin 2026",
    sections: [
      { title: "1. Acceptation des conditions", body: "En accédant à la plateforme Recr8t, vous acceptez les présentes conditions d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser nos services." },
      { title: "2. Description du service", body: "Recr8t est une plateforme de recrutement en ligne permettant aux candidats de rechercher des offres d'emploi et aux entreprises de publier des annonces et de gérer leurs recrutements." },
      { title: "3. Inscription et compte", body: "Pour accéder à certaines fonctionnalités, vous devez créer un compte. Vous êtes responsable de la confidentialité de vos identifiants et de toutes les activités effectuées depuis votre compte." },
      { title: "4. Contenu utilisateur", body: "Vous êtes seul responsable du contenu que vous publiez sur la plateforme. Recr8t se réserve le droit de supprimer tout contenu jugé inapproprié, illégal ou contraire aux présentes conditions." },
      { title: "5. Propriété intellectuelle", body: "Tout le contenu de la plateforme Recr8t (logo, design, code, textes) est protégé par les droits de propriété intellectuelle. Toute reproduction sans autorisation est interdite." },
      { title: "6. Limitation de responsabilité", body: "Recr8t ne peut être tenu responsable des dommages indirects résultant de l'utilisation de la plateforme. Nous ne garantissons pas l'obtention d'un emploi ou d'un recrutement via nos services." },
      { title: "7. Modification des conditions", body: "Recr8t se réserve le droit de modifier les présentes conditions à tout moment. Les utilisateurs seront informés des changements significatifs par email ou notification sur la plateforme." },
      { title: "8. Contact", body: "Pour toute question relative aux présentes conditions, contactez-nous à legal@recr8t.com." },
    ],
  },
  en: {
    badge: "Legal",
    title: "Terms of Service",
    updated: "Last updated: June 2026",
    sections: [
      { title: "1. Acceptance of Terms", body: "By accessing the Recr8t platform, you agree to these terms of service. If you do not accept these terms, please do not use our services." },
      { title: "2. Service Description", body: "Recr8t is an online recruitment platform enabling candidates to search for jobs and companies to post listings and manage their hiring." },
      { title: "3. Registration and Account", body: "To access certain features, you must create an account. You are responsible for keeping your credentials confidential and for all activity performed from your account." },
      { title: "4. User Content", body: "You are solely responsible for the content you post on the platform. Recr8t reserves the right to remove any content deemed inappropriate, illegal or contrary to these terms." },
      { title: "5. Intellectual Property", body: "All content on the Recr8t platform (logo, design, code, text) is protected by intellectual property rights. Reproduction without authorization is prohibited." },
      { title: "6. Limitation of Liability", body: "Recr8t cannot be held liable for indirect damages resulting from the use of the platform. We do not guarantee employment or recruitment through our services." },
      { title: "7. Modification of Terms", body: "Recr8t reserves the right to modify these terms at any time. Users will be notified of significant changes by email or platform notification." },
      { title: "8. Contact", body: "For any questions regarding these terms, contact us at legal@recr8t.com." },
    ],
  },
};

export default async function TermsPage() {
  const locale = await getLocale();
  const c = t[locale as keyof typeof t] ?? t.fr;

  return (
    <main className="bg-background min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-20">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-6 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {c.badge}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-2">{c.title}</h1>
        <p className="text-xs text-muted-foreground mb-10">{c.updated}</p>
        <div className="flex flex-col gap-8">
          {c.sections.map((s) => (
            <div key={s.title}>
              <h2 className="text-base font-bold text-foreground mb-2">{s.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
