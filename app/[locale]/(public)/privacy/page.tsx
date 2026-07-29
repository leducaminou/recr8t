import { getLocale } from "next-intl/server";
import Link from "next/link";

const t = {
  fr: {
    badge: "Légal",
    title: "Politique de confidentialité",
    updated: "Dernière mise à jour : juin 2026",
    sections: [
      { title: "1. Données collectées", body: "Nous collectons les informations que vous nous fournissez lors de votre inscription (nom, email, CV) ainsi que des données de navigation anonymisées pour améliorer notre service." },
      { title: "2. Utilisation des données", body: "Vos données sont utilisées pour vous proposer des offres d'emploi pertinentes, permettre aux recruteurs d'examiner votre candidature et améliorer la plateforme." },
      { title: "3. Partage des données", body: "Nous ne vendons pas vos données. Elles peuvent être partagées avec les recruteurs dans le cadre de candidatures, et avec des prestataires techniques sous contrat de confidentialité." },
      { title: "4. Conservation", body: "Vos données sont conservées pendant la durée de votre compte. En cas de suppression du compte, elles sont effacées sous 30 jours sauf obligation légale contraire." },
      { title: "5. Vos droits", body: "Conformément au RGPD, vous disposez des droits d'accès, rectification, suppression et portabilité de vos données. Contactez privacy@recr8t.com pour exercer ces droits." },
      { title: "6. Sécurité", body: "Nous mettons en œuvre des mesures techniques et organisationnelles pour protéger vos données contre tout accès non autorisé, perte ou destruction." },
    ],
    contact: "Pour toute question, contactez-nous :",
    contactLink: "privacy@recr8t.com",
  },
  en: {
    badge: "Legal",
    title: "Privacy Policy",
    updated: "Last updated: June 2026",
    sections: [
      { title: "1. Data Collected", body: "We collect the information you provide at registration (name, email, resume) as well as anonymized browsing data to improve our service." },
      { title: "2. Use of Data", body: "Your data is used to suggest relevant job opportunities, allow recruiters to review your application, and improve the platform." },
      { title: "3. Data Sharing", body: "We do not sell your data. It may be shared with recruiters as part of applications, and with technical providers under confidentiality agreements." },
      { title: "4. Retention", body: "Your data is kept for the duration of your account. Upon account deletion, it is erased within 30 days unless legally required otherwise." },
      { title: "5. Your Rights", body: "Under GDPR, you have rights of access, rectification, deletion and portability of your data. Contact privacy@recr8t.com to exercise these rights." },
      { title: "6. Security", body: "We implement technical and organizational measures to protect your data against unauthorized access, loss or destruction." },
    ],
    contact: "For any questions, contact us:",
    contactLink: "privacy@recr8t.com",
  },
};

export default async function PrivacyPage() {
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
        <div className="flex flex-col gap-8 mb-10">
          {c.sections.map((s) => (
            <div key={s.title}>
              <h2 className="text-base font-bold text-foreground mb-2">{s.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          {c.contact}{" "}
          <Link href={`mailto:${c.contactLink}`} className="text-accent hover:underline">{c.contactLink}</Link>
        </p>
      </div>
    </main>
  );
}
