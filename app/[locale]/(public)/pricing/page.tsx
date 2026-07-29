import { getLocale } from "next-intl/server";
import Link from "next/link";
import { Check, Zap, Building2, Crown } from "lucide-react";

const PLANS = [
  {
    name: "FREE",
    label: "Gratuit",
    price: 0,
    currency: "XAF",
    period: "/mois",
    description: "Pour tester la plateforme",
    icon: Zap,
    color: "border-border",
    badge: null,
    features: [
      "3 offres actives maximum",
      "Candidatures illimitées reçues",
      "Tableau de bord recruteur",
      "Matching automatique",
      "Support par email",
    ],
    notIncluded: [
      "CVthèque",
      "Analytics avancés",
      "Alertes prioritaires",
    ],
    cta: "Commencer gratuitement",
    ctaHref: "/company/onboarding",
    ctaVariant: "outline" as const,
  },
  {
    name: "PRO",
    label: "Pro",
    price: 49900,
    currency: "XAF",
    period: "/mois",
    description: "Pour les équipes en croissance",
    icon: Crown,
    color: "border-accent ring-2 ring-accent/30",
    badge: "Recommandé",
    features: [
      "Offres illimitées",
      "CVthèque complète",
      "Analytics avancés (vues, funnel, ROI)",
      "Alertes emploi prioritaires",
      "Support prioritaire",
      "Export candidats CSV",
    ],
    notIncluded: [],
    cta: "Passer au Pro",
    ctaHref: "/company/billing/upgrade?plan=PRO",
    ctaVariant: "accent" as const,
  },
  {
    name: "ENTERPRISE",
    label: "Enterprise",
    price: 149900,
    currency: "XAF",
    period: "/mois",
    description: "Pour les grandes entreprises",
    icon: Building2,
    color: "border-border",
    badge: null,
    features: [
      "Tout le plan Pro",
      "Multi-comptes (jusqu'à 20 recruteurs)",
      "Intégration ATS sur demande",
      "SLA garanti 99.9%",
      "Account manager dédié",
      "Facturation personnalisée",
    ],
    notIncluded: [],
    cta: "Contacter les ventes",
    ctaHref: "mailto:sales@recr8t.com",
    ctaVariant: "outline" as const,
  },
];

function formatPrice(price: number, currency: string) {
  if (price === 0) return "Gratuit";
  return new Intl.NumberFormat("fr-FR").format(price) + " " + currency;
}

export default async function PricingPage() {
  const locale = await getLocale();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="pt-20 pb-12 text-center px-4">
        <h1 className="text-4xl font-bold text-foreground mb-4">
          Des tarifs simples et transparents
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          Choisissez le plan adapté à votre croissance. Passez à un plan supérieur à tout moment.
        </p>
      </div>

      {/* Plans grid */}
      <div className="max-w-5xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            return (
              <div
                key={plan.name}
                className={`relative rounded-2xl border ${plan.color} bg-background p-6 flex flex-col`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full">
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl ${plan.name === "PRO" ? "bg-accent text-accent-foreground" : "bg-muted"} flex items-center justify-center`}>
                    <Icon size={20} className={plan.name === "PRO" ? "" : "text-foreground"} />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{plan.label}</p>
                    <p className="text-xs text-muted-foreground">{plan.description}</p>
                  </div>
                </div>

                <div className="mb-6">
                  <span className="text-3xl font-bold text-foreground">
                    {formatPrice(plan.price, plan.currency)}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-sm text-muted-foreground">{plan.period}</span>
                  )}
                </div>

                <ul className="space-y-2.5 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                      <Check size={14} className="text-green-500 mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                  {plan.notIncluded.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground line-through">
                      <span className="w-3.5 h-3.5 mt-0.5 shrink-0">—</span>
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/${locale}${plan.ctaHref}`}
                  className={`w-full text-center py-2.5 rounded-lg text-sm font-medium transition ${
                    plan.ctaVariant === "accent"
                      ? "bg-accent text-accent-foreground hover:bg-accent/90"
                      : "border border-border text-foreground hover:bg-muted/30"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            );
          })}
        </div>

        {/* FAQ teaser */}
        <div className="mt-16 text-center">
          <p className="text-sm text-muted-foreground">
            Toutes les transactions sont sécurisées. Prix HT, TVA applicable selon votre pays.{" "}
            <Link href={`/${locale}/contact`} className="text-accent hover:underline">
              Des questions ?
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
