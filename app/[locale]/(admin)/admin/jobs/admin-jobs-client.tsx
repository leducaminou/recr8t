"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Ban, RefreshCw, ExternalLink, Loader2, Briefcase, Search, X } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import { suspendJob, restoreJob } from "@/actions/admin";
import { SuspendJobModal } from "@/components/admin/suspend-job-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

interface Job {
  id: string;
  title: string;
  slug: string;
  status: string;
  company: { name: string };
  jobCategory: { name: string };
  country: { name: string };
  publishedAt: Date | string | null;
  viewCount: number;
  applicationsCount: number;
}

interface Props {
  jobs: Job[];
}

const STATUS_TABS = [
  { value: "ALL", label: "Toutes" },
  { value: "PUBLISHED", label: "Publiées" },
  { value: "SUSPENDED", label: "Suspendues" },
  { value: "CLOSED", label: "Clôturées" },
  { value: "EXPIRED", label: "Expirées" },
];

const STATUS_BADGES: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  PUBLISHED: "bg-green-100 text-green-700",
  CLOSED: "bg-blue-100 text-blue-700",
  EXPIRED: "bg-orange-100 text-orange-700",
  SUSPENDED: "bg-red-100 text-red-700",
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Brouillon", PUBLISHED: "Publiée", CLOSED: "Clôturée",
  EXPIRED: "Expirée", SUSPENDED: "Suspendue",
};

export function AdminJobsClient({ jobs }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [suspendTarget, setSuspendTarget] = useState<Job | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<Job | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const filtered = useMemo(() => {
    let items = statusFilter === "ALL" ? jobs : jobs.filter((j) => j.status === statusFilter);
    const q = search.trim().toLowerCase();
    if (q) {
      items = items.filter((j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.name.toLowerCase().includes(q) ||
        j.jobCategory.name.toLowerCase().includes(q) ||
        j.country.name.toLowerCase().includes(q)
      );
    }
    return items;
  }, [jobs, statusFilter, search]);

  async function handleSuspend(reason: string, customNote: string) {
    if (!suspendTarget) return;
    setActionLoading(true);
    try {
      const res = await suspendJob(suspendTarget.id, reason, customNote || undefined);
      if (!res.success) { toast.error(res.error ?? "Erreur"); return; }
      toast.success(`"${suspendTarget.title}" suspendue`);
      setSuspendTarget(null);
      startTransition(() => router.refresh());
    } catch {
      toast.error("Erreur lors de la suspension");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleRestore() {
    if (!restoreTarget) return;
    setActionLoading(true);
    try {
      await restoreJob(restoreTarget.id);
      toast.success(`"${restoreTarget.title}" restaurée`);
      setRestoreTarget(null);
      startTransition(() => router.refresh());
    } catch {
      toast.error("Erreur lors de la restauration");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-1 border-b overflow-x-auto">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition ${
              statusFilter === tab.value
                ? "border-accent text-accent"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search bar */}
      <div className="flex items-center gap-2 border border-border rounded-lg px-3 py-2 bg-background max-w-sm">
        <Search size={14} className="text-muted-foreground shrink-0" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Titre, entreprise, pays…"
          className="flex-1 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
        />
        {search && (
          <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground">
            <X size={13} />
          </button>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center text-sm text-muted-foreground">
          {search ? "Aucun résultat pour cette recherche" : "Aucune offre dans cette catégorie"}
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Offre</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Entreprise</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Catégorie</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Pays</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Vues</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Candidatures</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Statut</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((job) => (
                <tr key={job.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-md bg-accent/10 flex items-center justify-center shrink-0">
                        <Briefcase size={13} className="text-accent" />
                      </div>
                      <span className="font-medium text-foreground line-clamp-1">{job.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{job.company.name}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">{job.jobCategory.name}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{job.country.name}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground hidden sm:table-cell">{job.viewCount}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground hidden sm:table-cell">{job.applicationsCount}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGES[job.status] ?? "bg-gray-100 text-gray-700"}`}>
                      {STATUS_LABELS[job.status] ?? job.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/fr/jobs/${job.slug}`}
                        target="_blank"
                        className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-accent transition"
                        title="Voir l'offre"
                      >
                        <ExternalLink size={13} />
                      </Link>

                      {job.status === "PUBLISHED" && (
                        <button
                          onClick={() => setSuspendTarget(job)}
                          disabled={isPending}
                          title="Suspendre"
                          className="p-1.5 rounded hover:bg-red-50 text-muted-foreground hover:text-red-600 transition disabled:opacity-50"
                        >
                          {isPending ? <Loader2 size={13} className="animate-spin" /> : <Ban size={13} />}
                        </button>
                      )}

                      {job.status === "SUSPENDED" && (
                        <button
                          onClick={() => setRestoreTarget(job)}
                          disabled={isPending}
                          title="Restaurer"
                          className="p-1.5 rounded hover:bg-green-50 text-muted-foreground hover:text-green-600 transition disabled:opacity-50"
                        >
                          {isPending ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">{filtered.length} offre(s) affichée(s)</p>

      {/* Suspend modal */}
      {suspendTarget && (
        <SuspendJobModal
          jobTitle={suspendTarget.title}
          onConfirm={handleSuspend}
          onCancel={() => setSuspendTarget(null)}
          loading={actionLoading}
        />
      )}

      {/* Restore confirm */}
      <ConfirmDialog
        open={!!restoreTarget}
        onOpenChange={(o) => { if (!o) setRestoreTarget(null); }}
        title="Restaurer cette offre ?"
        description={`"${restoreTarget?.title ?? ""}" sera remise en statut Publiée et redeviendra visible.`}
        confirmLabel="Restaurer"
        variant="default"
        loading={actionLoading}
        onConfirm={handleRestore}
      />
    </div>
  );
}
