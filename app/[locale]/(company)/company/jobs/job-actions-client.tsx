"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { closeJob, renewJob } from "@/actions/jobs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Eye, Users, RefreshCw, XCircle, Edit, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

interface Props {
  jobId: string;
  status: string;
  locale: string;
  canEdit: boolean;
}

export function JobActionsClient({ jobId, status, locale, canEdit }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [, startTransition] = useTransition();

  async function handleClose() {
    setLoading(true);
    const result = await closeJob(jobId);
    setLoading(false);
    if (!result.success) {
      toast.error(result.error ?? "Erreur lors de la clôture");
      return;
    }
    toast.success("Offre clôturée");
    startTransition(() => router.refresh());
  }

  async function handleRenew() {
    setLoading(true);
    const result = await renewJob(jobId);
    setLoading(false);
    if (!result.success) {
      toast.error(result.error ?? "Erreur lors du renouvellement");
      return;
    }
    toast.success("Offre republiée pour 60 jours !");
    startTransition(() => router.refresh());
  }

  return (
    <>
      <AlertDialog open={confirmClose} onOpenChange={setConfirmClose}>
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

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
            disabled={loading}
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <MoreHorizontal size={14} />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem asChild>
            <Link href={`/${locale}/company/jobs/${jobId}`}>
              <Eye size={14} className="mr-2" />
              Voir le détail
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/${locale}/company/jobs/${jobId}/applications`}>
              <Users size={14} className="mr-2" />
              Candidatures
            </Link>
          </DropdownMenuItem>

          {canEdit && (
            <>
              <DropdownMenuSeparator />
              {status === "PUBLISHED" && (
                <DropdownMenuItem
                  onClick={() => setConfirmClose(true)}
                  className="text-amber-600 focus:text-amber-600"
                >
                  <XCircle size={14} className="mr-2" />
                  Clôturer
                </DropdownMenuItem>
              )}
              {(status === "EXPIRED" || status === "CLOSED") && (
                <DropdownMenuItem onClick={handleRenew} className="text-accent focus:text-accent">
                  <RefreshCw size={14} className="mr-2" />
                  Renouveler
                </DropdownMenuItem>
              )}
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
