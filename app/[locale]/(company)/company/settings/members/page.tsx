import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { MembersClient } from "./members-client";

export default async function CompanyMembersPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: {
      company: {
        include: {
          members: {
            include: { user: { select: { id: true, name: true, email: true, image: true } } },
            orderBy: { createdAt: "asc" },
          },
          invitations: {
            where: { acceptedAt: null, expiresAt: { gt: new Date() } },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });

  if (!membership) redirect(`/${locale}/login`);

  const company = membership.company;
  const isOwnerOrAdmin = membership.role === "OWNER" || membership.role === "ADMIN";
  const isOwner = membership.role === "OWNER";
  const isFreelance = company.type === "FREELANCE";

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Membres de l&apos;équipe</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Gérez les accès à votre espace recruteur.
          {isFreelance && <span className="ml-1 text-amber-600">(Compte FREELANCE — membres supplémentaires non autorisés)</span>}
        </p>
      </div>

      <MembersClient
        companyId={company.id}
        currentUserId={session.user.id}
        members={company.members.map((m) => ({
          id: m.id,
          userId: m.user.id,
          name: m.user.name ?? "",
          email: m.user.email,
          role: m.role,
          createdAt: m.createdAt.toISOString(),
        }))}
        pendingInvitations={company.invitations.map((inv) => ({
          id: inv.id,
          email: inv.email,
          role: inv.role,
          expiresAt: inv.expiresAt.toISOString(),
        }))}
        isOwnerOrAdmin={isOwnerOrAdmin}
        isOwner={isOwner}
        isFreelance={isFreelance}
      />
    </div>
  );
}
