import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { AdminApplicationsClient } from "./admin-applications-client";

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; cursor?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") redirect(`/${locale}`);

  const params = await searchParams;
  const statusFilter = (params.status as string) ?? "ALL";
  const PAGE_SIZE = 30;

  const whereClause = statusFilter === "ALL" ? {} : { status: statusFilter as any };

  const [applications, counts] = await Promise.all([
    prisma.application.findMany({
      where: whereClause,
      include: {
        candidate: { select: { firstName: true, lastName: true, photo: true } },
        job: { select: { id: true, title: true, company: { select: { name: true } } } },
      },
      orderBy: { submittedAt: "desc" },
      take: PAGE_SIZE + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    }),
    prisma.application.groupBy({ by: ["status"], _count: { id: true } }),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count.id]));
  const hasMore = applications.length > PAGE_SIZE;
  const items = hasMore ? applications.slice(0, PAGE_SIZE) : applications;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const formatted = items.map((a) => ({
    id: a.id,
    status: a.status,
    submittedAt: a.submittedAt.toISOString(),
    candidateName: [a.candidate.firstName, a.candidate.lastName].filter(Boolean).join(" ") || "Candidat",
    candidatePhoto: a.candidate.photo,
    jobTitle: a.job.title,
    companyName: a.job.company.name,
    jobId: a.job.id,
  }));

  return (
    <AdminApplicationsClient
      applications={formatted}
      statusFilter={statusFilter}
      countMap={countMap}
      nextCursor={nextCursor}
    />
  );
}
