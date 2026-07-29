import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { AuditClient } from "./audit-client";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ targetType?: string; cursor?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") redirect(`/${locale}`);

  const params = await searchParams;
  const typeFilter = params.targetType ?? "ALL";
  const PAGE_SIZE = 50;

  const whereClause = typeFilter === "ALL" ? {} : { targetType: typeFilter };

  const logs = await prisma.auditLog.findMany({
    where: whereClause,
    include: { actor: { select: { name: true, email: true, role: true } } },
    orderBy: { createdAt: "desc" },
    take: PAGE_SIZE + 1,
    ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
  });

  const hasMore = logs.length > PAGE_SIZE;
  const items = hasMore ? logs.slice(0, PAGE_SIZE) : logs;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const formatted = items.map((l) => ({
    id: l.id,
    action: l.action,
    targetType: l.targetType,
    targetId: l.targetId,
    metadata: l.metadata as Record<string, unknown> | null,
    createdAt: l.createdAt.toISOString(),
    actor: {
      name: l.actor.name ?? l.actor.email,
      email: l.actor.email,
      role: l.actor.role,
    },
  }));

  return <AuditClient logs={formatted} typeFilter={typeFilter} nextCursor={nextCursor} />;
}
