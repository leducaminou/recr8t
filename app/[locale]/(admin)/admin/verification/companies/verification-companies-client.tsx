"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2, XCircle, Ban, RefreshCw, ExternalLink,
  Building2, User, FileText, Clock, ChevronRight,
  AlertCircle, Search, X,
} from "lucide-react";
import { toast } from "react-toastify";
import { verifyCompany, rejectCompany, suspendCompany, reactivateCompany } from "@/actions/companies";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { ADMIN_STATUS_CONFIG } from "@/lib/admin/status-configs";
import { fmtDate as fmtDateLib } from "@/lib/admin/formatters";
import { cn } from "@/lib/utils";

const STATUS_TABS = [
  { value: "UNDER_REVIEW", label: "En révision" },
  { value: "VERIFIED", label: "Vérifiées" },
  { value: "REJECTED", label: "Refusées" },
  { value: "SUSPENDED", label: "Suspendues" },
  { value: "PENDING_DOCS", label: "Docs manquants" },
  { value: "ALL", label: "Toutes" },
];

const STATUS_CONFIG = ADMIN_STATUS_CONFIG;

const TYPE_LABELS: Record<string, string> = {
  PME: "PME", GRANDE_ENTREPRISE: "Grande Entreprise", ONG: "ONG",
  ECOLE: "École", ADMINISTRATION: "Administration", CABINET_RH: "Cabinet RH", FREELANCE: "Freelance",
};

const DOC_TYPE_LABELS: Record<string, string> = {
  RCCM: "RCCM", NIU: "NIU", CNI_PASSEPORT: "CNI / Passeport",
  STATUTS: "Statuts", AUTRE: "Autre",
};

interface CompanyData {
  id: string;
  name: string;
  slug: string;
  type: string;
  size: string | null;
  status: string;
  rejectionReason: string | null;
  country: string | null;
  city: string | null;
  createdAt: string;
  owner: { email: string; name: string | null } | null;
  documents: { id: string; type: string; status: string; fileName: string; fileUrl: string; uploadedAt: string }[];
  auditLogs: { id: string; action: string; actorName: string; createdAt: string }[];
}

interface Props {
  companies: CompanyData[];
  statusFilter: string;
  countMap: Record<string, number>;
  nextCursor: string | null;
}

const fmtDate = fmtDateLib;

export function VerificationCompaniesClient({ companies, statusFilter, countMap, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<CompanyData | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [confirmVerifyOpen, setConfirmVerifyOpen] = useState(false);
  const [confirmSuspendOpen, setConfirmSuspendOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter((c) =>
      c.name.toLowerCase().includes(q) ||
      (c.owner?.email ?? "").toLowerCase().includes(q) ||
      (c.owner?.name ?? "").toLowerCase().includes(q) ||
      (c.country ?? "").toLowerCase().includes(q) ||
      (c.city ?? "").toLowerCase().includes(q)
    );
  }, [companies, search]);

  function setFilter(status: string) {
    startTransition(() => router.push(`${pathname}?status=${status}`));
  }

  async function handleVerify() {
    if (!selected) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await verifyCompany(selected.id);
      if (!res.success) { toast.error(res.error ?? "Erreur"); setActionError(res.error ?? "Erreur"); return; }
      toast.success(`${selected.name} a été vérifiée — un email de confirmation a été envoyé`);
      setSelected(null);
      setConfirmVerifyOpen(false);
      router.refresh();
    } finally { setActionLoading(false); }
  }

  async function handleReject() {
    if (!selected) return;
    if (!rejectReason.trim()) { setActionError("Le motif est obligatoire"); return; }
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await rejectCompany(selected.id, rejectReason);
      if (!res.success) { toast.error(res.error ?? "Erreur"); setActionError(res.error ?? "Erreur"); return; }
      toast.success(`${selected.name} a été refusée`);
      setSelected(null);
      setShowRejectForm(false);
      setRejectReason("");
      router.refresh();
    } finally { setActionLoading(false); }
  }

  async function handleSuspend() {
    if (!selected) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await suspendCompany(selected.id);
      if (!res.success) { toast.error(res.error ?? "Erreur"); setActionError(res.error ?? "Erreur"); return; }
      toast.success(`${selected.name} a été suspendue`);
      setSelected(null);
      setConfirmSuspendOpen(false);
      router.refresh();
    } finally { setActionLoading(false); }
  }

  async function handleReactivate(id: string) {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await reactivateCompany(id);
      if (!res.success) { toast.error(res.error ?? "Erreur"); setActionError(res.error ?? "Erreur"); return; }
      toast.success(`${selected?.name ?? "L'entreprise"} a été réactivée`);
      setSelected(null);
      router.refresh();
    } finally { setActionLoading(false); }
  }

  const pendingCount = (countMap["UNDER_REVIEW"] ?? 0) + (countMap["PENDING_DOCS"] ?? 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Validation entreprises</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {pendingCount > 0 ? (
            <span className="text-amber-600 font-medium">{pendingCount} entreprise{pendingCount !== 1 ? "s" : ""} en attente</span>
          ) : "Aucune entreprise en attente"}
        </p>
      </div>

      {/* Status tabs */}
      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {STATUS_TABS.map((tab) => {
          const count = countMap[tab.value];
          return (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-colors",
                statusFilter === tab.value
                  ? "border-accent text-accent"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
              {count != null && count > 0 && (
                <span className={cn(
                  "text-xs px-1.5 py-0.5 rounded-full min-w-[18px] text-center",
                  statusFilter === tab.value
                    ? "bg-accent/15 text-accent"
                    : "bg-muted text-muted-foreground"
                )}>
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
          placeholder="Entreprise, email, pays…"
          className="flex-1 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
        />
        {search && (
          <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground">
            <X size={13} />
          </button>
        )}
      </div>

      {/* Table */}
      {filteredCompanies.length === 0 ? (
        <EmptyState
          icon={<Building2 className="w-6 h-6" />}
          title={search ? "Aucun résultat" : statusFilter === "UNDER_REVIEW" ? "File d'attente vide" : "Aucune entreprise dans ce statut"}
          description={search ? `Aucune entreprise trouvée pour "${search}"` : statusFilter === "UNDER_REVIEW"
            ? "Toutes les entreprises ont été traitées."
            : "Modifiez le filtre pour voir d'autres entreprises."}
          variant={search ? "filtered" : statusFilter === "UNDER_REVIEW" ? "success" : "filtered"}
        />
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Entreprise</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Localisation</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Docs</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden xl:table-cell">Soumis le</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Statut</th>
                <th className="px-4 py-3 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredCompanies.map((company) => {
                const st = STATUS_CONFIG[company.status] ?? STATUS_CONFIG.PENDING_EMAIL;
                const pendingDocs = company.documents.filter((d) => d.status === "PENDING").length;
                return (
                  <tr
                    key={company.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Voir détails de ${company.name}`}
                    onClick={() => { setSelected(company); setShowRejectForm(false); setConfirmVerifyOpen(false); setActionError(null); }}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(company); setShowRejectForm(false); setConfirmVerifyOpen(false); setActionError(null); } }}
                    className={cn(
                      "hover:bg-muted/20 transition-colors cursor-pointer",
                      selected?.id === company.id && "bg-accent/5"
                    )}
                  >
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">{company.name}</p>
                      <p className="text-xs text-muted-foreground">{company.owner?.email ?? "—"}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-sm text-muted-foreground">
                        {[company.city, company.country].filter(Boolean).join(", ") || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <p className="text-xs text-muted-foreground">{TYPE_LABELS[company.type] ?? company.type}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className={cn(
                        "text-xs font-medium",
                        pendingDocs > 0 ? "text-amber-600" : "text-muted-foreground"
                      )}>
                        {company.documents.length} doc{company.documents.length !== 1 ? "s" : ""}
                        {pendingDocs > 0 && ` (${pendingDocs} en attente)`}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <p className="text-xs text-muted-foreground">{fmtDate(company.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${st.cls}`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <ChevronRight size={14} className="text-muted-foreground" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {nextCursor && (
        <div className="flex justify-end">
          <Link
            href={`${pathname}?status=${statusFilter}&cursor=${nextCursor}`}
            className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition"
          >
            Suivant →
          </Link>
        </div>
      )}

      {/* Confirm Verify */}
      <ConfirmDialog
        open={confirmVerifyOpen}
        onOpenChange={setConfirmVerifyOpen}
        title="Valider cette entreprise ?"
        description={`Vous allez valider ${selected?.name ?? ""}. Un email de confirmation sera envoyé au propriétaire.`}
        confirmLabel="Valider l'entreprise"
        variant="default"
        loading={actionLoading}
        onConfirm={handleVerify}
      />

      {/* Confirm Suspend */}
      <ConfirmDialog
        open={confirmSuspendOpen}
        onOpenChange={setConfirmSuspendOpen}
        title="Suspendre cette entreprise ?"
        description={`${selected?.name ?? ""} ne pourra plus publier d'offres tant qu'elle est suspendue. Cette action est réversible.`}
        confirmLabel="Suspendre"
        variant="warning"
        loading={actionLoading}
        onConfirm={handleSuspend}
      />

      {/* Detail Drawer */}
      <Sheet open={!!selected} onOpenChange={(o) => { if (!o) { setSelected(null); setShowRejectForm(false); setConfirmVerifyOpen(false); } }}>
        <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="pb-4 border-b border-border">
                <SheetTitle className="flex items-center gap-2">
                  <Building2 size={16} />
                  {selected.name}
                </SheetTitle>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_CONFIG[selected.status]?.cls ?? ""}`}>
                    {STATUS_CONFIG[selected.status]?.label ?? selected.status}
                  </span>
                  <span className="text-xs text-muted-foreground">{TYPE_LABELS[selected.type] ?? selected.type}</span>
                  {selected.country && <span className="text-xs text-muted-foreground">· {selected.country}</span>}
                </div>
              </SheetHeader>

              <div className="space-y-6 pt-4">
                {/* Owner info */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Propriétaire</p>
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-muted-foreground" />
                    <span className="text-sm text-foreground">{selected.owner?.name ?? "—"}</span>
                    <span className="text-xs text-muted-foreground">{selected.owner?.email ?? "—"}</span>
                  </div>
                </div>

                {/* Documents */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Documents ({selected.documents.length})</p>
                  {selected.documents.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aucun document soumis</p>
                  ) : (
                    <div className="space-y-2">
                      {selected.documents.map((doc) => (
                        <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/20">
                          <FileText size={16} className="text-muted-foreground shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">{DOC_TYPE_LABELS[doc.type] ?? doc.type}</p>
                            <p className="text-xs text-muted-foreground truncate">{doc.fileName}</p>
                          </div>
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-accent hover:underline shrink-0"
                          >
                            Voir <ExternalLink size={10} />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Rejection reason if any */}
                {selected.rejectionReason && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
                    <p className="text-xs font-medium text-red-700 dark:text-red-400 mb-1">Motif de refus précédent :</p>
                    <p className="text-sm text-red-600 dark:text-red-400">{selected.rejectionReason}</p>
                  </div>
                )}

                {/* Actions */}
                {actionError && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200">
                    <AlertCircle size={14} className="text-red-600 shrink-0" />
                    <p className="text-xs text-red-600">{actionError}</p>
                  </div>
                )}

                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Actions</p>

                  {selected.status === "UNDER_REVIEW" && (
                    <>
                      <button
                        onClick={() => setConfirmVerifyOpen(true)}
                        aria-label={`Valider l'entreprise ${selected.name}`}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
                      >
                        <CheckCircle2 size={15} />
                        Valider l&apos;entreprise
                      </button>

                      {!showRejectForm ? (
                        <button
                          onClick={() => setShowRejectForm(true)}
                          className="w-full flex items-center justify-center gap-2 py-2.5 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950/20 transition"
                        >
                          <XCircle size={15} />
                          Refuser
                        </button>
                      ) : (
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-foreground">Motif de refus (obligatoire)</label>
                          <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Expliquez pourquoi les documents sont insuffisants..."
                            rows={3}
                            className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent resize-none"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleReject()}
                              disabled={actionLoading || !rejectReason.trim()}
                              className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition disabled:opacity-60"
                            >
                              {actionLoading ? "..." : "Confirmer le refus"}
                            </button>
                            <button
                              onClick={() => { setShowRejectForm(false); setRejectReason(""); }}
                              className="px-3 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground"
                            >
                              Annuler
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {selected.status === "VERIFIED" && (
                    <button
                      onClick={() => setConfirmSuspendOpen(true)}
                      aria-label={`Suspendre l'entreprise ${selected.name}`}
                      className="w-full flex items-center justify-center gap-2 py-2.5 border border-orange-200 text-orange-600 rounded-lg text-sm font-medium hover:bg-orange-50 dark:hover:bg-orange-950/20 transition"
                    >
                      <Ban size={15} />
                      Suspendre
                    </button>
                  )}

                  {selected.status === "SUSPENDED" && (
                    <button
                      onClick={() => handleReactivate(selected.id)}
                      disabled={actionLoading}
                      className="w-full flex items-center justify-center gap-2 py-2.5 border border-emerald-200 text-emerald-600 rounded-lg text-sm font-medium hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition disabled:opacity-60"
                    >
                      <RefreshCw size={15} />
                      Réactiver
                    </button>
                  )}
                </div>

                {/* Audit trail */}
                {selected.auditLogs.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Historique</p>
                    <div className="space-y-2">
                      {selected.auditLogs.map((log) => (
                        <div key={log.id} className="flex items-start gap-2 text-xs">
                          <Clock size={12} className="text-muted-foreground mt-0.5 shrink-0" />
                          <div>
                            <span className="text-foreground font-medium">{log.action}</span>
                            <span className="text-muted-foreground"> par {log.actorName} · {fmtDate(log.createdAt)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
