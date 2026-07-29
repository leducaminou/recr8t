import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { VerificationKycClient } from "./verification-kyc-client";

export default async function VerificationKycPage({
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

  const whereClause = statusFilter === "ALL" ? {} : { kycStatus: statusFilter as any };

  const [candidates, counts] = await Promise.all([
    prisma.candidate.findMany({
      where: whereClause,
      include: {
        user: { select: { email: true, name: true } },
        kycDocuments: {
          select: { id: true, type: true, status: true, fileName: true, fileUrl: true, createdAt: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    }),
    prisma.candidate.groupBy({ by: ["kycStatus"], _count: { id: true } }),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.kycStatus, c._count.id]));
  const hasMore = candidates.length > PAGE_SIZE;
  const items = hasMore ? candidates.slice(0, PAGE_SIZE) : candidates;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  // Resolve country/city names
  const countryIds = [...new Set(items.map((c) => c.countryId).filter(Boolean))] as string[];
  const cityIds = [...new Set(items.map((c) => c.cityId).filter(Boolean))] as string[];
  const [countriesData, citiesData] = await Promise.all([
    countryIds.length > 0 ? prisma.country.findMany({ where: { id: { in: countryIds } }, select: { id: true, name: true } }) : [],
    cityIds.length > 0 ? prisma.city.findMany({ where: { id: { in: cityIds } }, select: { id: true, name: true } }) : [],
  ]);
  const countryMap = Object.fromEntries(countriesData.map((c) => [c.id, c.name]));
  const cityMap = Object.fromEntries(citiesData.map((c) => [c.id, c.name]));

  const formattedCandidates = items.map((c) => ({
    id: c.id,
    firstName: c.firstName ?? "",
    lastName: c.lastName ?? "",
    email: c.user.email,
    photo: c.photo,
    country: c.countryId ? countryMap[c.countryId] ?? null : null,
    city: c.cityId ? cityMap[c.cityId] ?? null : null,
    kycStatus: c.kycStatus,
    kycRejectionReason: c.kycRejectedReason ?? null,
    createdAt: c.createdAt.toISOString(),
    documents: c.kycDocuments.map((d) => ({
      id: d.id,
      type: d.type,
      status: d.status,
      fileName: d.fileName,
      fileUrl: d.fileUrl,
      uploadedAt: d.createdAt.toISOString(),
    })),
  }));

  return (
    <VerificationKycClient
      candidates={formattedCandidates}
      statusFilter={statusFilter}
      countMap={countMap}
      nextCursor={nextCursor}
    />
  );
}
