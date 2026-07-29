import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { InvoicesClient } from "./invoices-client";

export default async function InvoicesPage({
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

  const [invoices, counts] = await Promise.all([
    prisma.invoice.findMany({
      where: whereClause,
      include: {
        subscription: {
          include: { company: { select: { name: true } }, plan: { select: { name: true } } },
        },
      },
      orderBy: { issuedAt: "desc" },
      take: PAGE_SIZE + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    }),
    prisma.invoice.groupBy({ by: ["status"], _count: { id: true } }),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count.id]));
  const hasMore = invoices.length > PAGE_SIZE;
  const items = hasMore ? invoices.slice(0, PAGE_SIZE) : invoices;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const formatted = items.map((inv) => ({
    id: inv.id,
    amount: inv.amount,
    currency: inv.currency,
    status: inv.status,
    issuedAt: inv.issuedAt.toISOString(),
    paidAt: inv.paidAt?.toISOString() ?? null,
    fileUrl: inv.fileUrl,
    companyName: inv.subscription.company.name,
    planName: inv.subscription.plan.name,
  }));

  return (
    <InvoicesClient invoices={formatted} statusFilter={statusFilter} countMap={countMap} nextCursor={nextCursor} />
  );
}
