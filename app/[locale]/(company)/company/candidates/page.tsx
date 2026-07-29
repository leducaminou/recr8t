import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import Link from "next/link";
import { canAccessCvtheque } from "@/lib/subscription";
import { Lock, Crown, Search } from "lucide-react";

interface Props {
  searchParams: Promise<{ q?: string; cursor?: string }>;
}

const PAGE_SIZE = 20;

export default async function CvthequePage({ searchParams }: Props) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: { company: true },
  });
  if (!membership) redirect(`/${locale}/company/dashboard`);

  const { company } = membership;

  const hasAccess = await canAccessCvtheque(company.id);

  if (!hasAccess) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">CVthèque</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Rechercher parmi les candidats vérifiés</p>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center border border-border rounded-xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-4">
            <Lock size={28} className="text-amber-600" />
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">Fonctionnalité PRO</h2>
          <p className="text-sm text-muted-foreground max-w-xs mb-6">
            Accédez à la CVthèque complète avec un abonnement PRO ou ENTERPRISE. Recherchez, filtrez et contactez directement les candidats.
          </p>
          <Link
            href={`/${locale}/pricing`}
            className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 transition"
          >
            <Crown size={15} />
            Passer au plan PRO
          </Link>
        </div>
      </div>
    );
  }

  const { q, cursor } = await searchParams;

  const candidates = await prisma.candidate.findMany({
    where: {
      kycStatus: "VERIFIED",
      isPublic: true,
      ...(q
        ? {
            OR: [
              { firstName: { contains: q, mode: "insensitive" } },
              { lastName: { contains: q, mode: "insensitive" } },
              { title: { contains: q, mode: "insensitive" } },
              { skills: { some: { skill: { name: { contains: q, mode: "insensitive" } } } } },
            ],
          }
        : {}),
    },
    include: {
      user: { select: { email: true } },
      skills: { include: { skill: true }, take: 5 },
      resumeVersions: { where: { status: "PUBLISHED", isDefault: true }, take: 1 },
    },
    orderBy: { completenessScore: "desc" },
    take: PAGE_SIZE + 1,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  });

  // Resolve country names for candidates that have a countryId
  const countryIds = [...new Set(candidates.map((c) => c.countryId).filter(Boolean))] as string[];
  const countries = countryIds.length > 0
    ? await prisma.country.findMany({ where: { id: { in: countryIds } }, select: { id: true, name: true } })
    : [];
  const countryMap = new Map(countries.map((c) => [c.id, c.name]));

  const hasMore = candidates.length > PAGE_SIZE;
  const items = hasMore ? candidates.slice(0, PAGE_SIZE) : candidates;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">CVthèque</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Candidats vérifiés disponibles</p>
        </div>
        <form className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Nom, compétence..."
              className="pl-8 pr-4 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-accent w-60"
            />
          </div>
          <button type="submit" className="px-3 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition">
            Rechercher
          </button>
        </form>
      </div>

      {items.length === 0 ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Aucun candidat trouvé</div>
      ) : (
        <div className="space-y-3">
          {items.map((c) => (
            <div key={c.id} className="rounded-xl border border-border bg-background p-4 flex items-center gap-4 hover:shadow-sm transition-shadow">
              {c.photo ? (
                <img src={c.photo} alt="" className="w-12 h-12 rounded-full object-cover shrink-0" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                  <span className="text-accent font-semibold text-lg">
                    {(c.firstName?.[0] ?? "?").toUpperCase()}
                  </span>
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-medium text-foreground">
                    {c.firstName} {c.lastName}
                  </p>
                  {c.completenessScore && c.completenessScore >= 80 && (
                    <span className="text-xs px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                      Profil complet
                    </span>
                  )}
                </div>
                {c.title && <p className="text-sm text-muted-foreground truncate">{c.title}</p>}
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  {c.countryId && countryMap.has(c.countryId) && (
                    <span className="text-xs text-muted-foreground">{countryMap.get(c.countryId)}</span>
                  )}
                  {c.skills.slice(0, 4).map((s) => (
                    <span key={s.skillId} className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent">
                      {s.skill.name}
                    </span>
                  ))}
                  {c.skills.length > 4 && (
                    <span className="text-xs text-muted-foreground">+{c.skills.length - 4}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {c.resumeVersions[0] && (
                  <a
                    href={`/api/candidate/cv/${c.resumeVersions[0].id}/pdf`}
                    className="px-3 py-1.5 border border-border rounded-lg text-xs text-muted-foreground hover:text-foreground hover:border-foreground/30 transition"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    CV
                  </a>
                )}
                <Link
                  href={`/${locale}/candidates/${c.id}`}
                  className="px-3 py-1.5 bg-accent text-accent-foreground rounded-lg text-xs font-medium hover:bg-accent/90 transition"
                >
                  Voir profil
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cursor pagination */}
      {(hasMore || cursor) && (
        <div className="flex items-center justify-between mt-6">
          {cursor && (
            <Link
              href={`/${locale}/company/candidates${q ? `?q=${q}` : ""}`}
              className="px-4 py-2 border rounded-lg text-sm text-muted-foreground hover:text-foreground transition"
            >
              ← Retour au début
            </Link>
          )}
          {nextCursor && (
            <Link
              href={`/${locale}/company/candidates?${q ? `q=${q}&` : ""}cursor=${nextCursor}`}
              className="ml-auto px-4 py-2 border rounded-lg text-sm text-muted-foreground hover:text-foreground transition"
            >
              Suivant →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
