import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { SettingsClient } from "./settings-client";

export default async function AdminSettingsPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "SUPER_ADMIN") {
    redirect(`/${locale}/admin/dashboard`);
  }

  const admins = await prisma.user.findMany({
    where: { role: "ADMIN", deletedAt: null },
    include: { adminPermissions: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Paramètres d'administration</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Gérer les permissions des administrateurs (SUPER_ADMIN uniquement)</p>
      </div>
      <SettingsClient
        admins={admins.map((u) => ({
          id: u.id,
          email: u.email,
          name: u.name,
          permissions: u.adminPermissions
            ? {
                canVerifyCompanies: u.adminPermissions.canVerifyCompanies,
                canVerifyKyc: u.adminPermissions.canVerifyKyc,
                canModerateJobs: u.adminPermissions.canModerateJobs,
                canManageUsers: u.adminPermissions.canManageUsers,
                canManageTaxonomy: u.adminPermissions.canManageTaxonomy,
                canAwardBadges: u.adminPermissions.canAwardBadges,
                canViewAnalytics: u.adminPermissions.canViewAnalytics,
              }
            : null,
        }))}
      />
    </div>
  );
}
