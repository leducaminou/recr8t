"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Ban, RefreshCw, Loader2, User, Building2, Search, X } from "lucide-react";
import { toast } from "react-toastify";
import { banUser, unbanUser } from "@/actions/admin";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { ROLE_BADGE_CONFIG } from "@/lib/admin/status-configs";
import { fmtDate } from "@/lib/admin/formatters";
import { cn } from "@/lib/utils";

const BAN_REASONS = [
  "Violation des conditions d'utilisation",
  "Spam ou contenu abusif",
  "Comportement frauduleux",
  "Harcèlement ou menaces",
  "Fausse identité",
  "Contenu illégal",
  "Demandes répétées après avertissement",
];

interface UserRow {
  id: string;
  email: string;
  name: string | null;
  role: string;
  isBanned: boolean;
  createdAt: string;
  candidate: { firstName: string | null; lastName: string | null } | null;
  companyMemberships: { company: { name: string }; role: string }[];
}

interface Props {
  users: UserRow[];
  roleFilter: string;
}

const ROLE_TABS = [
  { value: "ALL",            label: "Tous" },
  { value: "CANDIDATE",     label: "Candidats" },
  { value: "COMPANY_MEMBER", label: "Entreprises" },
  { value: "ADMIN",         label: "Admins" },
];

export function AdminUsersClient({ users, roleFilter }: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [localFilter, setLocalFilter] = useState(roleFilter);
  const [search, setSearch] = useState("");
  const [banReason, setBanReason] = useState("");
  const [banCustomNote, setBanCustomNote] = useState("");
  const [banTargetId, setBanTargetId] = useState<string | null>(null);
  const [unbanTargetId, setUnbanTargetId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmUnbanOpen, setConfirmUnbanOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const filtered = useMemo(() => {
    let items = localFilter === "ALL" ? users : users.filter((u) => u.role === localFilter);
    const q = search.trim().toLowerCase();
    if (q) {
      items = items.filter((u) => {
        const name = displayName(u).toLowerCase();
        return (
          name.includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.companyMemberships.some((m) => m.company.name.toLowerCase().includes(q))
        );
      });
    }
    return items;
  }, [users, localFilter, search]);

  function displayName(u: UserRow) {
    if (u.candidate?.firstName) return `${u.candidate.firstName} ${u.candidate.lastName ?? ""}`.trim();
    if (u.name) return u.name;
    return u.email.split("@")[0];
  }

  function openBanDialog(userId: string) {
    setBanTargetId(userId);
    setBanReason("");
    setBanCustomNote("");
    setConfirmOpen(true);
  }

  function openUnbanDialog(userId: string) {
    setUnbanTargetId(userId);
    setConfirmUnbanOpen(true);
  }

  async function handleBan() {
    if (!banTargetId || !banReason.trim()) return;
    setActionLoading(true);
    try {
      const res = await banUser(banTargetId, banReason, banCustomNote || undefined);
      if (!res.success) { toast.error(res.error ?? "Erreur"); return; }
      const user = users.find((u) => u.id === banTargetId);
      toast.success(`${displayName(user!)} a été banni`);
      setConfirmOpen(false);
      setBanTargetId(null);
      startTransition(() => router.refresh());
    } catch {
      toast.error("Erreur lors du bannissement");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleUnban() {
    if (!unbanTargetId) return;
    setActionLoading(true);
    try {
      await unbanUser(unbanTargetId);
      const user = users.find((u) => u.id === unbanTargetId);
      toast.success(`${displayName(user!)} a été réactivé`);
      setConfirmUnbanOpen(false);
      setUnbanTargetId(null);
      startTransition(() => router.refresh());
    } catch {
      toast.error("Erreur lors de la réactivation");
    } finally {
      setActionLoading(false);
    }
  }

  const banTarget = users.find((u) => u.id === banTargetId);
  const unbanTarget = users.find((u) => u.id === unbanTargetId);

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-1 border-b overflow-x-auto">
        {ROLE_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setLocalFilter(tab.value)}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition",
              localFilter === tab.value
                ? "border-accent text-accent"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 border border-border rounded-lg px-3 py-2 bg-background max-w-sm">
        <Search size={14} className="text-muted-foreground shrink-0" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nom, email, entreprise…"
          className="flex-1 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
        />
        {search && (
          <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground">
            <X size={13} />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<User className="w-6 h-6" />}
          title={search ? "Aucun résultat" : "Aucun utilisateur"}
          description={search ? `Aucun utilisateur trouvé pour "${search}"` : "Aucun utilisateur ne correspond à ce filtre."}
          variant="filtered"
        />
      ) : (
        <div className="rounded-xl border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Utilisateur</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Email</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Rôle</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Détail</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Inscrit le</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Statut</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((user) => {
                const role = ROLE_BADGE_CONFIG[user.role] ?? { label: user.role, cls: "bg-gray-100 text-gray-700" };
                return (
                  <tr key={user.id} className={cn("hover:bg-muted/20 transition-colors", user.isBanned && "opacity-60")}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                          {user.role === "COMPANY_MEMBER" ? (
                            <Building2 size={13} className="text-accent" />
                          ) : (
                            <User size={13} className="text-accent" />
                          )}
                        </div>
                        <span className="font-medium text-foreground">{displayName(user)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{user.email}</td>
                    <td className="px-4 py-3">
                      <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", role.cls)}>
                        {role.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell">
                      {user.companyMemberships.length > 0
                        ? user.companyMemberships.map((m) => `${m.company.name} (${m.role})`).join(", ")
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                      {fmtDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {user.isBanned ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 font-medium">Banni</span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 font-medium">Actif</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {!user.isBanned ? (
                          <button
                            onClick={() => openBanDialog(user.id)}
                            aria-label={`Bannir ${displayName(user)}`}
                            className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-muted-foreground hover:text-red-600 transition"
                          >
                            <Ban size={13} />
                          </button>
                        ) : (
                          <button
                            onClick={() => openUnbanDialog(user.id)}
                            aria-label={`Réactiver ${displayName(user)}`}
                            className="p-1.5 rounded hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-muted-foreground hover:text-emerald-600 transition"
                          >
                            <RefreshCw size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">{filtered.length} utilisateur(s) affiché(s)</p>

      {/* Ban dialog with predefined reasons */}
      {confirmOpen && banTargetId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-background border border-border rounded-xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div>
              <p className="text-base font-semibold text-foreground">Bannir {banTarget ? displayName(banTarget) : ""} ?</p>
              <p className="text-sm text-muted-foreground mt-1">Cette action empêchera l&apos;utilisateur de se connecter. Elle peut être annulée.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Motif <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-1 gap-1.5">
                {BAN_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setBanReason(r)}
                    className={`text-left px-3 py-2 rounded-lg border text-xs transition ${
                      banReason === r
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
                value={banCustomNote}
                onChange={(e) => setBanCustomNote(e.target.value)}
                placeholder="Précisions sur la violation..."
                rows={2}
                className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-red-400 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => { setConfirmOpen(false); setBanTargetId(null); }}
                className="px-4 py-2 text-sm rounded-lg border border-border text-muted-foreground hover:text-foreground transition"
              >
                Annuler
              </button>
              <button
                onClick={handleBan}
                disabled={actionLoading || !banReason.trim()}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-60 flex items-center gap-2"
              >
                {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Bannir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unban Confirm Dialog */}
      <ConfirmDialog
        open={confirmUnbanOpen}
        onOpenChange={setConfirmUnbanOpen}
        title={`Réactiver ${unbanTarget ? displayName(unbanTarget) : ""} ?`}
        description="L'utilisateur pourra à nouveau se connecter et utiliser la plateforme normalement."
        confirmLabel="Réactiver"
        variant="default"
        loading={actionLoading}
        onConfirm={handleUnban}
      />
    </div>
  );
}
