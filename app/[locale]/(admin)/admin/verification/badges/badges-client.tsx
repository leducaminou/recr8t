"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Award, Search } from "lucide-react";
import { awardTopCandidateBadge } from "@/actions/candidates";
import { cn } from "@/lib/utils";

const ALL_BADGES = ["PROFILE_COMPLETE", "CV_VERIFIED", "TOP_CANDIDATE"] as const;

const BADGE_CONFIG: Record<string, { label: string; cls: string }> = {
  PROFILE_COMPLETE: { label: "Profil complet",  cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  CV_VERIFIED:      { label: "CV vérifié",      cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  TOP_CANDIDATE:    { label: "Top Candidat",    cls: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
};

interface Candidate {
  id: string; firstName: string; lastName: string; email: string; photo: string | null;
  kycStatus: string; completenessScore: number; badges: string[];
}

interface Props {
  candidates: Candidate[]; query: string; nextCursor: string | null;
}

export function BadgesClient({ candidates, query, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [q, setQ] = useState(query);

  function search() {
    startTransition(() => router.push(`${pathname}?q=${encodeURIComponent(q)}`));
  }

  async function handleAwardTop(candidateId: string) {
    setLoadingId(candidateId);
    try {
      await awardTopCandidateBadge(candidateId);
      router.refresh();
    } finally { setLoadingId(null); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Attribution de badges</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Gérez les badges attribués aux candidats</p>
      </div>

      <div className="flex items-center gap-2 max-w-md">
        <div className="flex-1 flex items-center gap-2 border border-border rounded-lg px-3 py-2 bg-background">
          <Search size={14} className="text-muted-foreground shrink-0" />
          <input value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Rechercher un candidat..." className="flex-1 text-sm bg-transparent outline-none text-foreground" />
        </div>
        <button onClick={search}
          className="px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition">
          Chercher
        </button>
      </div>

      {candidates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Award size={32} className="text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground">Aucun candidat trouvé</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Candidat</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Score</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Badges</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {candidates.map((c) => {
                const fullName = [c.firstName, c.lastName].filter(Boolean).join(" ") || c.email;
                const hasTop = c.badges.includes("TOP_CANDIDATE");
                return (
                  <tr key={c.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-muted border flex items-center justify-center text-xs font-semibold text-muted-foreground overflow-hidden shrink-0">
                          {c.photo ? <img src={c.photo} alt={fullName} className="w-full h-full object-cover" /> : fullName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{fullName}</p>
                          <p className="text-xs text-muted-foreground">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={cn("text-sm font-medium",
                        c.completenessScore >= 80 ? "text-emerald-600" :
                        c.completenessScore >= 50 ? "text-amber-600" : "text-muted-foreground")}>
                        {c.completenessScore}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {c.badges.length === 0 ? (
                          <span className="text-xs text-muted-foreground">Aucun</span>
                        ) : c.badges.map((b) => {
                          const bc = BADGE_CONFIG[b];
                          return bc ? (
                            <span key={b} className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${bc.cls}`}>{bc.label}</span>
                          ) : null;
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {c.kycStatus === "VERIFIED" && !hasTop && (
                        <button onClick={() => handleAwardTop(c.id)} disabled={loadingId === c.id}
                          className="text-xs px-3 py-1.5 bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-lg font-medium hover:bg-yellow-200 transition disabled:opacity-60">
                          {loadingId === c.id ? "..." : "+ Top Candidat"}
                        </button>
                      )}
                      {hasTop && (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {nextCursor && (
        <div className="flex justify-end">
          <Link href={`${pathname}?q=${encodeURIComponent(query)}&cursor=${nextCursor}`}
            className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition">
            Suivant →
          </Link>
        </div>
      )}
    </div>
  );
}
