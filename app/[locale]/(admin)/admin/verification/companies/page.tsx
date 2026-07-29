import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { VerificationCompaniesClient } from "./verification-companies-client";

export default async function VerificationCompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; cursor?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    redirect(`/${locale}`);
  }

  const params = await searchParams;
  const statusFilter = (params.status as string) ?? "UNDER_REVIEW";
  const PAGE_SIZE = 25;

  const whereClause =
    statusFilter === "ALL"
      ? {}
      : { status: statusFilter as any };

  const [companies, counts] = await Promise.all([
    prisma.company.findMany({
      where: whereClause,
      include: {
        members: {
          where: { role: "OWNER" },
          include: { user: { select: { email: true, name: true } } },
          take: 1,
        },
        documents: {
          select: { id: true, type: true, status: true, fileName: true, fileUrl: true, filePath: true, createdAt: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    }),
    prisma.company.groupBy({ by: ["status"], _count: { id: true } }),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count.id]));
  const hasMore = companies.length > PAGE_SIZE;
  const items = hasMore ? companies.slice(0, PAGE_SIZE) : companies;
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

  // Recent audit logs for companies
  const companyIds = items.map((c) => c.id);
  const auditLogs = companyIds.length > 0 ? await prisma.auditLog.findMany({
    where: { targetType: "Company", targetId: { in: companyIds } },
    orderBy: { createdAt: "desc" },
    include: { actor: { select: { name: true, email: true } } },
    take: 50,
  }) : [];

  const auditByCompany: Record<string, typeof auditLogs> = {};
  for (const log of auditLogs) {
    if (!auditByCompany[log.targetId]) auditByCompany[log.targetId] = [];
    auditByCompany[log.targetId].push(log);
  }

  const formattedCompanies = items.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    type: c.type,
    size: c.size,
    status: c.status,
    rejectionReason: c.rejectionReason,
    country: c.countryId ? countryMap[c.countryId] ?? null : null,
    city: c.cityId ? cityMap[c.cityId] ?? null : null,
    createdAt: c.createdAt.toISOString(),
    owner: c.members[0]?.user ?? null,
    documents: c.documents.map((d) => ({
      id: d.id,
      type: d.type,
      status: d.status,
      fileName: d.fileName,
      fileUrl: d.fileUrl,
      uploadedAt: d.createdAt.toISOString(),
    })),
    auditLogs: (auditByCompany[c.id] ?? []).map((l) => ({
      id: l.id,
      action: l.action,
      actorName: l.actor.name ?? l.actor.email,
      createdAt: l.createdAt.toISOString(),
    })),
  }));

  return (
    <VerificationCompaniesClient
      companies={formattedCompanies}
      statusFilter={statusFilter}
      countMap={countMap}
      nextCursor={nextCursor}
    />
  );
}
