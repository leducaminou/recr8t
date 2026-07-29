"use client";

import { useState } from "react";
import { X, Ban } from "lucide-react";

export const SUSPEND_REASONS = [
  "Contenu trompeur ou frauduleux",
  "Offre discriminatoire",
  "Coordonnées directes dans l'offre",
  "Contenu inapproprié ou offensant",
  "Entreprise non vérifiée",
  "Doublon ou spam",
  "Salaire irréaliste ou abusif",
  "Violation des conditions d'utilisation",
];

interface Props {
  jobTitle: string;
  onConfirm: (reason: string, customNote: string) => void;
  onCancel: () => void;
  loading?: boolean;
}

export function SuspendJobModal({ jobTitle, onConfirm, onCancel, loading }: Props) {
  const [selectedReason, setSelectedReason] = useState("");
  const [customNote, setCustomNote] = useState("");

  const canSubmit = selectedReason.trim().length > 0;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-background border border-border rounded-xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-950/40 flex items-center justify-center">
              <Ban size={15} className="text-red-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Suspendre l&apos;offre</p>
              <p className="text-xs text-muted-foreground truncate max-w-[240px]">{jobTitle}</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition"
          >
            <X size={14} />
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-foreground">
            Motif de suspension <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-1 gap-1.5">
            {SUSPEND_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedReason(r)}
                className={`text-left px-3 py-2 rounded-lg border text-xs transition ${
                  selectedReason === r
                    ? "border-red-400 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 font-medium"
                    : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">
            Note complémentaire <span className="text-muted-foreground font-normal">(optionnel)</span>
          </label>
          <textarea
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Précisions supplémentaires pour l'entreprise..."
            rows={2}
            className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-red-400 resize-none"
          />
        </div>

        {selectedReason && (
          <div className="p-2.5 rounded-lg bg-muted/40 border border-border">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Motif : </span>{selectedReason}
              {customNote && <span> — {customNote}</span>}
            </p>
          </div>
        )}

        <div className="flex gap-2 pt-1">
          <button
            onClick={onCancel}
            className="flex-1 py-2 text-sm border border-border rounded-lg text-muted-foreground hover:text-foreground transition"
          >
            Annuler
          </button>
          <button
            onClick={() => onConfirm(selectedReason, customNote)}
            disabled={!canSubmit || loading}
            className="flex-1 py-2 text-sm bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Ban size={13} />
            )}
            Suspendre
          </button>
        </div>
      </div>
    </div>
  );
}
