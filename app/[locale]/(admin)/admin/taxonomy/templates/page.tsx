import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { TemplatesClient } from "./templates-client";

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cursor?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") redirect(`/${locale}`);

  const params = await searchParams;
  const PAGE_SIZE = 30;

  const [templates, sectors] = await Promise.all([
    prisma.jobTemplate.findMany({
      where: params.q ? { title: { contains: params.q, mode: "insensitive" } } : {},
      orderBy: { title: "asc" },
      take: PAGE_SIZE + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    }),
    prisma.sector.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  const hasMore = templates.length > PAGE_SIZE;
  const items = hasMore ? templates.slice(0, PAGE_SIZE) : templates;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const formatted = items.map((t) => ({
    id: t.id,
    title: t.title,
    slug: t.slug,
    description: t.description,
    suggestedSkills: t.suggestedSkills as string[],
    sectorId: t.sectorId,
  }));

  return (
    <TemplatesClient
      templates={formatted}
      sectors={sectors}
      query={params.q ?? ""}
      nextCursor={nextCursor}
    />
  );
}
