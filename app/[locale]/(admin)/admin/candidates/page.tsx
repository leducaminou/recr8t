import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { AdminCandidatesClient } from "./admin-candidates-client";

export default async function AdminCandidatesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    redirect(`/${locale}`);
  }

  const params = await searchParams;
  const statusFilter = params.status ?? "PENDING";
  const page = parseInt(params.page ?? "1");
  const perPage = 20;

  const where = statusFilter === "ALL" ? {} : { kycStatus: statusFilter as "NOT_SUBMITTED" | "PENDING" | "VERIFIED" | "REJECTED" };

  const [candidates, total] = await Promise.all([
    prisma.candidate.findMany({
      where,
      include: {
        user: { select: { email: true, name: true } },
        kycDocuments: true,
        badges: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.candidate.count({ where }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Candidats — KYC</h1>
        <p className="text-sm text-muted-foreground">{total} candidat{total > 1 ? "s" : ""}</p>
      </div>
      <AdminCandidatesClient
        candidates={candidates.map((c) => ({
          id: c.id,
          firstName: c.firstName,
          lastName: c.lastName,
          kycStatus: c.kycStatus,
          kycRejectedReason: c.kycRejectedReason,
          completenessScore: c.completenessScore,
          createdAt: c.createdAt.toISOString(),
          user: c.user,
          kycDocuments: c.kycDocuments.map((d) => ({ type: d.type, status: d.status, fileName: d.fileName, fileUrl: d.fileUrl })),
          badges: c.badges.map((b) => b.type),
        }))}
        statusFilter={statusFilter}
        total={total}
        page={page}
        perPage={perPage}
      />
    </div>
  );
}
