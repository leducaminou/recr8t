"use client";

import { useTransition, useState, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { RefreshCcw, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_TABS = [
  { value: "ACTIVE",    label: "Actifs" },
  { value: "TRIALING",  label: "Essai" },
  { value: "CANCELLED", label: "Annulés" },
  { value: "PAST_DUE",  label: "Impayés" },
  { value: "ALL",        label: "Tous" },
];

const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  ACTIVE:    { label: "Actif",    cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  TRIALING:  { label: "Essai",    cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  CANCELLED: { label: "Annulé",  cls: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  PAST_DUE:  { label: "Impayé",  cls: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

interface Subscription {
  id: string; status: string;
  startedAt: string; expiresAt: string | null; cancelledAt: string | null;
  company: { id: string; name: string };
  plan: { name: string; priceMonthly: number };
}

interface Props {
  subscriptions: Subscription[]; statusFilter: string;
  countMap: Record<string, number>; nextCursor: string | null;
}

function fmtDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

function fmtPrice(n: number) {
  return n === 0 ? "Gratuit" : n.toLocaleString("fr-FR") + " XAF";
}

export function SubscriptionsClient({ subscriptions, statusFilter, countMap, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [search, setSearch] = useState("");

  function setFilter(status: string) {
    startTransition(() => router.push(`${pathname}?status=${status}`));
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subscriptions;
    return subscriptions.filter((s) =>
      s.company.name.toLowerCase().includes(q) ||
      s.plan.name.toLowerCase().includes(q)
    );
  }, [subscriptions, search]);

  const totalRevenue = subscriptions
    .filter((s) => s.status === "ACTIVE" || s.status === "TRIALING")
    .reduce((acc, s) => acc + s.plan.priceMonthly, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Abonnements</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          MRR estimé : <span className="font-semibold text-foreground">{fmtPrice(totalRevenue)}</span>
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
          placeholder="Entreprise, plan…"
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
          <RefreshCcw size={32} className="text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground">
            {search ? `Aucun résultat pour "${search}"` : "Aucun abonnement dans ce statut"}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Entreprise</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Plan</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Démarré</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Expire</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((s) => {
                const st = STATUS_CONFIG[s.status] ?? STATUS_CONFIG.ACTIVE;
                return (
                  <tr key={s.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">{s.company.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-foreground">{s.plan.name}</p>
                      <p className="text-xs text-muted-foreground">{fmtPrice(s.plan.priceMonthly)} / mois</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-xs text-muted-foreground">{fmtDate(s.startedAt)}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <p className="text-xs text-muted-foreground">{fmtDate(s.expiresAt)}</p>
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

      <p className="text-xs text-muted-foreground">{filtered.length} abonnement(s) affiché(s)</p>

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
