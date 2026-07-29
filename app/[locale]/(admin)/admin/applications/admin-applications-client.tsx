"use client";

import { useTransition, useState, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { ClipboardList, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNowStrict } from "date-fns";
import { fr } from "date-fns/locale";

const STATUS_TABS = [
  { value: "ALL",         label: "Toutes" },
  { value: "SUBMITTED",   label: "Soumises" },
  { value: "SHORTLISTED", label: "Présélectionnées" },
  { value: "INTERVIEW",   label: "Entretien" },
  { value: "HIRED",       label: "Recrutées" },
  { value: "REJECTED",    label: "Refusées" },
];

const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  SUBMITTED:   { label: "Soumise",         cls: "bg-muted text-muted-foreground" },
  SHORTLISTED: { label: "Présélectionnée", cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  INTERVIEW:   { label: "Entretien",       cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  REJECTED:    { label: "Refusée",         cls: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" },
  HIRED:       { label: "Recruté(e)",      cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  WITHDRAWN:   { label: "Retirée",         cls: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
};

interface Application {
  id: string; status: string; submittedAt: string;
  candidateName: string; candidatePhoto: string | null;
  jobTitle: string; companyName: string; jobId: string;
}

interface Props {
  applications: Application[]; statusFilter: string;
  countMap: Record<string, number>; nextCursor: string | null;
}

export function AdminApplicationsClient({ applications, statusFilter, countMap, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter((a) =>
      a.candidateName.toLowerCase().includes(q) ||
      a.jobTitle.toLowerCase().includes(q) ||
      a.companyName.toLowerCase().includes(q)
    );
  }, [applications, search]);

  function setFilter(status: string) {
    startTransition(() => router.push(`${pathname}?status=${status}`));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Candidatures</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {Object.values(countMap).reduce((a, b) => a + b, 0).toLocaleString("fr-FR")} candidature{Object.values(countMap).reduce((a, b) => a + b, 0) > 1 ? "s" : ""} au total
        </p>
      </div>

      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {STATUS_TABS.map((tab) => {
          const count = countMap[tab.value];
          return (
            <button key={tab.value} onClick={() => setFilter(tab.value)}
              className={cn("flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-colors",
                statusFilter === tab.value ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground")}>
              {tab.label}
              {count != null && count > 0 && (
                <span className={cn("text-xs px-1.5 py-0.5 rounded-full min-w-[18px] text-center",
                  statusFilter === tab.value ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground")}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 border border-border rounded-lg px-3 py-2 bg-background max-w-sm">
        <Search size={14} className="text-muted-foreground shrink-0" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Candidat, offre, entreprise…"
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
          <ClipboardList size={32} className="text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground">
            {search ? `Aucun résultat pour "${search}"` : "Aucune candidature dans ce statut"}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Candidat</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Offre</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Entreprise</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Soumis</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((app) => {
                const st = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.SUBMITTED;
                const timeAgo = formatDistanceToNowStrict(new Date(app.submittedAt), { addSuffix: true, locale: fr });
                return (
                  <tr key={app.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-muted border flex items-center justify-center text-xs font-semibold text-muted-foreground overflow-hidden shrink-0">
                          {app.candidatePhoto
                            ? <img src={app.candidatePhoto} alt={app.candidateName} className="w-full h-full object-cover" />
                            : app.candidateName.slice(0, 2).toUpperCase()}
                        </div>
                        <p className="text-sm font-medium text-foreground">{app.candidateName}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-foreground truncate max-w-[180px]">{app.jobTitle}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-sm text-muted-foreground">{app.companyName}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <p className="text-xs text-muted-foreground">{timeAgo}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${st.cls}`}>{st.label}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">{filtered.length} candidature(s) affichée(s)</p>

      {nextCursor && (
        <div className="flex justify-end">
          <Link href={`${pathname}?status=${statusFilter}&cursor=${nextCursor}`}
            className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition">
            Suivant →
          </Link>
        </div>
      )}
    </div>
  );
}
