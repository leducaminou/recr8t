"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { CheckCircle, XCircle, Ban, RefreshCw, ChevronDown, ChevronUp, ExternalLink, Loader2 } from "lucide-react";
import { verifyCompany, rejectCompany, suspendCompany, reactivateCompany } from "@/actions/companies";

interface Document {
  type: string;
  status: string;
  fileName: string;
  fileUrl: string;
}

interface Company {
  id: string;
  name: string;
  slug: string;
  type: string;
  size: string | null;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
  owner: { email: string; name: string | null } | null;
  documents: Document[];
}

interface Props {
  companies: Company[];
  statusFilter: string;
  total: number;
  page: number;
  perPage: number;
}

const STATUS_TABS = [
  { value: "UNDER_REVIEW", label: "En révision" },
  { value: "VERIFIED", label: "Vérifiées" },
  { value: "REJECTED", label: "Refusées" },
  { value: "SUSPENDED", label: "Suspendues" },
  { value: "ALL", label: "Toutes" },
];

const STATUS_BADGES: Record<string, string> = {
  PENDING_EMAIL: "bg-gray-100 text-gray-700",
  PENDING_DOCS: "bg-yellow-100 text-yellow-700",
  UNDER_REVIEW: "bg-blue-100 text-blue-700",
  VERIFIED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  SUSPENDED: "bg-orange-100 text-orange-700",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING_EMAIL: "Email en attente",
  PENDING_DOCS: "Docs manquants",
  UNDER_REVIEW: "En révision",
  VERIFIED: "Vérifiée",
  REJECTED: "Refusée",
  SUSPENDED: "Suspendue",
};

export function AdminCompaniesClient({ companies, statusFilter, total, page, perPage }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});
  const [rejectOpen, setRejectOpen] = useState<string | null>(null);

  function setFilter(status: string) {
    startTransition(() => router.push(`${pathname}?status=${status}`));
  }

  function handleVerify(id: string) {
    startTransition(async () => {
      await verifyCompany(id);
      router.refresh();
    });
  }

  function handleReject(id: string) {
    const reason = rejectReason[id];
    if (!reason?.trim()) return;
    startTransition(async () => {
      await rejectCompany(id, reason);
      setRejectOpen(null);
      router.refresh();
    });
  }

  function handleSuspend(id: string) {
    if (!confirm("Suspendre cette entreprise ?")) return;
    startTransition(async () => {
      await suspendCompany(id);
      router.refresh();
    });
  }

  function handleReactivate(id: string) {
    startTransition(async () => {
      await reactivateCompany(id);
      router.refresh();
    });
  }

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-1 border-b">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
              statusFilter === tab.value
                ? "border-accent text-accent"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      {companies.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Aucune entreprise</div>
      ) : (
        <div className="space-y-3">
          {companies.map((company) => (
            <div key={company.id} className="rounded-lg border bg-card overflow-hidden">
              {/* Summary row */}
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-medium text-foreground">{company.name}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGES[company.status] ?? "bg-gray-100 text-gray-700"}`}>
                      {STATUS_LABELS[company.status] ?? company.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {company.owner?.email} · {company.type}
                    {company.size && ` · ${company.size}`}
                    · {new Date(company.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {company.status === "UNDER_REVIEW" && (
                    <>
                      <button onClick={() => handleVerify(company.id)} disabled={isPending}
                        title="Vérifier"
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 disabled:opacity-50">
                        {isPending ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={13} />}
                        Vérifier
                      </button>
                      <button onClick={() => setRejectOpen(rejectOpen === company.id ? null : company.id)} disabled={isPending}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 disabled:opacity-50">
                        <XCircle size={13} />
                        Refuser
                      </button>
                    </>
                  )}
                  {company.status === "VERIFIED" && (
                    <button onClick={() => handleSuspend(company.id)} disabled={isPending}
                      className="flex items-center gap-1 px-3 py-1.5 border rounded-lg text-xs text-muted-foreground hover:text-red-600 hover:border-red-300 disabled:opacity-50">
                      <Ban size={13} />
                      Suspendre
                    </button>
                  )}
                  {company.status === "SUSPENDED" && (
                    <button onClick={() => handleReactivate(company.id)} disabled={isPending}
                      className="flex items-center gap-1 px-3 py-1.5 border rounded-lg text-xs text-muted-foreground hover:text-green-600 hover:border-green-300 disabled:opacity-50">
                      <RefreshCw size={13} />
                      Réactiver
                    </button>
                  )}
                  <button onClick={() => setExpandedId(expandedId === company.id ? null : company.id)}
                    className="p-1.5 rounded hover:bg-muted text-muted-foreground transition">
                    {expandedId === company.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                </div>
              </div>

              {/* Reject form */}
              {rejectOpen === company.id && (
                <div className="px-5 pb-4 pt-0 border-t bg-red-50/50 dark:bg-red-950/10 space-y-2">
                  <label className="block text-xs text-muted-foreground">Motif de refus *</label>
                  <textarea
                    value={rejectReason[company.id] ?? ""}
                    onChange={(e) => setRejectReason((p) => ({ ...p, [company.id]: e.target.value }))}
                    rows={2}
                    className="w-full px-3 py-2 text-sm border rounded-lg bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-red-400 resize-none"
                    placeholder="Ex : RCCM expiré, document illisible..."
                  />
                  <div className="flex gap-2">
                    <button onClick={() => handleReject(company.id)} disabled={isPending || !rejectReason[company.id]?.trim()}
                      className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 disabled:opacity-50">
                      Confirmer le refus
                    </button>
                    <button onClick={() => setRejectOpen(null)} className="px-3 py-1.5 border rounded-lg text-xs text-muted-foreground hover:text-foreground">
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              {/* Documents panel */}
              {expandedId === company.id && (
                <div className="px-5 pb-4 pt-2 border-t bg-muted/20">
                  <h4 className="text-xs font-medium text-muted-foreground mb-3 uppercase">Documents</h4>
                  {company.documents.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Aucun document téléversé</p>
                  ) : (
                    <div className="space-y-2">
                      {company.documents.map((doc) => (
                        <div key={doc.type} className="flex items-center justify-between rounded-lg border bg-card px-3 py-2">
                          <div>
                            <p className="text-sm font-medium text-foreground">{doc.type}</p>
                            <p className="text-xs text-muted-foreground">{doc.fileName}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${doc.status === "APPROVED" ? "bg-green-100 text-green-700" : doc.status === "REJECTED" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
                              {doc.status}
                            </span>
                            <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"
                              className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-accent transition">
                              <ExternalLink size={13} />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-muted-foreground">{total} entreprise(s) au total</p>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => startTransition(() => router.push(`${pathname}?status=${statusFilter}&page=${p}`))}
                className={`px-3 py-1 rounded text-xs ${p === page ? "bg-accent text-accent-foreground" : "border text-muted-foreground hover:text-foreground"}`}>
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
