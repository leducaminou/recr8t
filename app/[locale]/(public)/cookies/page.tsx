import { getLocale } from "next-intl/server";

const t = {
  fr: {
    badge: "Légal",
    title: "Politique des cookies",
    updated: "Dernière mise à jour : juin 2026",
    sections: [
      { title: "Qu'est-ce qu'un cookie ?", body: "Un cookie est un petit fichier texte déposé sur votre appareil lors de votre visite sur notre plateforme. Il nous aide à mémoriser vos préférences et à améliorer votre expérience." },
      { title: "Cookies essentiels", body: "Ces cookies sont nécessaires au fonctionnement de la plateforme (session utilisateur, authentification, sécurité). Ils ne peuvent pas être désactivés." },
      { title: "Cookies analytiques", body: "Nous utilisons des cookies d'analyse anonymisés pour comprendre comment les utilisateurs naviguent sur notre plateforme et l'améliorer en continu." },
      { title: "Cookies de préférences", body: "Ces cookies mémorisent vos préférences (langue, thème clair/sombre) pour vous offrir une expérience personnalisée." },
      { title: "Gérer vos préférences", body: "Vous pouvez gérer ou supprimer les cookies via les paramètres de votre navigateur. Notez que la désactivation de certains cookies peut affecter le fonctionnement de la plateforme." },
    ],
  },
  en: {
    badge: "Legal",
    title: "Cookie Policy",
    updated: "Last updated: June 2026",
    sections: [
      { title: "What is a cookie?", body: "A cookie is a small text file placed on your device when you visit our platform. It helps us remember your preferences and improve your experience." },
      { title: "Essential cookies", body: "These cookies are necessary for the platform to function (user session, authentication, security). They cannot be disabled." },
      { title: "Analytics cookies", body: "We use anonymized analytics cookies to understand how users navigate our platform and continuously improve it." },
      { title: "Preference cookies", body: "These cookies remember your preferences (language, light/dark theme) to offer a personalized experience." },
      { title: "Managing your preferences", body: "You can manage or delete cookies through your browser settings. Note that disabling certain cookies may affect platform functionality." },
    ],
  },
};

export default async function CookiesPage() {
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
