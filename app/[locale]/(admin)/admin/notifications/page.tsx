import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { AdminNotificationsClient } from "./admin-notifications-client";

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") redirect(`/${locale}`);

  const params = await searchParams;
  const PAGE_SIZE = 30;

  const [notifications, totalCount, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    }),
    prisma.notification.count({ where: { userId: session.user.id } }),
    prisma.notification.count({ where: { userId: session.user.id, isRead: false } }),
  ]);

  const hasMore = notifications.length > PAGE_SIZE;
  const items = hasMore ? notifications.slice(0, PAGE_SIZE) : notifications;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const formatted = items.map((n) => ({
    id: n.id,
    type: n.type,
    title: n.title,
    message: n.body,
    isRead: n.isRead,
    link: n.link,
    createdAt: n.createdAt.toISOString(),
  }));

  return (
    <AdminNotificationsClient
      notifications={formatted}
      totalCount={totalCount}
      unreadCount={unreadCount}
      nextCursor={nextCursor}
    />
  );
}
