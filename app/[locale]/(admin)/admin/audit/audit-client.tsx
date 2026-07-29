"use client";

import { useTransition, useState, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { History, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

const TYPE_TABS = [
  { value: "ALL",      label: "Tous" },
  { value: "Company",  label: "Entreprises" },
  { value: "Candidate", label: "Candidats" },
  { value: "Job",      label: "Offres" },
  { value: "User",     label: "Utilisateurs" },
];

interface AuditLog {
  id: string; action: string; targetType: string; targetId: string;
  metadata: Record<string, unknown> | null; createdAt: string;
  actor: { name: string; email: string; role: string };
}

interface Props { logs: AuditLog[]; typeFilter: string; nextCursor: string | null; }

function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

const ACTION_COLORS: Record<string, string> = {
  VERIFY: "text-emerald-600", REJECT: "text-red-600", SUSPEND: "text-orange-600",
  REACTIVATE: "text-blue-600", BAN: "text-red-700", UNBAN: "text-emerald-700",
};

export function AuditClient({ logs, typeFilter, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter((l) =>
      l.action.toLowerCase().includes(q) ||
      l.actor.name.toLowerCase().includes(q) ||
      l.actor.email.toLowerCase().includes(q) ||
      l.targetType.toLowerCase().includes(q)
    );
  }, [logs, search]);

  function setFilter(t: string) {
    startTransition(() => router.push(`${pathname}?targetType=${t}`));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Journal d&apos;audit</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Toutes les actions administratives</p>
      </div>

      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {TYPE_TABS.map((tab) => (
          <button key={tab.value} onClick={() => setFilter(tab.value)}
            className={cn("px-3 py-2.5 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-colors",
              typeFilter === tab.value ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground")}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 border border-border rounded-lg px-3 py-2 bg-background max-w-sm">
        <Search size={14} className="text-muted-foreground shrink-0" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Action, acteur, cible…"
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
          <History size={32} className="text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground">
            {search ? `Aucun résultat pour "${search}"` : "Aucune entrée dans le journal"}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Acteur</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Action</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Cible</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden xl:table-cell">Métadonnées</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((log) => {
                const actionColor = Object.entries(ACTION_COLORS).find(([k]) => log.action.includes(k))?.[1] ?? "text-foreground";
                return (
                  <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-xs text-muted-foreground whitespace-nowrap">{fmtDateTime(log.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">{log.actor.name}</p>
                      <p className="text-xs text-muted-foreground">{log.actor.role}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-medium font-mono ${actionColor}`}>{log.action}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-xs text-muted-foreground">{log.targetType}</span>
                      <p className="text-xs font-mono text-muted-foreground">{log.targetId.slice(0, 8)}…</p>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      {log.metadata && (
                        <p className="text-xs font-mono text-muted-foreground truncate max-w-[200px]">
                          {JSON.stringify(log.metadata)}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">{filtered.length} entrée(s) affichée(s)</p>

      {nextCursor && (
        <div className="flex justify-end">
          <Link href={`${pathname}?targetType=${typeFilter}&cursor=${nextCursor}`}
            className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition">
            Suivant →
          </Link>
        </div>
      )}
    </div>
  );
}
