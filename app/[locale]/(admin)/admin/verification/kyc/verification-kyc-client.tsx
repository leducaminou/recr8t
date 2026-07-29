"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, User, FileText, ExternalLink, ChevronRight, AlertCircle, Search, X } from "lucide-react";
import { toast } from "react-toastify";
import { verifyCandidateKyc, rejectCandidateKyc } from "@/actions/candidates";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { ADMIN_STATUS_CONFIG } from "@/lib/admin/status-configs";
import { fmtDate } from "@/lib/admin/formatters";
import { cn } from "@/lib/utils";

const STATUS_TABS = [
  { value: "PENDING",       label: "En attente" },
  { value: "VERIFIED",      label: "Vérifiés" },
  { value: "REJECTED",      label: "Refusés" },
  { value: "NOT_SUBMITTED", label: "Non soumis" },
  { value: "ALL",           label: "Tous" },
];

interface Candidate {
  id: string; firstName: string; lastName: string; email: string; photo: string | null;
  country: string | null; city: string | null;
  kycStatus: string; kycRejectionReason: string | null; createdAt: string;
  documents: { id: string; type: string; status: string; fileName: string; fileUrl: string; uploadedAt: string }[];
}

interface Props {
  candidates: Candidate[]; statusFilter: string;
  countMap: Record<string, number>; nextCursor: string | null;
}

export function VerificationKycClient({ candidates, statusFilter, countMap, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmVerifyOpen, setConfirmVerifyOpen] = useState(false);
  const [confirmRejectOpen, setConfirmRejectOpen] = useState(false);

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter((c) => {
      const fullName = [c.firstName, c.lastName].filter(Boolean).join(" ").toLowerCase();
      return (
        fullName.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.country ?? "").toLowerCase().includes(q) ||
        (c.city ?? "").toLowerCase().includes(q)
      );
    });
  }, [candidates, search]);

  function setFilter(status: string) {
    startTransition(() => router.push(`${pathname}?status=${status}`));
  }

  async function handleVerify() {
    if (!selected) return;
    setActionLoading(true);
    try {
      const res = await verifyCandidateKyc(selected.id);
      if (!res.success) {
        toast.error(res.error ?? "Erreur lors de la validation");
        return;
      }
      toast.success(`KYC validé — ${[selected.firstName, selected.lastName].filter(Boolean).join(" ") || selected.email} recevra un email de confirmation`);
      setSelected(null);
      setConfirmVerifyOpen(false);
      router.refresh();
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReject() {
    if (!selected) return;
    if (!rejectReason.trim()) {
      toast.error("Le motif de refus est obligatoire");
      return;
    }
    setActionLoading(true);
    try {
      const res = await rejectCandidateKyc(selected.id, rejectReason);
      if (!res.success) {
        toast.error(res.error ?? "Erreur lors du refus");
        return;
      }
      toast.success(`KYC refusé — un email a été envoyé au candidat`);
      setSelected(null);
      setShowRejectForm(false);
      setRejectReason("");
      setConfirmRejectOpen(false);
      router.refresh();
    } finally {
      setActionLoading(false);
    }
  }

  const pendingCount = countMap["PENDING"] ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Vérification KYC</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {pendingCount > 0
            ? <span className="text-amber-600 font-medium">{pendingCount} candidat{pendingCount !== 1 ? "s" : ""} en attente</span>
            : "Aucun KYC en attente"}
        </p>
      </div>

      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {STATUS_TABS.map((tab) => {
          const count = countMap[tab.value];
          return (
            <button key={tab.value} onClick={() => setFilter(tab.value)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-colors",
                statusFilter === tab.value ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground"
              )}>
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
          placeholder="Nom, email, pays…"
          className="flex-1 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
        />
        {search && (
          <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground">
            <X size={13} />
          </button>
        )}
      </div>

      {filteredCandidates.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="w-6 h-6" />}
          title={search ? "Aucun résultat" : statusFilter === "PENDING" ? "File d'attente vide" : "Aucun candidat dans ce statut"}
          description={search ? `Aucun candidat trouvé pour "${search}"` : statusFilter === "PENDING"
            ? "Tous les KYC ont été traités. Revenez plus tard."
            : "Essayez de modifier le filtre de statut."}
          variant={search ? "filtered" : statusFilter === "PENDING" ? "success" : "filtered"}
        />
      ) : (
        <div className="rounded-xl border border-border overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Candidat</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Localisation</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Documents</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden xl:table-cell">Soumis le</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Statut KYC</th>
                <th className="px-4 py-3 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredCandidates.map((c) => {
                const st = ADMIN_STATUS_CONFIG[c.kycStatus] ?? ADMIN_STATUS_CONFIG["NOT_SUBMITTED"];
                const fullName = [c.firstName, c.lastName].filter(Boolean).join(" ") || c.email;
                return (
                  <tr key={c.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Voir détails KYC de ${fullName}`}
                    onClick={() => { setSelected(c); setShowRejectForm(false); }}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(c); setShowRejectForm(false); } }}
                    className={cn("hover:bg-muted/20 transition-colors cursor-pointer",
                      selected?.id === c.id && "bg-accent/5")}>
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
                      <p className="text-sm text-muted-foreground">{[c.city, c.country].filter(Boolean).join(", ") || "—"}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className={cn("text-xs font-medium", c.documents.length > 0 ? "text-foreground" : "text-muted-foreground")}>
                        {c.documents.length} doc{c.documents.length !== 1 ? "s" : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <p className="text-xs text-muted-foreground">{fmtDate(c.createdAt)}</p>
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

      {/* Detail Sheet */}
      <Sheet open={!!selected} onOpenChange={(o) => { if (!o) { setSelected(null); setShowRejectForm(false); } }}>
        <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="pb-4 border-b border-border">
                <SheetTitle className="flex items-center gap-2">
                  <User size={16} />
                  {[selected.firstName, selected.lastName].filter(Boolean).join(" ") || selected.email}
                </SheetTitle>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${ADMIN_STATUS_CONFIG[selected.kycStatus]?.cls ?? ""}`}>
                    {ADMIN_STATUS_CONFIG[selected.kycStatus]?.label ?? selected.kycStatus}
                  </span>
                  <span className="text-xs text-muted-foreground">{selected.email}</span>
                </div>
              </SheetHeader>

              <div className="space-y-6 pt-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                    Documents KYC ({selected.documents.length})
                  </p>
                  {selected.documents.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aucun document soumis</p>
                  ) : (
                    <div className="space-y-2">
                      {selected.documents.map((doc) => (
                        <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/20">
                          <FileText size={16} className="text-muted-foreground shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">{doc.type}</p>
                            <p className="text-xs text-muted-foreground truncate">{doc.fileName}</p>
                          </div>
                          <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-accent hover:underline shrink-0">
                            Voir <ExternalLink size={10} />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {selected.kycRejectionReason && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
                    <p className="text-xs font-medium text-red-700 dark:text-red-400 mb-1">Motif de refus précédent :</p>
                    <p className="text-sm text-red-600 dark:text-red-400">{selected.kycRejectionReason}</p>
                  </div>
                )}

                {selected.kycStatus === "PENDING" && (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Actions</p>

                    <button
                      onClick={() => setConfirmVerifyOpen(true)}
                      aria-label={`Valider le KYC de ${[selected.firstName, selected.lastName].filter(Boolean).join(" ")}`}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition">
                      <ShieldCheck size={15} />
                      Valider le KYC
                    </button>

                    {!showRejectForm ? (
                      <button
                        onClick={() => setShowRejectForm(true)}
                        aria-label={`Refuser le KYC de ${[selected.firstName, selected.lastName].filter(Boolean).join(" ")}`}
                        className="w-full flex items-center justify-center gap-2 py-2.5 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950/20 transition">
                        Refuser
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-foreground">
                          Motif de refus <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Document illisible, CNI expirée, photo non conforme..."
                          rows={3}
                          className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent resize-none"
                        />
                        {rejectReason.trim().length > 0 && rejectReason.trim().length < 10 && (
                          <p className="text-xs text-amber-600 flex items-center gap-1">
                            <AlertCircle size={11} /> Au moins 10 caractères requis
                          </p>
                        )}
                        <div className="flex gap-2">
                          <button
                            onClick={() => setConfirmRejectOpen(true)}
                            disabled={!rejectReason.trim() || rejectReason.trim().length < 10}
                            className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition disabled:opacity-60">
                            Confirmer le refus
                          </button>
                          <button
                            onClick={() => { setShowRejectForm(false); setRejectReason(""); }}
                            className="px-3 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground">
                            Annuler
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Confirm Verify Dialog */}
      <ConfirmDialog
        open={confirmVerifyOpen}
        onOpenChange={setConfirmVerifyOpen}
        title="Valider le KYC ?"
        description={`Vous allez valider l'identité de ${selected ? [selected.firstName, selected.lastName].filter(Boolean).join(" ") || selected.email : ""}. Un email de confirmation lui sera envoyé automatiquement.`}
        confirmLabel="Valider le KYC"
        variant="default"
        loading={actionLoading}
        onConfirm={handleVerify}
      />

      {/* Confirm Reject Dialog */}
      <ConfirmDialog
        open={confirmRejectOpen}
        onOpenChange={setConfirmRejectOpen}
        title="Refuser le KYC ?"
        description={`Vous allez refuser le KYC de ${selected ? [selected.firstName, selected.lastName].filter(Boolean).join(" ") || selected.email : ""}. Un email leur sera envoyé avec le motif : "${rejectReason}".`}
        confirmLabel="Confirmer le refus"
        variant="destructive"
        loading={actionLoading}
        onConfirm={handleReject}
      />
    </div>
  );
}
