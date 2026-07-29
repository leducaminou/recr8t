import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { AdminUsersClient } from "./admin-users-client";

interface Props {
  searchParams: Promise<{ role?: string }>;
}

export default async function AdminUsersPage({ searchParams }: Props) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    redirect(`/${locale}/dashboard`);
  }

  const { role = "ALL" } = await searchParams;

  const users = await prisma.user.findMany({
    where: {
      deletedAt: null,
      ...(role !== "ALL" ? { role: role as any } : {}),
    },
    include: {
      candidate: { select: { firstName: true, lastName: true } },
      companyMembers: { include: { company: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Gestion des utilisateurs</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Bannir, réactiver ou consulter les comptes</p>
      </div>
      <AdminUsersClient
        roleFilter={role}
        users={users.map((u) => ({
          id: u.id,
          email: u.email,
          name: u.name,
          role: u.role,
          isBanned: u.isBanned,
          createdAt: u.createdAt.toISOString(),
          candidate: u.candidate,
          companyMemberships: u.companyMembers.map((m) => ({
            company: { name: m.company.name },
            role: m.role,
          })),
        }))}
      />
    </div>
  );
}
