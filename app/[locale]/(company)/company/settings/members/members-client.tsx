"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, Trash2, Crown, Loader2 } from "lucide-react";
import { inviteMember, removeMember, updateMemberRole, transferOwnership } from "@/actions/companies";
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "react-toastify";

interface Member {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface PendingInvitation {
  id: string;
  email: string;
  role: string;
  expiresAt: string;
}

interface Props {
  companyId: string;
  currentUserId: string;
  members: Member[];
  pendingInvitations: PendingInvitation[];
  isOwnerOrAdmin: boolean;
  isOwner: boolean;
  isFreelance: boolean;
}

const ROLE_LABELS: Record<string, string> = {
  OWNER: "Propriétaire",
  ADMIN: "Administrateur",
  RECRUITER: "Recruteur",
};

export function MembersClient({ companyId, currentUserId, members, pendingInvitations, isOwnerOrAdmin, isOwner, isFreelance }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"ADMIN" | "RECRUITER">("RECRUITER");
  const [error, setError] = useState<string | null>(null);

  // AlertDialog states
  const [removeTarget, setRemoveTarget] = useState<Member | null>(null);
  const [transferTarget, setTransferTarget] = useState<Member | null>(null);

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await inviteMember({ companyId, email: inviteEmail, role: inviteRole });
      if (result.success) {
        toast.success(`Invitation envoyée à ${inviteEmail}`);
        setInviteEmail("");
        setShowInvite(false);
        router.refresh();
      } else {
        setError(result.error ?? "Erreur");
        toast.error(result.error ?? "Erreur lors de l'invitation");
      }
    });
  }

  function confirmRemove() {
    if (!removeTarget) return;
    startTransition(async () => {
      const result = await removeMember(companyId, removeTarget.userId);
      setRemoveTarget(null);
      if (!result.success) {
        toast.error(result.error ?? "Erreur lors de la suppression");
      } else {
        toast.success(`${removeTarget.name || removeTarget.email} retiré de l'équipe`);
        router.refresh();
      }
    });
  }

  function handleRoleChange(userId: string, role: "ADMIN" | "RECRUITER") {
    startTransition(async () => {
      const result = await updateMemberRole(companyId, userId, role);
      if (!result.success) {
        toast.error(result.error ?? "Erreur lors de la modification du rôle");
      } else {
        toast.success("Rôle mis à jour");
        router.refresh();
      }
    });
  }

  function confirmTransfer() {
    if (!transferTarget) return;
    startTransition(async () => {
      const result = await transferOwnership(companyId, transferTarget.userId);
      setTransferTarget(null);
      if (!result.success) {
        toast.error(result.error ?? "Erreur lors du transfert");
      } else {
        toast.success(`Propriété transférée à ${transferTarget.name || transferTarget.email}`);
        router.refresh();
      }
    });
  }

  return (
    <>
      {/* AlertDialog — Remove member */}
      <AlertDialog open={!!removeTarget} onOpenChange={(o) => !o && setRemoveTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Retirer ce membre ?</AlertDialogTitle>
            <AlertDialogDescription>
              {removeTarget?.name || removeTarget?.email} sera retiré de l'équipe. Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {isPending ? <Loader2 size={14} className="animate-spin mr-1.5" /> : null}
              Retirer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* AlertDialog — Transfer ownership */}
      <AlertDialog open={!!transferTarget} onOpenChange={(o) => !o && setTransferTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Transférer la propriété ?</AlertDialogTitle>
            <AlertDialogDescription>
              {transferTarget?.name || transferTarget?.email} deviendra le nouveau propriétaire. Vous serez rétrogradé au rôle Administrateur. Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmTransfer} className="bg-amber-600 text-white hover:bg-amber-700">
              {isPending ? <Loader2 size={14} className="animate-spin mr-1.5" /> : null}
              Transférer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="max-w-2xl space-y-6">
        {/* Error banner (form errors only) */}
        {error && (
          <div className="px-4 py-2 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Members list */}
        <div className="rounded-lg border overflow-hidden">
          <div className="px-4 py-3 border-b bg-muted/30 flex items-center justify-between">
            <h2 className="text-sm font-medium text-foreground">{members.length} membre(s)</h2>
            {isOwnerOrAdmin && !isFreelance && (
              <Button
                size="sm"
                variant="default"
                onClick={() => setShowInvite(true)}
                className="text-xs bg-accent text-accent-foreground hover:bg-accent/90"
              >
                <UserPlus size={13} className="mr-1.5" />
                Inviter
              </Button>
            )}
          </div>

          {members.map((member) => (
            <div key={member.id} className="flex items-center justify-between px-4 py-3 border-b last:border-0 hover:bg-muted/20 transition">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center text-accent font-semibold text-sm shrink-0">
                  {(member.name || member.email)[0].toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{member.name || member.email}</p>
                  <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-3 shrink-0">
                {member.role === "OWNER" ? (
                  <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-medium">
                    <Crown size={12} />
                    Propriétaire
                  </span>
                ) : isOwner && member.userId !== currentUserId ? (
                  <Select
                    value={member.role}
                    onValueChange={(v) => handleRoleChange(member.userId, v as "ADMIN" | "RECRUITER")}
                    disabled={isPending}
                  >
                    <SelectTrigger className="h-7 text-xs w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN">Administrateur</SelectItem>
                      <SelectItem value="RECRUITER">Recruteur</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="text-xs text-muted-foreground">{ROLE_LABELS[member.role]}</span>
                )}

                {isOwner && member.role !== "OWNER" && (
                  <button
                    onClick={() => setTransferTarget(member)}
                    disabled={isPending}
                    title="Transférer la propriété"
                    className="p-1.5 rounded hover:bg-amber-100 dark:hover:bg-amber-950 text-muted-foreground hover:text-amber-600 transition disabled:opacity-50"
                  >
                    <Crown size={13} />
                  </button>
                )}

                {isOwnerOrAdmin && member.userId !== currentUserId && member.role !== "OWNER" && (
                  <button
                    onClick={() => setRemoveTarget(member)}
                    disabled={isPending}
                    className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-950 text-muted-foreground hover:text-red-600 transition disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Pending invitations */}
        {pendingInvitations.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Invitations en attente</h3>
            <div className="rounded-lg border overflow-hidden">
              {pendingInvitations.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between px-4 py-3 border-b last:border-0">
                  <div>
                    <p className="text-sm text-foreground">{inv.email}</p>
                    <p className="text-xs text-muted-foreground">
                      {ROLE_LABELS[inv.role]} — expire le {new Date(inv.expiresAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <span className="text-xs bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full">
                    En attente
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Invite form */}
        {showInvite && (
          <form onSubmit={handleInvite} className="p-4 border rounded-lg bg-card space-y-3">
            <h3 className="text-sm font-medium text-foreground">Inviter un membre</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-muted-foreground mb-1">Email</label>
                <Input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@company.com"
                  className="text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">Rôle</label>
                <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as "ADMIN" | "RECRUITER")}>
                  <SelectTrigger className="text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RECRUITER">Recruteur</SelectItem>
                    <SelectItem value="ADMIN">Administrateur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={isPending} className="bg-accent text-accent-foreground hover:bg-accent/90">
                {isPending && <Loader2 size={13} className="animate-spin mr-1.5" />}
                Envoyer l&apos;invitation
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowInvite(false)}>
                Annuler
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
