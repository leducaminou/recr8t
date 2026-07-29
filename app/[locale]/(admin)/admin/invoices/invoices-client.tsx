"use client";

import { useTransition, useState, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Receipt, ExternalLink, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_TABS = [
  { value: "ALL",     label: "Toutes" },
  { value: "PENDING", label: "En attente" },
  { value: "PAID",    label: "Payées" },
  { value: "FAILED",  label: "Échouées" },
];

const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  PENDING: { label: "En attente", cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  PAID:    { label: "Payée",      cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  FAILED:  { label: "Échouée",   cls: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

interface Invoice {
  id: string; amount: number; currency: string; status: string;
  issuedAt: string; paidAt: string | null; fileUrl: string | null;
  companyName: string; planName: string;
}

interface Props {
  invoices: Invoice[]; statusFilter: string;
  countMap: Record<string, number>; nextCursor: string | null;
}

function fmtDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

function fmtAmount(amount: number, currency: string) {
  return amount.toLocaleString("fr-FR") + " " + currency;
}

export function InvoicesClient({ invoices, statusFilter, countMap, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [search, setSearch] = useState("");

  function setFilter(status: string) {
    startTransition(() => router.push(`${pathname}?status=${status}`));
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter((i) =>
      i.companyName.toLowerCase().includes(q) ||
      i.planName.toLowerCase().includes(q)
    );
  }, [invoices, search]);

  const totalPaid = invoices
    .filter((i) => i.status === "PAID")
    .reduce((acc, i) => acc + i.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Factures</h1>
        {statusFilter === "PAID" && (
          <p className="text-sm text-muted-foreground mt-0.5">
            Total affiché : <span className="font-semibold text-foreground">{fmtAmount(totalPaid, "XAF")}</span>
          </p>
        )}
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
          <Receipt size={32} className="text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground">
            {search ? `Aucun résultat pour "${search}"` : "Aucune facture"}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Entreprise</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Plan</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Montant</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Émise le</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden xl:table-cell">Payée le</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Statut</th>
                <th className="px-4 py-3 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((inv) => {
                const st = STATUS_CONFIG[inv.status] ?? STATUS_CONFIG.PENDING;
                return (
                  <tr key={inv.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">{inv.companyName}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-xs text-muted-foreground">{inv.planName}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-foreground">{fmtAmount(inv.amount, inv.currency)}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <p className="text-xs text-muted-foreground">{fmtDate(inv.issuedAt)}</p>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <p className="text-xs text-muted-foreground">{fmtDate(inv.paidAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${st.cls}`}>{st.label}</span>
                    </td>
                    <td className="px-4 py-3">
                      {inv.fileUrl && (
                        <a href={inv.fileUrl} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-accent hover:underline flex items-center gap-1">
                          PDF <ExternalLink size={10} />
                        </a>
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
          <Link href={`${pathname}?status=${statusFilter}&cursor=${nextCursor}`}
            className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition">
            Suivant →
          </Link>
        </div>
      )}
    </div>
  );
}
