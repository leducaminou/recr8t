import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Star } from "lucide-react";

export default async function CandidateFavoritesPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    include: { favorites: { orderBy: { createdAt: "desc" } } },
  });

  if (!candidate) redirect(`/${locale}/login`);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Offres sauvegardées</h1>
        <p className="text-sm text-muted-foreground">{candidate.favorites.length} offre{candidate.favorites.length > 1 ? "s" : ""} sauvegardée{candidate.favorites.length > 1 ? "s" : ""}</p>
      </div>

      {candidate.favorites.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 flex flex-col items-center gap-3 text-center">
          <div className="p-4 bg-muted/30 rounded-full">
            <Star size={28} className="text-muted-foreground" />
          </div>
          <p className="font-medium text-foreground">Aucune offre sauvegardée</p>
          <p className="text-sm text-muted-foreground max-w-xs">
            Cliquez sur l&apos;étoile sur une offre d&apos;emploi pour la retrouver ici.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {candidate.favorites.map((fav) => (
            <div key={fav.id} className="rounded-xl border bg-card p-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Offre ID: {fav.jobId}</p>
              <p className="text-xs text-muted-foreground">{new Date(fav.createdAt).toLocaleDateString("fr-FR")}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
