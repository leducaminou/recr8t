"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Flag, ChevronRight, CheckCircle2, XCircle, Search, X } from "lucide-react";
import { toast } from "react-toastify";
import { reviewReport } from "@/actions/admin";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { ADMIN_STATUS_CONFIG } from "@/lib/admin/status-configs";
import { fmtDate } from "@/lib/admin/formatters";
import { cn } from "@/lib/utils";

const STATUS_TABS = [
  { value: "PENDING",    label: "En attente" },
  { value: "REVIEWED",  label: "Traités" },
  { value: "DISMISSED", label: "Ignorés" },
  { value: "ALL",        label: "Tous" },
];

const TARGET_TYPE_LABELS: Record<string, string> = {
  JOB: "Offre d'emploi", COMPANY: "Entreprise", USER: "Utilisateur",
};

interface Report {
  id: string; targetType: string; targetId: string; reason: string; status: string;
  createdAt: string; reviewedAt: string | null;
  reporter: { name: string; email: string };
  reviewedBy: { name: string } | null;
}

interface Props {
  reports: Report[]; statusFilter: string;
  countMap: Record<string, number>; nextCursor: string | null;
}

export function ReportsClient({ reports, statusFilter, countMap, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Report | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [pendingVerdict, setPendingVerdict] = useState<"REVIEWED" | "DISMISSED" | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter((r) =>
      r.reason.toLowerCase().includes(q) ||
      r.reporter.name.toLowerCase().includes(q) ||
      r.reporter.email.toLowerCase().includes(q) ||
      TARGET_TYPE_LABELS[r.targetType]?.toLowerCase().includes(q)
    );
  }, [reports, search]);

  function setFilter(status: string) {
    startTransition(() => router.push(`${pathname}?status=${status}`));
  }

  function openConfirm(verdict: "REVIEWED" | "DISMISSED") {
    setPendingVerdict(verdict);
    setConfirmOpen(true);
  }

  async function handleConfirm() {
    if (!selected || !pendingVerdict) return;
    setActionLoading(true);
    try {
      const res = await reviewReport(selected.id, pendingVerdict);
      if (!res.success) {
        toast.error(res.error ?? "Erreur lors du traitement");
        return;
      }
      const msg = pendingVerdict === "REVIEWED"
        ? "Signalement marqué comme traité"
        : "Signalement ignoré";
      toast.success(msg);
      setSelected(null);
      setConfirmOpen(false);
      setPendingVerdict(null);
      router.refresh();
    } finally {
      setActionLoading(false);
    }
  }

  const pendingCount = countMap["PENDING"] ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Signalements</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {pendingCount > 0
            ? <span className="text-amber-600 font-medium">{pendingCount} signalement{pendingCount !== 1 ? "s" : ""} en attente</span>
            : "Aucun signalement en attente"}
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
          placeholder="Motif, signalant, type…"
          className="flex-1 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
        />
        {search && (
          <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground">
            <X size={13} />
          </button>
        )}
      </div>

      {filteredReports.length === 0 ? (
        <EmptyState
          icon={<Flag className="w-6 h-6" />}
          title={search ? "Aucun résultat" : statusFilter === "PENDING" ? "Aucun signalement en attente" : "Aucun signalement dans ce statut"}
          description={search ? `Aucun signalement trouvé pour "${search}"` : statusFilter === "PENDING"
            ? "Toutes les modérations sont à jour."
            : "Modifiez le filtre pour voir d'autres signalements."}
          variant={search ? "filtered" : statusFilter === "PENDING" ? "success" : "filtered"}
        />
      ) : (
        <div className="rounded-xl border border-border overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Cible</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Signalé par</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Motif</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden xl:table-cell">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Statut</th>
                <th className="px-4 py-3 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredReports.map((r) => {
                const st = ADMIN_STATUS_CONFIG[r.status] ?? ADMIN_STATUS_CONFIG["PENDING"];
                return (
                  <tr key={r.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Voir signalement — ${TARGET_TYPE_LABELS[r.targetType] ?? r.targetType}`}
                    onClick={() => setSelected(r)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(r); } }}
                    className={cn("hover:bg-muted/20 transition-colors cursor-pointer", selected?.id === r.id && "bg-accent/5")}>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium text-foreground">{TARGET_TYPE_LABELS[r.targetType] ?? r.targetType}</span>
                      <p className="text-xs text-muted-foreground font-mono truncate max-w-[120px]">{r.targetId.slice(0, 8)}…</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-sm text-muted-foreground">{r.reporter.name}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <p className="text-sm text-foreground truncate max-w-[200px]">{r.reason}</p>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <p className="text-xs text-muted-foreground">{fmtDate(r.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${st.cls}`}>{st.label}</span>
                    </td>
                    <td className="px-4 py-3"><ChevronRight size={14} className="text-muted-foreground" /></td>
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

      <Sheet open={!!selected} onOpenChange={(o) => { if (!o) setSelected(null); }}>
        <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="pb-4 border-b border-border">
                <SheetTitle className="flex items-center gap-2">
                  <Flag size={16} />
                  Signalement — {TARGET_TYPE_LABELS[selected.targetType] ?? selected.targetType}
                </SheetTitle>
              </SheetHeader>

              <div className="space-y-5 pt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Signalé par</p>
                    <p className="text-sm text-foreground">{selected.reporter.name}</p>
                    <p className="text-xs text-muted-foreground">{selected.reporter.email}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Date</p>
                    <p className="text-sm text-foreground">{fmtDate(selected.createdAt)}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Motif</p>
                  <p className="text-sm text-foreground bg-muted/30 rounded-lg p-3">{selected.reason}</p>
                </div>

                {selected.reviewedBy && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Traité par</p>
                    <p className="text-sm text-foreground">{selected.reviewedBy.name}</p>
                    {selected.reviewedAt && <p className="text-xs text-muted-foreground">{fmtDate(selected.reviewedAt)}</p>}
                  </div>
                )}

                {selected.status === "PENDING" && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Actions</p>
                    <button
                      onClick={() => openConfirm("REVIEWED")}
                      aria-label="Marquer ce signalement comme traité"
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition">
                      <CheckCircle2 size={15} />
                      Marquer comme traité
                    </button>
                    <button
                      onClick={() => openConfirm("DISMISSED")}
                      aria-label="Ignorer ce signalement"
                      className="w-full flex items-center justify-center gap-2 py-2.5 border border-border text-muted-foreground rounded-lg text-sm font-medium hover:text-foreground transition">
                      <XCircle size={15} />
                      Ignorer le signalement
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={pendingVerdict === "REVIEWED" ? "Marquer comme traité ?" : "Ignorer ce signalement ?"}
        description={
          pendingVerdict === "REVIEWED"
            ? `Le signalement concernant ${TARGET_TYPE_LABELS[selected?.targetType ?? ""] ?? ""} sera marqué comme traité.`
            : `Le signalement sera ignoré et archivé. Il ne sera plus visible dans la file d'attente.`
        }
        confirmLabel={pendingVerdict === "REVIEWED" ? "Marquer traité" : "Ignorer"}
        variant={pendingVerdict === "DISMISSED" ? "warning" : "default"}
        loading={actionLoading}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
