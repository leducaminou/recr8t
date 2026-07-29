"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart, Send, CheckCircle2, Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "react-toastify";

interface Props {
  jobId: string;
  jobSlug: string;
  jobTitle: string;
  companyName: string;
  locale: string;
  isLoggedIn: boolean;
  hasAlreadyApplied: boolean;
  applicationId?: string | null;
  isFavorite: boolean;
  candidateId: string | null;
}

export function ApplyButtonClient({
  jobId, jobSlug, jobTitle, companyName, locale,
  isLoggedIn, hasAlreadyApplied, applicationId, isFavorite: initialFavorite, candidateId,
}: Props) {
  const router = useRouter();
  const [isPendingFav, startFavTransition] = useTransition();
  const [isFav, setIsFav] = useState(initialFavorite);

  async function toggleFavorite() {
    if (!isLoggedIn) {
      router.push(`/${locale}/login?callbackUrl=/${locale}/jobs`);
      return;
    }
    if (!candidateId) {
      toast.error("Vous devez compléter votre profil candidat.");
      return;
    }

    const optimistic = !isFav;
    setIsFav(optimistic);

    startFavTransition(async () => {
      try {
        const res = await fetch("/api/candidate/favorites/toggle", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobId }),
        });
        if (!res.ok) throw new Error();
        const { saved } = await res.json();
        setIsFav(saved);
        toast.success(saved ? "Offre sauvegardée" : "Offre retirée des favoris");
      } catch {
        setIsFav(!optimistic);
        toast.error("Une erreur est survenue.");
      }
    });
  }

  function handleApply() {
    if (!isLoggedIn) {
      router.push(`/${locale}/login?callbackUrl=/${locale}/jobs/${jobSlug}/apply`);
      return;
    }
    router.push(`/${locale}/jobs/${jobSlug}/apply`);
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <div>
        <p className="text-xs text-muted-foreground mb-0.5">Postuler pour</p>
        <p className="text-sm font-semibold text-foreground line-clamp-1">{jobTitle}</p>
        <p className="text-xs text-muted-foreground">{companyName}</p>
      </div>

      {hasAlreadyApplied ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Candidature envoyée</p>
              <p className="text-[11px] text-emerald-600/80 dark:text-emerald-500">Suivez son avancement dans votre espace.</p>
            </div>
          </div>
          {applicationId && (
            <button
              onClick={() => router.push(`/${locale}/candidate/applications/${applicationId}`)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border bg-card text-sm font-medium text-muted-foreground hover:border-accent/40 hover:text-accent transition-all"
            >
              Voir ma candidature
            </button>
          )}
        </div>
      ) : !isLoggedIn ? (
        <Button
          className="w-full bg-accent text-accent-foreground hover:bg-accent/90 gap-2"
          onClick={handleApply}
        >
          <LogIn size={15} />
          Se connecter pour postuler
        </Button>
      ) : (
        <Button
          className="w-full bg-accent text-accent-foreground hover:bg-accent/90 gap-2"
          onClick={handleApply}
        >
          <Send size={15} />
          Postuler maintenant
        </Button>
      )}

      <button
        onClick={toggleFavorite}
        disabled={isPendingFav}
        className={cn(
          "w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium transition-all",
          isFav
            ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-800 dark:bg-red-950 dark:text-red-400"
            : "border-border bg-card text-muted-foreground hover:border-accent/40 hover:text-accent"
        )}
      >
        {isPendingFav ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <Heart size={14} className={isFav ? "fill-current" : ""} />
        )}
        {isFav ? "Sauvegardé" : "Sauvegarder l'offre"}
      </button>

      <p className="text-[11px] text-muted-foreground text-center">
        Candidature traitée uniquement via Recr8t
      </p>
    </div>
  );
}
