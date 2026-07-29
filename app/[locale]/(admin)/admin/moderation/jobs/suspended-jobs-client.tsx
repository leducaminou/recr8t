"use client";

import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { BriefcaseIcon, Search, X } from "lucide-react";
import { restoreJob } from "@/actions/admin";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";

interface Job {
  id: string; title: string; slug: string; suspensionReason: string | null;
  updatedAt: string; company: { id: string; name: string; slug: string };
}

interface Props { jobs: Job[]; nextCursor: string | null; }

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

export function SuspendedJobsClient({ jobs, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter((j) =>
      j.title.toLowerCase().includes(q) ||
      j.company.name.toLowerCase().includes(q) ||
      (j.suspensionReason ?? "").toLowerCase().includes(q)
    );
  }, [jobs, search]);

  async function handleRestore(id: string) {
    setLoadingId(id);
    try { await restoreJob(id); router.refresh(); }
    finally { setLoadingId(null); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Offres suspendues</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} offre{filtered.length !== 1 ? "s" : ""} suspendue{filtered.length !== 1 ? "s" : ""}</p>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 border border-border rounded-lg px-3 py-2 bg-background max-w-sm">
        <Search size={14} className="text-muted-foreground shrink-0" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Titre, entreprise, motif…"
          className="flex-1 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
        />
        {search && (
          <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground">
            <X size={13} />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <BriefcaseIcon size={32} className="text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground">
            {search ? `Aucun résultat pour "${search}"` : "Aucune offre suspendue"}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Offre</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Entreprise</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Motif</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden xl:table-cell">Suspendu le</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((job) => (
                <tr key={job.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-foreground">{job.title}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-sm text-muted-foreground">{job.company.name}</p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <p className="text-sm text-muted-foreground truncate max-w-[200px]">{job.suspensionReason ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3 hidden xl:table-cell">
                    <p className="text-xs text-muted-foreground">{fmtDate(job.updatedAt)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleRestore(job.id)}
                      disabled={loadingId === job.id}
                      className="text-xs px-3 py-1.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-lg font-medium hover:bg-emerald-200 transition disabled:opacity-60">
                      {loadingId === job.id ? "..." : "Restaurer"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {nextCursor && (
        <div className="flex justify-end">
          <Link href={`${pathname}?cursor=${nextCursor}`}
            className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition">
            Suivant →
          </Link>
        </div>
      )}
    </div>
  );
}
