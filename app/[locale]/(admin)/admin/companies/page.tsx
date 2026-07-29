import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { AdminCompaniesClient } from "./admin-companies-client";

export default async function AdminCompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const params = await searchParams;
  const statusFilter = params.status ?? "UNDER_REVIEW";
  const page = parseInt(params.page ?? "1");
  const perPage = 20;

  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      where: statusFilter !== "ALL" ? { status: statusFilter as "UNDER_REVIEW" } : {},
      include: {
        members: { where: { role: "OWNER" }, include: { user: { select: { email: true, name: true } } }, take: 1 },
        documents: { select: { type: true, status: true, fileName: true, fileUrl: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.company.count({ where: statusFilter !== "ALL" ? { status: statusFilter as "UNDER_REVIEW" } : {} }),
  ]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Entreprises</h1>
        <p className="text-sm text-muted-foreground mt-1">Vérification KYC et gestion des comptes entreprises.</p>
      </div>

      <AdminCompaniesClient
        companies={companies.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          type: c.type,
          size: c.size,
          status: c.status,
          rejectionReason: c.rejectionReason,
          createdAt: c.createdAt.toISOString(),
          owner: c.members[0]?.user ?? null,
          documents: c.documents,
        }))}
        statusFilter={statusFilter}
        total={total}
        page={page}
        perPage={perPage}
      />
    </div>
  );
}
