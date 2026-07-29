"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale } from "next-intl";
import { useState } from "react";
import { ChevronDown, Linkedin, Twitter, Facebook, Instagram, Youtube, Github } from "lucide-react";

const translations = {
  fr: {
    description: "La plateforme moderne pour trouver un emploi et recruter les meilleurs talents.",
    copyright: "© 2026 Recr8t. Tous droits réservés.",
    langSwitch: { label: "English", locale: "en" },
    columns: [
      {
        title: "Entreprise",
        links: [
          { label: "À propos", href: "/about" },
          { label: "Carrières", href: "/careers" },
          { label: "Blog", href: "/blog" },
        ],
      },
      {
        title: "Candidats",
        links: [
          { label: "Rechercher un emploi", href: "/jobs" },
          { label: "Déposer un CV", href: "/profile/resume" },
          { label: "Alertes emploi", href: "/job-alerts" },
        ],
      },
      {
        title: "Recruteurs",
        links: [
          { label: "Publier une offre", href: "/jobs/create" },
          { label: "CVthèque", href: "/talent-database" },
          { label: "Solutions Entreprises", href: "/employers" },
        ],
      },
      {
        title: "Légal",
        links: [
          { label: "Conditions d'utilisation", href: "/terms" },
          { label: "Politique de confidentialité", href: "/privacy" },
          { label: "Cookies", href: "/cookies" },
        ],
      },
      {
        title: "Support",
        links: [
          { label: "Contact", href: "/contact" },
          { label: "Centre d'aide", href: "/help" },
          { label: "FAQ", href: "/faq" },
        ],
      },
    ],
    social: [
      { label: "LinkedIn", icon: Linkedin, href: "https://linkedin.com" },
      { label: "X (Twitter)", icon: Twitter, href: "https://x.com" },
      { label: "Facebook", icon: Facebook, href: "https://facebook.com" },
      { label: "Instagram", icon: Instagram, href: "https://instagram.com" },
      { label: "YouTube", icon: Youtube, href: "https://youtube.com" },
      { label: "GitHub", icon: Github, href: "https://github.com" },
    ],
  },
  en: {
    description: "The modern platform to find jobs and hire top talent.",
    copyright: "© 2026 Recr8t. All rights reserved.",
    langSwitch: { label: "Français", locale: "fr" },
    columns: [
      {
        title: "Company",
        links: [
          { label: "About Us", href: "/about" },
          { label: "Careers", href: "/careers" },
          { label: "Blog", href: "/blog" },
        ],
      },
      {
        title: "Candidates",
        links: [
          { label: "Find Jobs", href: "/jobs" },
          { label: "Upload Resume", href: "/profile/resume" },
          { label: "Job Alerts", href: "/job-alerts" },
        ],
      },
      {
        title: "Recruiters",
        links: [
          { label: "Post a Job", href: "/jobs/create" },
          { label: "Talent Database", href: "/talent-database" },
          { label: "Employer Solutions", href: "/employers" },
        ],
      },
      {
        title: "Legal",
        links: [
          { label: "Terms of Service", href: "/terms" },
          { label: "Privacy Policy", href: "/privacy" },
          { label: "Cookie Policy", href: "/cookies" },
        ],
      },
      {
        title: "Support",
        links: [
          { label: "Contact", href: "/contact" },
          { label: "Help Center", href: "/help" },
          { label: "FAQ", href: "/faq" },
        ],
      },
    ],
    social: [
      { label: "LinkedIn", icon: Linkedin, href: "https://linkedin.com" },
      { label: "X (Twitter)", icon: Twitter, href: "https://x.com" },
      { label: "Facebook", icon: Facebook, href: "https://facebook.com" },
      { label: "Instagram", icon: Instagram, href: "https://instagram.com" },
      { label: "YouTube", icon: Youtube, href: "https://youtube.com" },
      { label: "GitHub", icon: Github, href: "https://github.com" },
    ],
  },
} as const;

export function Footer() {
  const locale = useLocale();
  const t = translations[locale as keyof typeof translations] ?? translations.fr;
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <footer className="bg-background border-t border-border" aria-label="Footer">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-8 sm:pt-16">

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-10 lg:gap-16 mb-12">

          <div className="flex flex-col gap-5">
            <Link href={`/${locale}`} className="inline-flex items-center">
              <Image
                src="/logo.png"
                alt="Recr8t"
                width={110}
                height={32}
                className="h-8 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-[240px]">
              {t.description}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              {t.social.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Icon size={16} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:grid lg:grid-cols-5 gap-8">
            {t.columns.map((col) => (
              <div key={col.title}>
                <p className="text-xs font-semibold uppercase tracking-widest text-foreground mb-4">
                  {col.title}
                </p>
                <ul role="list" className="flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={`/${locale}${link.href}`}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lg:hidden flex flex-col divide-y divide-border border border-border rounded-2xl overflow-hidden">
            {t.columns.map((col, index) => {
              const isOpen = openIndex === index;
              return (
                <div key={col.title}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <span className="text-sm font-semibold text-foreground">{col.title}</span>
                    <ChevronDown
                      size={15}
                      className={`shrink-0 text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                  <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? "max-h-48 opacity-100" : "max-h-0 opacity-0"}`}>
                    <ul role="list" className="flex flex-col px-4 pb-4 pt-1 gap-2.5">
                      {col.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={`/${locale}${link.href}`}
                            className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">{t.copyright}</p>
          <Link
            href={`/${t.langSwitch.locale}`}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
          >
            {t.langSwitch.label}
          </Link>
        </div>

      </div>
    </footer>
  );
}
