import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_RESOURCES = [
  "sectors",
  "job-categories",
  "skills",
  "countries",
  "cities",
  "experience-levels",
  "education-levels",
  "contract-types",
] as const;

type Resource = (typeof VALID_RESOURCES)[number];

function isValidResource(r: string): r is Resource {
  return VALID_RESOURCES.includes(r as Resource);
}

async function fetchTaxonomy(resource: Resource, q: string, countryId?: string) {
  const where = q
    ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { slug: { contains: q, mode: "insensitive" as const } }] }
    : {};

  switch (resource) {
    case "sectors":
      return prisma.sector.findMany({
        where,
        select: { id: true, name: true, slug: true, icon: true },
        orderBy: { name: "asc" },
        take: 20,
      });

    case "job-categories":
      return prisma.jobCategory.findMany({
        where,
        select: { id: true, name: true, slug: true, sector: { select: { name: true, slug: true } } },
        orderBy: { name: "asc" },
        take: 20,
      });

    case "skills":
      return prisma.skill.findMany({
        where,
        select: { id: true, name: true, slug: true, category: true },
        orderBy: { name: "asc" },
        take: 20,
      });

    case "countries":
      return prisma.country.findMany({
        where: { ...where, isActive: true },
        select: { id: true, name: true, slug: true, isoCode: true, continent: true, currency: true, phoneCode: true },
        orderBy: { name: "asc" },
        take: 200,
      });

    case "cities":
      return prisma.city.findMany({
        where: {
          ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
          ...(countryId ? { countryId } : {}),
          isActive: true,
        },
        select: { id: true, name: true, slug: true, country: { select: { name: true, isoCode: true } } },
        orderBy: { name: "asc" },
        take: countryId ? 500 : 30,
      });

    case "experience-levels":
      return prisma.experienceLevel.findMany({
        where,
        select: { id: true, name: true, slug: true, order: true, minYears: true, maxYears: true },
        orderBy: { order: "asc" },
      });

    case "education-levels":
      return prisma.educationLevel.findMany({
        where,
        select: { id: true, name: true, slug: true, order: true },
        orderBy: { order: "asc" },
      });

    case "contract-types":
      return prisma.contractType.findMany({
        where,
        select: { id: true, name: true, slug: true, nameEn: true },
        orderBy: { name: "asc" },
      });

    default:
      return [];
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;

  if (!isValidResource(resource)) {
    return NextResponse.json({ error: "Invalid resource" }, { status: 400 });
  }

  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") ?? "";
  const countryId = searchParams.get("countryId") ?? undefined;

  const data = await fetchTaxonomy(resource, q, countryId);

  return NextResponse.json({ data }, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
    },
  });
}
