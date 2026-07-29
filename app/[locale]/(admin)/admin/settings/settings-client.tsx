"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, ShieldCheck } from "lucide-react";
import { upsertAdminPermissions } from "@/actions/admin";

type PermKey =
  | "canVerifyCompanies"
  | "canVerifyKyc"
  | "canModerateJobs"
  | "canManageUsers"
  | "canManageTaxonomy"
  | "canAwardBadges"
  | "canViewAnalytics";

type Permissions = Record<PermKey, boolean>;

interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  permissions: Partial<Permissions> | null;
}

interface Props {
  admins: AdminUser[];
}

const PERM_LABELS: { key: PermKey; label: string; description: string }[] = [
  { key: "canVerifyCompanies", label: "Vérifier entreprises", description: "Valider / refuser / suspendre des entreprises" },
  { key: "canVerifyKyc", label: "Valider KYC", description: "Approuver ou rejeter les documents d'identité" },
  { key: "canModerateJobs", label: "Modérer les offres", description: "Suspendre ou restaurer des offres d'emploi" },
  { key: "canManageUsers", label: "Gérer utilisateurs", description: "Bannir ou réactiver des comptes" },
  { key: "canManageTaxonomy", label: "Gérer la taxonomie", description: "Créer / modifier secteurs, compétences, villes" },
  { key: "canAwardBadges", label: "Attribuer badges", description: "Décerner des badges aux entreprises et candidats" },
  { key: "canViewAnalytics", label: "Voir analytics", description: "Accéder aux tableaux de bord analytiques" },
];

const DEFAULT_PERMS: Permissions = {
  canVerifyCompanies: true,
  canVerifyKyc: true,
  canModerateJobs: true,
  canManageUsers: false,
  canManageTaxonomy: false,
  canAwardBadges: true,
  canViewAnalytics: true,
};

function mergePerms(partial: Partial<Permissions> | null): Permissions {
  return { ...DEFAULT_PERMS, ...partial };
}

export function SettingsClient({ admins }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selected, setSelected] = useState<string | null>(admins[0]?.id ?? null);
  const [perms, setPerms] = useState<Record<string, Permissions>>(
    Object.fromEntries(admins.map((a) => [a.id, mergePerms(a.permissions)]))
  );
  const [saved, setSaved] = useState<string | null>(null);

  const currentAdmin = admins.find((a) => a.id === selected);
  const currentPerms: Permissions = selected ? (perms[selected] ?? DEFAULT_PERMS) : DEFAULT_PERMS;

  function togglePerm(key: PermKey) {
    if (!selected) return;
    setPerms((p) => {
      const cur = p[selected] ?? DEFAULT_PERMS;
      return { ...p, [selected]: { ...cur, [key]: !cur[key] } };
    });
  }

  function handleSave() {
    if (!selected) return;
    startTransition(async () => {
      await upsertAdminPermissions({ userId: selected, ...currentPerms });
      setSaved(selected);
      router.refresh();
      setTimeout(() => setSaved(null), 2000);
    });
  }

  if (admins.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground">
        Aucun administrateur à configurer. Promouvoir un utilisateur au rôle ADMIN d'abord.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Admin list */}
      <div className="lg:col-span-1 space-y-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">Administrateurs</p>
        {admins.map((admin) => (
          <button
            key={admin.id}
            onClick={() => setSelected(admin.id)}
            className={`w-full text-left rounded-lg border px-4 py-3 transition ${
              selected === admin.id ? "border-accent bg-accent/5" : "border-border hover:bg-muted/30"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                <ShieldCheck size={14} className="text-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{admin.name ?? admin.email.split("@")[0]}</p>
                <p className="text-xs text-muted-foreground truncate">{admin.email}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Permissions panel */}
      {currentAdmin && (
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border bg-muted/20 flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">{currentAdmin.name ?? currentAdmin.email}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Permissions spécifiques à cet administrateur</p>
              </div>
              <button
                onClick={handleSave}
                disabled={isPending}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-accent text-accent-foreground rounded-lg text-xs font-medium hover:bg-accent/90 disabled:opacity-50 transition"
              >
                {isPending ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                {saved === selected ? "Sauvegardé ✓" : "Sauvegarder"}
              </button>
            </div>

            <div className="divide-y divide-border">
              {PERM_LABELS.map(({ key, label, description }) => {
                const isOn = currentPerms[key];
                return (
                  <div key={key} className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">{label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
                    </div>
                    <button
                      onClick={() => togglePerm(key)}
                      className={`relative w-10 h-5 rounded-full transition-colors focus:outline-none ${
                        isOn ? "bg-accent" : "bg-muted-foreground/30"
                      }`}
                      role="switch"
                      aria-checked={isOn}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                          isOn ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
