import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { SubscriptionsClient } from "./subscriptions-client";

export default async function SubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; cursor?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") redirect(`/${locale}`);

  const params = await searchParams;
  const statusFilter = (params.status as string) ?? "ACTIVE";
  const PAGE_SIZE = 30;

  const whereClause = statusFilter === "ALL" ? {} : { status: statusFilter as any };

  const [subscriptions, counts] = await Promise.all([
    prisma.subscription.findMany({
      where: whereClause,
      include: {
        company: { select: { id: true, name: true, slug: true } },
        plan: { select: { name: true, priceMonthly: true } },
      },
      orderBy: { startedAt: "desc" },
      take: PAGE_SIZE + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    }),
    prisma.subscription.groupBy({ by: ["status"], _count: { id: true } }),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count.id]));
  const hasMore = subscriptions.length > PAGE_SIZE;
  const items = hasMore ? subscriptions.slice(0, PAGE_SIZE) : subscriptions;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const formatted = items.map((s) => ({
    id: s.id,
    status: s.status,
    startedAt: s.startedAt.toISOString(),
    expiresAt: s.expiresAt?.toISOString() ?? null,
    cancelledAt: s.cancelledAt?.toISOString() ?? null,
    company: { id: s.company.id, name: s.company.name },
    plan: { name: s.plan.name, priceMonthly: s.plan.priceMonthly },
  }));

  return (
    <SubscriptionsClient
      subscriptions={formatted}
      statusFilter={statusFilter}
      countMap={countMap}
      nextCursor={nextCursor}
    />
  );
}
