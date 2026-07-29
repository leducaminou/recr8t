import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getLocale } from "next-intl/server";
import type { Metadata } from "next";
import { SearchJobsClient } from "./search-jobs-client";

export const metadata: Metadata = {
  title: "Offres d'emploi — Recr8t",
  description: "Trouvez les meilleures opportunités d'emploi en Afrique centrale et occidentale.",
};

interface SearchParams {
  q?: string;
  sectorId?: string;
  jobCategoryId?: string;
  contractTypeId?: string;
  contractTypeSlug?: string;
  countryId?: string;
  cityId?: string;
  experienceLevelId?: string;
  isRemote?: string;
  cursor?: string;
}

const PAGE_SIZE = 20;

export default async function JobsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const locale = await getLocale();
  const session = await getServerSession(authOptions);

  const where: Record<string, unknown> = {
    status: "PUBLISHED",
    deletedAt: null,
  };

  if (params.q) {
    where.OR = [
      { title: { contains: params.q, mode: "insensitive" } },
      { description: { contains: params.q, mode: "insensitive" } },
    ];
  }
  if (params.sectorId) where.jobCategory = { sectorId: params.sectorId };
  if (params.jobCategoryId) where.jobCategoryId = params.jobCategoryId;
  if (params.contractTypeId) where.contractTypeId = params.contractTypeId;
  if (params.contractTypeSlug) where.contractType = { slug: params.contractTypeSlug };
  if (params.countryId) where.countryId = params.countryId;
  if (params.cityId) where.cityId = params.cityId;
  if (params.experienceLevelId) where.experienceLevelId = params.experienceLevelId;
  if (params.isRemote === "true") where.isRemote = true;

  const [jobs, total, sectors, contractTypes, experienceLevels, countries] = await Promise.all([
    prisma.job.findMany({
      where,
      include: {
        company: { select: { name: true, logo: true, slug: true, status: true } },
        jobCategory: { include: { sector: { select: { name: true } } } },
        contractType: { select: { name: true } },
        experienceLevel: { select: { name: true } },
        country: { select: { name: true } },
        city: { select: { name: true } },
        skills: { include: { skill: { select: { name: true } } }, take: 4 },
      },
      orderBy: [{ publishedAt: "desc" }],
      take: PAGE_SIZE + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
    }),
    prisma.job.count({ where }),
    prisma.sector.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.contractType.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }),
    prisma.experienceLevel.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.country.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const hasMore = jobs.length > PAGE_SIZE;
  const items = jobs.slice(0, PAGE_SIZE);
  const nextCursor = hasMore ? items[items.length - 1]?.id : null;

  let scoreMap: Record<string, number> = {};
  if (session?.user?.id) {
    const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } });
    if (candidate) {
      const scores = await prisma.matchScore.findMany({
        where: { candidateId: candidate.id, jobId: { in: items.map((j) => j.id) } },
        select: { jobId: true, score: true },
      });
      scoreMap = Object.fromEntries(scores.map((s) => [s.jobId, Math.round(s.score)]));
    }
  }

  let favoriteJobIds: Set<string> = new Set();
  if (session?.user?.id) {
    const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id }, select: { id: true } });
    if (candidate) {
      const favs = await prisma.candidateFavorite.findMany({
        where: { candidateId: candidate.id, jobId: { in: items.map((j) => j.id) } },
        select: { jobId: true },
      });
      favoriteJobIds = new Set(favs.map((f) => f.jobId));
    }
  }

  return (
    <SearchJobsClient
      jobs={items.map((j) => ({
        id: j.id,
        title: j.title,
        slug: j.slug,
        company: {
          name: j.company.name,
          logo: j.company.logo,
          slug: j.company.slug,
          isVerified: j.company.status === "VERIFIED",
        },
        jobCategory: { name: j.jobCategory.name },
        sector: { name: j.jobCategory.sector.name },
        contractType: { name: j.contractType.name },
        experienceLevel: { name: j.experienceLevel.name },
        country: { name: j.country.name },
        city: j.city ? { name: j.city.name } : null,
        isRemote: j.isRemote,
        salaryMin: j.salaryMin,
        salaryMax: j.salaryMax,
        salaryCurrency: j.salaryCurrency,
        publishedAt: j.publishedAt?.toISOString() ?? null,
        skills: j.skills.map((s) => s.skill.name),
        matchScore: scoreMap[j.id] ?? null,
        isFavorite: favoriteJobIds.has(j.id),
      }))}
      total={total}
      nextCursor={nextCursor}
      filters={{
        sectors: sectors.map((s) => ({ id: s.id, name: s.name })),
        contractTypes: contractTypes.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
        experienceLevels: experienceLevels.map((e) => ({ id: e.id, name: e.name })),
        countries: countries.map((c) => ({ id: c.id, name: c.name })),
      }}
      initialParams={{
        q: params.q,
        sectorId: params.sectorId,
        contractTypeId: params.contractTypeId,
        contractTypeSlug: params.contractTypeSlug,
        countryId: params.countryId,
        experienceLevelId: params.experienceLevelId,
        isRemote: params.isRemote === "true",
      }}
      locale={locale}
      isLoggedIn={!!session}
    />
  );
}
