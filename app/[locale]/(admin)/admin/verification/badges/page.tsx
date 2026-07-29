import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { BadgesClient } from "./badges-client";

export default async function BadgesPage({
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

  const candidates = await prisma.candidate.findMany({
    where: params.q
      ? {
          OR: [
            { firstName: { contains: params.q, mode: "insensitive" } },
            { lastName: { contains: params.q, mode: "insensitive" } },
            { user: { email: { contains: params.q, mode: "insensitive" } } },
          ],
        }
      : {},
    include: {
      user: { select: { email: true } },
      badges: { select: { type: true } },
    },
    orderBy: { createdAt: "desc" },
    take: PAGE_SIZE + 1,
    ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
  });

  const hasMore = candidates.length > PAGE_SIZE;
  const items = hasMore ? candidates.slice(0, PAGE_SIZE) : candidates;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const formatted = items.map((c) => ({
    id: c.id,
    firstName: c.firstName ?? "",
    lastName: c.lastName ?? "",
    email: c.user.email,
    photo: c.photo,
    kycStatus: c.kycStatus,
    completenessScore: c.completenessScore,
    badges: c.badges.map((b) => b.type),
  }));

  return <BadgesClient candidates={formatted} query={params.q ?? ""} nextCursor={nextCursor} />;
}
