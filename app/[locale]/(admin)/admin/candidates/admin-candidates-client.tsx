"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { CheckCircle, XCircle, ChevronDown, ChevronUp, ExternalLink, Loader2, Award } from "lucide-react";
import { verifyCandidateKyc, rejectCandidateKyc, awardTopCandidateBadge } from "@/actions/candidates";

interface KycDoc {
  type: string;
  status: string;
  fileName: string;
  fileUrl: string;
}

interface Candidate {
  id: string;
  firstName: string | null;
  lastName: string | null;
  kycStatus: string;
  kycRejectedReason: string | null;
  completenessScore: number;
  createdAt: string;
  user: { email: string; name: string | null };
  kycDocuments: KycDoc[];
  badges: string[];
}

interface Props {
  candidates: Candidate[];
  statusFilter: string;
  total: number;
  page: number;
  perPage: number;
}

const STATUS_TABS = [
  { value: "PENDING", label: "En attente" },
  { value: "VERIFIED", label: "Vérifiés" },
  { value: "REJECTED", label: "Refusés" },
  { value: "NOT_SUBMITTED", label: "Non soumis" },
  { value: "ALL", label: "Tous" },
];

const STATUS_BADGES: Record<string, string> = {
  NOT_SUBMITTED: "bg-gray-100 text-gray-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  VERIFIED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
};

const STATUS_LABELS: Record<string, string> = {
  NOT_SUBMITTED: "Non soumis",
  PENDING: "En attente",
  VERIFIED: "Vérifié",
  REJECTED: "Refusé",
};

const BADGE_LABELS: Record<string, { label: string; color: string }> = {
  PROFILE_COMPLETE: { label: "Profil Complet", color: "bg-green-100 text-green-700" },
  CV_VERIFIED: { label: "CV Vérifié", color: "bg-blue-100 text-blue-700" },
  TOP_CANDIDATE: { label: "Top Candidat", color: "bg-yellow-100 text-yellow-800" },
};

export function AdminCandidatesClient({ candidates, statusFilter, total, page, perPage }: Props) {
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
      await verifyCandidateKyc(id);
      router.refresh();
    });
  }

  function handleReject(id: string) {
    const reason = rejectReason[id];
    if (!reason?.trim()) return;
    startTransition(async () => {
      await rejectCandidateKyc(id, reason);
      setRejectOpen(null);
      router.refresh();
    });
  }

  function handleAwardTop(id: string) {
    startTransition(async () => {
      await awardTopCandidateBadge(id);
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
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${statusFilter === tab.value ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {candidates.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Aucun candidat</div>
      ) : (
        <div className="space-y-3">
          {candidates.map((c) => {
            const displayName = [c.firstName, c.lastName].filter(Boolean).join(" ") || c.user.email;
            return (
              <div key={c.id} className="rounded-lg border bg-card overflow-hidden">
                {/* Row */}
                <div className="flex items-center gap-4 px-5 py-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <p className="font-medium text-foreground">{displayName}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGES[c.kycStatus] ?? "bg-gray-100 text-gray-700"}`}>
                        {STATUS_LABELS[c.kycStatus] ?? c.kycStatus}
                      </span>
                      {c.badges.map((b) => {
                        const conf = BADGE_LABELS[b];
                        return conf ? (
                          <span key={b} className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${conf.color}`}>
                            <Award size={9} />{conf.label}
                          </span>
                        ) : null;
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {c.user.email} · Score {c.completenessScore}% · {new Date(c.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {c.kycStatus === "PENDING" && (
                      <>
                        <button onClick={() => handleVerify(c.id)} disabled={isPending}
                          className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 disabled:opacity-50">
                          {isPending ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={13} />}
                          Vérifier
                        </button>
                        <button onClick={() => setRejectOpen(rejectOpen === c.id ? null : c.id)} disabled={isPending}
                          className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 disabled:opacity-50">
                          <XCircle size={13} />
                          Refuser
                        </button>
                      </>
                    )}
                    {c.kycStatus === "VERIFIED" && !c.badges.includes("TOP_CANDIDATE") && (
                      <button onClick={() => handleAwardTop(c.id)} disabled={isPending}
                        className="flex items-center gap-1 px-3 py-1.5 border rounded-lg text-xs text-muted-foreground hover:text-yellow-600 hover:border-yellow-300 disabled:opacity-50">
                        <Award size={13} />
                        Top Candidat
                      </button>
                    )}
                    <button onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground transition">
                      {expandedId === c.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                </div>

                {/* Reject form */}
                {rejectOpen === c.id && (
                  <div className="px-5 pb-4 pt-0 border-t bg-red-50/50 dark:bg-red-950/10 space-y-2">
                    <label className="block text-xs text-muted-foreground">Motif de refus *</label>
                    <textarea
                      value={rejectReason[c.id] ?? ""}
                      onChange={(e) => setRejectReason((p) => ({ ...p, [c.id]: e.target.value }))}
                      rows={2}
                      className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-1 focus:ring-red-400 resize-none"
                      placeholder="Ex : Document illisible, expiré..."
                    />
                    <div className="flex gap-2">
                      <button onClick={() => handleReject(c.id)} disabled={isPending || !rejectReason[c.id]?.trim()}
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
                {expandedId === c.id && (
                  <div className="px-5 pb-4 pt-2 border-t bg-muted/20">
                    <h4 className="text-xs font-medium text-muted-foreground mb-3 uppercase">Documents KYC</h4>
                    {c.kycDocuments.length === 0 ? (
                      <p className="text-xs text-muted-foreground">Aucun document soumis</p>
                    ) : (
                      <div className="space-y-2">
                        {c.kycDocuments.map((doc) => (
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
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-muted-foreground">{total} candidat(s) au total</p>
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
