"use client";

import { useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { ChevronDown, ArrowRight } from "lucide-react";

type FaqItem = {
  question: string;
  answer: string;
};

const translations = {
  fr: {
    badge: "Questions fréquentes",
    title: "Tout ce que vous",
    titleAccent: "devez savoir",
    description: "Retrouvez rapidement les réponses aux questions les plus fréquentes.",
    ctaLabel: "Vous n'avez pas trouvé votre réponse ?",
    ctaLink: "Contacter le support",
    ctaHref: "/contact",
    items: [
      {
        question: "Comment postuler à une offre d'emploi ?",
        answer: "Créez votre profil, ajoutez votre CV puis postulez directement depuis l'offre qui vous intéresse. Votre candidature est transmise immédiatement au recruteur.",
      },
      {
        question: "Comment publier une offre d'emploi ?",
        answer: "Créez un compte recruteur, remplissez les informations du poste et publiez votre annonce de recrutement en quelques minutes.",
      },
      {
        question: "L'utilisation de la plateforme est-elle gratuite ?",
        answer: "Les candidats peuvent créer un compte et postuler gratuitement. Certaines fonctionnalités recruteurs peuvent être soumises à un abonnement.",
      },
      {
        question: "Comment fonctionne le matching intelligent ?",
        answer: "Le système analyse les compétences, l'expérience et les critères des offres d'emploi afin de proposer les profils candidats les plus pertinents aux recruteurs.",
      },
      {
        question: "Comment modifier mon profil ?",
        answer: "Accédez à votre espace personnel puis mettez à jour vos informations, votre CV et vos compétences à tout moment depuis votre tableau de bord.",
      },
    ] satisfies FaqItem[],
  },
  en: {
    badge: "Frequently asked questions",
    title: "Everything you",
    titleAccent: "need to know",
    description: "Quickly find answers to the most common questions.",
    ctaLabel: "Didn't find your answer?",
    ctaLink: "Contact support",
    ctaHref: "/contact",
    items: [
      {
        question: "How do I apply for a job?",
        answer: "Create your profile, upload your resume and apply directly from any job listing. Your application is immediately sent to the recruiter.",
      },
      {
        question: "How do I publish a job offer?",
        answer: "Create a recruiter account, complete the job details and publish your recruitment listing in minutes.",
      },
      {
        question: "Is the platform free to use?",
        answer: "Candidates can create an account and apply for job opportunities for free. Some recruiter features may require a subscription.",
      },
      {
        question: "How does smart matching work?",
        answer: "The system analyzes skills, experience and job requirements to identify the most relevant candidate profiles for recruiters.",
      },
      {
        question: "How can I edit my profile?",
        answer: "Access your dashboard and update your information, resume and skills anytime from your personal space.",
      },
    ] satisfies FaqItem[],
  },
};

function FaqAccordion({ items, ctaLabel, ctaLink, ctaHref, locale }: {
  items: FaqItem[];
  ctaLabel: string;
  ctaLink: string;
  ctaHref: string;
  locale: string;
}) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <dl className="flex flex-col divide-y divide-border border border-border rounded-2xl overflow-hidden bg-card shadow-sm">
        {items.map((item, index) => {
          const isOpen = open === index;
          return (
            <div key={index}>
              <dt>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  id={`faq-question-${index}`}
                  className="flex w-full items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left hover:bg-muted/50 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <span className={`text-sm sm:text-base font-semibold leading-snug transition-colors duration-200 ${isOpen ? "text-accent" : "text-foreground"}`}>
                    {item.question}
                  </span>
                  <ChevronDown
                    size={17}
                    className={`shrink-0 transition-all duration-300 ${isOpen ? "rotate-180 text-accent" : "text-muted-foreground"}`}
                    aria-hidden="true"
                  />
                </button>
              </dt>
              <dd
                id={`faq-answer-${index}`}
                role="region"
                aria-labelledby={`faq-question-${index}`}
                className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}
              >
                <p className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 text-sm text-muted-foreground leading-relaxed border-t border-border">
                  {item.answer}
                </p>
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="mt-8 flex flex-col items-center gap-1 text-center">
        <p className="text-sm text-muted-foreground">{ctaLabel}</p>
        <Link
          href={`/${locale}${ctaHref}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline underline-offset-4 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
        >
          {ctaLink}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}

export function FaqSection({ locale }: { locale: string }) {
  const t = translations[locale as keyof typeof translations] ?? translations.fr;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": t.items.map((item) => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer,
      },
    })),
  };

  return (
    <section
      className="relative bg-background py-16 sm:py-20 lg:py-24"
      aria-labelledby="faq-heading"
    >
      <Script
        id="faq-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="relative mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">

        <header className="text-center mb-10 sm:mb-12">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground mb-5 shadow-sm"
            style={{ maxHeight: "32px" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
            {t.badge}
          </div>

          <h2
            id="faq-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight mb-3"
          >
            {t.title}{" "}
            <span className="bg-gradient-to-br from-accent to-accent/60 bg-clip-text text-transparent">
              {t.titleAccent}
            </span>
          </h2>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[400px] mx-auto">
            {t.description}
          </p>
        </header>

        <FaqAccordion
          items={t.items}
          ctaLabel={t.ctaLabel}
          ctaLink={t.ctaLink}
          ctaHref={t.ctaHref}
          locale={locale}
        />

      </div>
    </section>
  );
}
