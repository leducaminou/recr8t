import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { ShieldCheck, Globe, Phone, MapPin, Building2 } from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = await prisma.company.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });
  if (!company) return { title: "Entreprise introuvable" };
  return {
    title: `${company.name} — Recr8t`,
    description: company.description ?? `Découvrez les offres d'emploi de ${company.name}`,
  };
}

const TYPE_LABELS: Record<string, string> = {
  PME: "PME",
  GRANDE_ENTREPRISE: "Grande entreprise",
  ONG: "ONG / Association",
  ECOLE: "École / Université",
  ADMINISTRATION: "Administration publique",
  CABINET_RH: "Cabinet RH",
  FREELANCE: "Freelance",
};

const SIZE_LABELS: Record<string, string> = {
  SIZE_1_10: "1–10 employés",
  SIZE_11_50: "11–50 employés",
  SIZE_51_200: "51–200 employés",
  SIZE_201_1000: "201–1 000 employés",
  SIZE_1000_PLUS: "1 000+ employés",
};

export default async function CompanyPublicPage({ params }: Props) {
  const { slug } = await params;
  const locale = await getLocale();

  const company = await prisma.company.findUnique({
    where: { slug },
    include: {
      members: { where: { role: "OWNER" }, include: { user: { select: { name: true } } }, take: 1 },
    },
  });

  if (!company || company.status === "SUSPENDED" || company.status === "REJECTED") {
    notFound();
  }

  const isVerified = company.status === "VERIFIED";

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex items-start gap-5 mb-8">
        <div className="w-20 h-20 rounded-2xl border bg-card flex items-center justify-center shrink-0 overflow-hidden">
          {company.logo ? (
            <img src={company.logo} alt={company.name} className="w-full h-full object-cover" />
          ) : (
            <Building2 size={36} className="text-muted-foreground" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-foreground">{company.name}</h1>
            {isVerified && (
              <span className="flex items-center gap-1 text-xs bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full font-medium">
                <ShieldCheck size={11} />
                Vérifiée
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {company.type && <span>{TYPE_LABELS[company.type]}</span>}
            {company.size && <span>· {SIZE_LABELS[company.size]}</span>}
          </div>
          <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
            {company.website && (
              <a href={company.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-accent transition">
                <Globe size={14} />
                {company.website.replace(/^https?:\/\//, "")}
              </a>
            )}
            {company.phone && (
              <span className="flex items-center gap-1.5">
                <Phone size={14} />
                {company.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      {company.description && (
        <div className="mb-8 p-5 rounded-xl border bg-card">
          <h2 className="text-sm font-semibold text-foreground mb-2">À propos</h2>
          <p className="text-sm text-muted-foreground whitespace-pre-line">{company.description}</p>
        </div>
      )}

      {/* Jobs placeholder */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Offres actives</h2>
        <div className="text-sm text-muted-foreground rounded-xl border bg-card p-8 text-center">
          Les offres seront disponibles en Phase 5.
        </div>
      </div>
    </div>
  );
}
