"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban, RefreshCw, ShieldAlert, ExternalLink } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import { suspendJob, restoreJob } from "@/actions/admin";
import { SuspendJobModal } from "@/components/admin/suspend-job-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

interface Props {
  jobId: string;
  jobTitle: string;
  jobStatus: string;
  locale: string;
}

export function AdminJobActionsClient({ jobId, jobTitle, jobStatus, locale }: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSuspend(reason: string, customNote: string) {
    setLoading(true);
    try {
      const res = await suspendJob(jobId, reason, customNote || undefined);
      if (!res.success) { toast.error(res.error ?? "Erreur"); return; }
      toast.success("Offre suspendue");
      setShowSuspendModal(false);
      startTransition(() => router.refresh());
    } catch {
      toast.error("Erreur lors de la suspension");
    } finally {
      setLoading(false);
    }
  }

  async function handleRestore() {
    setLoading(true);
    try {
      await restoreJob(jobId);
      toast.success("Offre restaurée");
      setShowRestoreConfirm(false);
      startTransition(() => router.refresh());
    } catch {
      toast.error("Erreur lors de la restauration");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <ShieldAlert size={15} className="text-amber-500" />
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions admin</p>
        </div>

        <Link
          href={`/${locale}/admin/jobs`}
          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-accent transition"
        >
          <ExternalLink size={12} />
          Voir dans la modération
        </Link>

        {jobStatus === "PUBLISHED" && (
          <button
            onClick={() => setShowSuspendModal(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950/20 transition"
          >
            <Ban size={14} />
            Suspendre cette offre
          </button>
        )}

        {jobStatus === "SUSPENDED" && (
          <>
            <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
              <p className="text-xs font-medium text-red-600 dark:text-red-400">Cette offre est suspendue</p>
            </div>
            <button
              onClick={() => setShowRestoreConfirm(true)}
              className="w-full flex items-center justify-center gap-2 py-2.5 border border-emerald-200 text-emerald-600 rounded-lg text-sm font-medium hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition"
            >
              <RefreshCw size={14} />
              Restaurer l&apos;offre
            </button>
          </>
        )}

        {jobStatus !== "PUBLISHED" && jobStatus !== "SUSPENDED" && (
          <p className="text-xs text-muted-foreground text-center">Statut : {jobStatus}</p>
        )}
      </div>

      {showSuspendModal && (
        <SuspendJobModal
          jobTitle={jobTitle}
          onConfirm={handleSuspend}
          onCancel={() => setShowSuspendModal(false)}
          loading={loading}
        />
      )}

      <ConfirmDialog
        open={showRestoreConfirm}
        onOpenChange={(o) => { if (!o) setShowRestoreConfirm(false); }}
        title="Restaurer cette offre ?"
        description={`"${jobTitle}" sera remise en statut Publiée.`}
        confirmLabel="Restaurer"
        variant="default"
        loading={loading}
        onConfirm={handleRestore}
      />
    </>
  );
}
