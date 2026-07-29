import { getLocale } from "next-intl/server";
import { Mail, MessageSquare, Clock } from "lucide-react";

const t = {
  fr: {
    badge: "Nous contacter",
    title: "Comment pouvons-nous vous aider ?",
    subtitle: "Notre équipe répond sous 24h ouvrées.",
    cards: [
      { icon: Mail, title: "Email", desc: "support@recr8t.com", sub: "Pour toute demande générale" },
      { icon: MessageSquare, title: "Support", desc: "Via le formulaire ci-dessous", sub: "Nous vous répondons rapidement" },
      { icon: Clock, title: "Disponibilité", desc: "Lun – Ven, 8h – 18h", sub: "Heure d'Afrique centrale" },
    ],
    formTitle: "Envoyer un message",
    labelName: "Nom complet",
    labelEmail: "Adresse email",
    labelSubject: "Sujet",
    labelMessage: "Votre message",
    placeholderName: "Jean Dupont",
    placeholderEmail: "jean@example.com",
    placeholderSubject: "Demande de support",
    placeholderMessage: "Décrivez votre demande...",
    submit: "Envoyer le message",
  },
  en: {
    badge: "Contact us",
    title: "How can we help you?",
    subtitle: "Our team responds within 24 business hours.",
    cards: [
      { icon: Mail, title: "Email", desc: "support@recr8t.com", sub: "For any general inquiry" },
      { icon: MessageSquare, title: "Support", desc: "Via the form below", sub: "We reply quickly" },
      { icon: Clock, title: "Availability", desc: "Mon – Fri, 8am – 6pm", sub: "Central Africa Time" },
    ],
    formTitle: "Send a message",
    labelName: "Full name",
    labelEmail: "Email address",
    labelSubject: "Subject",
    labelMessage: "Your message",
    placeholderName: "John Doe",
    placeholderEmail: "john@example.com",
    placeholderSubject: "Support request",
    placeholderMessage: "Describe your request...",
    submit: "Send message",
  },
};

export default async function ContactPage() {
  const locale = await getLocale();
  const c = t[locale as keyof typeof t] ?? t.fr;

  return (
    <main className="bg-background min-h-screen">
      <section className="pt-16 sm:pt-24 pb-10 text-center px-4 sm:px-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {c.badge}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-3">{c.title}</h1>
        <p className="text-sm sm:text-base text-muted-foreground">{c.subtitle}</p>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          {c.cards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="flex flex-col items-center text-center gap-3 p-5 rounded-2xl border border-border bg-card">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent">
                  <Icon size={18} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{card.title}</p>
                  <p className="text-sm text-foreground">{card.desc}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{card.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-lg font-bold text-foreground mb-6">{c.formTitle}</h2>
          <form className="flex flex-col gap-4" action="#" method="POST">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="name" className="text-xs font-medium text-foreground">{c.labelName}</label>
                <input id="name" name="name" type="text" placeholder={c.placeholderName} required className="px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-xs font-medium text-foreground">{c.labelEmail}</label>
                <input id="email" name="email" type="email" placeholder={c.placeholderEmail} required className="px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="subject" className="text-xs font-medium text-foreground">{c.labelSubject}</label>
              <input id="subject" name="subject" type="text" placeholder={c.placeholderSubject} className="px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="message" className="text-xs font-medium text-foreground">{c.labelMessage}</label>
              <textarea id="message" name="message" rows={5} placeholder={c.placeholderMessage} required className="px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition resize-none" />
            </div>
            <button type="submit" className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {c.submit}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
