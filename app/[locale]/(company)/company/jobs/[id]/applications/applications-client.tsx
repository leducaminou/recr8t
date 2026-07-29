"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateApplicationStatus } from "@/actions/applications";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "react-toastify";

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  SUBMITTED:   { label: "Soumise",         color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
  SHORTLISTED: { label: "Présélectionnée", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400" },
  INTERVIEW:   { label: "Entretien",       color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" },
  REJECTED:    { label: "Refusée",         color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" },
  HIRED:       { label: "Recruté(e)",      color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" },
};

const NEXT_STATUSES: Record<string, { value: string; label: string }[]> = {
  SUBMITTED: [
    { value: "SHORTLISTED", label: "Présélectionner" },
    { value: "REJECTED", label: "Refuser" },
  ],
  SHORTLISTED: [
    { value: "INTERVIEW", label: "Inviter en entretien" },
    { value: "REJECTED", label: "Refuser" },
  ],
  INTERVIEW: [
    { value: "HIRED", label: "Recruter" },
    { value: "REJECTED", label: "Refuser" },
  ],
};

type ApplicationStatus = "SUBMITTED" | "SHORTLISTED" | "INTERVIEW" | "REJECTED" | "HIRED";
type MutableStatus = "SHORTLISTED" | "INTERVIEW" | "REJECTED" | "HIRED";

interface Application {
  id: string;
  status: string;
  submittedAt: Date;
  score: number | null;
  candidate: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    photo: string | null;
    title: string | null;
    skills: { skill: { name: string } }[];
  };
  resumeVersion: { label: string | null; versionNumber: number };
  answers: { id: string; question: { text: string }; answer: string }[];
}

interface Props {
  applications: Application[];
  canManage: boolean;
  locale: string;
}

export function ApplicationsClient({ applications, canManage, locale }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<Application | null>(null);
  const [newStatus, setNewStatus] = useState<MutableStatus | "">("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [, startTransition] = useTransition();

  async function handleStatusChange() {
    if (!selected || !newStatus) return;
    // Type-safe validation
    const validMutableStatuses: MutableStatus[] = ["SHORTLISTED", "INTERVIEW", "REJECTED", "HIRED"];
    if (!validMutableStatuses.includes(newStatus as MutableStatus)) return;

    setLoading(true);
    const res = await updateApplicationStatus(selected.id, newStatus as MutableStatus, note);
    setLoading(false);
    if (!res.success) {
      toast.error(res.error ?? "Erreur lors de la mise à jour");
      return;
    }
    const statusLabel = STATUS_CONFIG[newStatus]?.label ?? newStatus;
    const candidateName = `${selected.candidate.firstName ?? ""} ${selected.candidate.lastName ?? ""}`.trim();
    toast.success(`${candidateName} → ${statusLabel}`);
    setSelected(null);
    setNewStatus("");
    setNote("");
    startTransition(() => router.refresh());
  }

  return (
    <>
      {applications.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground text-sm">
          Aucune candidature reçue pour cette offre.
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Candidat</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Score</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {applications.map((app) => {
                const st = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.SUBMITTED;
                const initials = `${app.candidate.firstName?.[0] ?? ""}${app.candidate.lastName?.[0] ?? ""}`.toUpperCase();
                return (
                  <tr
                    key={app.id}
                    className="hover:bg-muted/20 transition-colors cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Voir candidature de ${app.candidate.firstName} ${app.candidate.lastName}`}
                    onKeyDown={(e) => e.key === "Enter" && (setSelected(app), setNewStatus(""), setNote(""))}
                    onClick={() => { setSelected(app); setNewStatus(""); setNote(""); }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={app.candidate.photo ?? undefined} />
                          <AvatarFallback className="text-xs bg-accent/10 text-accent">{initials}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {app.candidate.firstName} {app.candidate.lastName}
                          </p>
                          {app.candidate.title && (
                            <p className="text-xs text-muted-foreground">{app.candidate.title}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center hidden md:table-cell">
                      {app.score !== null ? (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                          app.score >= 70 ? "bg-emerald-100 text-emerald-700" :
                          app.score >= 40 ? "bg-amber-100 text-amber-700" :
                          "bg-gray-100 text-gray-600"
                        }`}>
                          {app.score}%
                        </span>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <p className="text-sm text-muted-foreground">
                        {new Date(app.submittedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${st.color}`}>
                        {st.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Drawer détail */}
      <Sheet open={!!selected} onOpenChange={(o) => { if (!o) setSelected(null); }}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="mb-6">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={selected.candidate.photo ?? undefined} />
                    <AvatarFallback className="bg-accent/10 text-accent font-semibold">
                      {`${selected.candidate.firstName?.[0] ?? ""}${selected.candidate.lastName?.[0] ?? ""}`.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <SheetTitle>{selected.candidate.firstName} {selected.candidate.lastName}</SheetTitle>
                    {selected.candidate.title && (
                      <p className="text-sm text-muted-foreground">{selected.candidate.title}</p>
                    )}
                  </div>
                </div>
              </SheetHeader>

              <div className="space-y-6">
                {/* Score */}
                {selected.score !== null && (
                  <div className="p-3 rounded-lg bg-muted/40">
                    <p className="text-xs text-muted-foreground mb-1">Score de correspondance</p>
                    <p className="text-2xl font-bold text-foreground">{selected.score}%</p>
                  </div>
                )}

                {/* Skills */}
                {selected.candidate.skills.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Compétences</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.candidate.skills.slice(0, 10).map((cs, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">{cs.skill.name}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* CV */}
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">CV envoyé</p>
                  <p className="text-sm text-foreground">{selected.resumeVersion.label ?? `CV v${selected.resumeVersion.versionNumber}`}</p>
                </div>

                {/* Réponses */}
                {selected.answers.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Réponses</p>
                    <div className="space-y-3">
                      {selected.answers.map((a) => (
                        <div key={a.id} className="p-3 rounded-lg border border-border">
                          <p className="text-xs text-muted-foreground mb-1">{a.question.text}</p>
                          <p className="text-sm text-foreground">{a.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Voir profil public */}
                <Button asChild variant="outline" size="sm" className="w-full">
                  <a href={`/${locale}/candidate/public/${selected.candidate.id}`} target="_blank" rel="noreferrer">
                    Voir le profil complet
                  </a>
                </Button>

                {/* Changer statut */}
                {canManage && (NEXT_STATUSES[selected.status] ?? []).length > 0 && (
                  <div className="border-t border-border pt-5 space-y-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Action recruteur</p>

                    <Select value={newStatus} onValueChange={(v) => setNewStatus(v as MutableStatus)}>
                      <SelectTrigger><SelectValue placeholder="Choisir une action..." /></SelectTrigger>
                      <SelectContent>
                        {(NEXT_STATUSES[selected.status] ?? []).map((ns) => (
                          <SelectItem key={ns.value} value={ns.value}>{ns.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div>
                      <Label className="text-xs">Note interne (jamais visible du candidat)</Label>
                      <Textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Note optionnelle..."
                        rows={2}
                        className="mt-1 text-sm"
                      />
                    </div>

                    <Button
                      onClick={handleStatusChange}
                      disabled={!newStatus || loading}
                      className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                    >
                      {loading ? "Mise à jour..." : "Confirmer"}
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
