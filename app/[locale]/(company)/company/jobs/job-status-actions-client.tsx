"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { publishJob, closeJob, renewJob } from "@/actions/jobs";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "react-toastify";
import { CheckCircle, XCircle, RefreshCw, Loader2, Send } from "lucide-react";

interface Props {
  jobId: string;
  status: string;
  locale: string;
  size?: "default" | "sm";
}

export function JobStatusActionsClient({ jobId, status, locale, size = "default" }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function handlePublish() {
    setLoading("publish");
    const result = await publishJob(jobId);
    setLoading(null);
    if (!result.success) {
      toast.error(result.error ?? "Erreur lors de la publication");
      return;
    }
    toast.success("Offre publiée avec succès !");
    startTransition(() => router.refresh());
  }

  async function handleClose() {
    setLoading("close");
    const result = await closeJob(jobId);
    setLoading(null);
    if (!result.success) {
      toast.error(result.error ?? "Erreur lors de la clôture");
      return;
    }
    toast.success("Offre clôturée");
    startTransition(() => router.refresh());
  }

  async function handleRenew() {
    setLoading("renew");
    const result = await renewJob(jobId);
    setLoading(null);
    if (!result.success) {
      toast.error(result.error ?? "Erreur lors du renouvellement");
      return;
    }
    toast.success("Offre republiée pour 60 jours !");
    startTransition(() => router.refresh());
  }

  const btnSize = size === "sm" ? "sm" : "default";
  const isLoading = loading !== null;

  return (
    <div className="flex items-center gap-2">
      {/* DRAFT → Publish */}
      {status === "DRAFT" && (
        <Button
          size={btnSize}
          onClick={handlePublish}
          disabled={isLoading}
          className="bg-accent text-accent-foreground hover:bg-accent/90"
        >
          {loading === "publish" ? (
            <><Loader2 size={14} className="animate-spin mr-1.5" />Publication…</>
          ) : (
            <><Send size={14} className="mr-1.5" />Publier</>
          )}
        </Button>
      )}

      {/* PUBLISHED → Close */}
      {status === "PUBLISHED" && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size={btnSize} variant="outline" disabled={isLoading} className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-950">
              {loading === "close" ? (
                <><Loader2 size={14} className="animate-spin mr-1.5" />Clôture…</>
              ) : (
                <><XCircle size={14} className="mr-1.5" />Clôturer</>
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clôturer cette offre ?</AlertDialogTitle>
              <AlertDialogDescription>
                L'offre ne sera plus visible par les candidats. Vous pourrez la renouveler ultérieurement.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction onClick={handleClose} className="bg-amber-600 text-white hover:bg-amber-700">
                Clôturer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {/* EXPIRED / CLOSED → Renew */}
      {(status === "EXPIRED" || status === "CLOSED") && (
        <Button
          size={btnSize}
          onClick={handleRenew}
          disabled={isLoading}
          className="bg-accent text-accent-foreground hover:bg-accent/90"
        >
          {loading === "renew" ? (
            <><Loader2 size={14} className="animate-spin mr-1.5" />Renouvellement…</>
          ) : (
            <><RefreshCw size={14} className="mr-1.5" />Renouveler</>
          )}
        </Button>
      )}
    </div>
  );
}
