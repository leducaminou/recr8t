import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { SuspendedJobsClient } from "./suspended-jobs-client";

export default async function SuspendedJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") redirect(`/${locale}`);

  const params = await searchParams;
  const PAGE_SIZE = 25;

  const jobs = await prisma.job.findMany({
    where: { status: "SUSPENDED" },
    include: {
      company: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: PAGE_SIZE + 1,
    ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
  });

  const hasMore = jobs.length > PAGE_SIZE;
  const items = hasMore ? jobs.slice(0, PAGE_SIZE) : jobs;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const formatted = items.map((j) => ({
    id: j.id,
    title: j.title,
    slug: j.slug,
    suspensionReason: null as string | null,
    updatedAt: j.updatedAt.toISOString(),
    company: { id: j.company.id, name: j.company.name, slug: j.company.slug },
  }));

  return <SuspendedJobsClient jobs={formatted} nextCursor={nextCursor} />;
}
