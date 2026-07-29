import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { ReportsClient } from "./reports-client";

export default async function ModerationReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; cursor?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") redirect(`/${locale}`);

  const params = await searchParams;
  const statusFilter = (params.status as string) ?? "PENDING";
  const PAGE_SIZE = 25;

  const whereClause = statusFilter === "ALL" ? {} : { status: statusFilter as any };

  const [reports, counts] = await Promise.all([
    prisma.moderationReport.findMany({
      where: whereClause,
      include: {
        reporter: { select: { name: true, email: true } },
        reviewedBy: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    }),
    prisma.moderationReport.groupBy({ by: ["status"], _count: { id: true } }),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count.id]));
  const hasMore = reports.length > PAGE_SIZE;
  const items = hasMore ? reports.slice(0, PAGE_SIZE) : reports;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const formatted = items.map((r) => ({
    id: r.id,
    targetType: r.targetType,
    targetId: r.targetId,
    reason: r.reason,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    reviewedAt: r.reviewedAt?.toISOString() ?? null,
    reporter: { name: r.reporter.name ?? r.reporter.email, email: r.reporter.email },
    reviewedBy: r.reviewedBy ? { name: r.reviewedBy.name ?? r.reviewedBy.email } : null,
  }));

  return (
    <ReportsClient
      reports={formatted}
      statusFilter={statusFilter}
      countMap={countMap}
      nextCursor={nextCursor}
    />
  );
}
