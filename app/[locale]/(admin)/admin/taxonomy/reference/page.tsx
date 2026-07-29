import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { ReferenceClient } from "./reference-client";

export default async function TaxonomyReferencePage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") redirect(`/${locale}`);

  const [experienceLevels, educationLevels, contractTypes] = await Promise.all([
    prisma.experienceLevel.findMany({ orderBy: { order: "asc" } }),
    prisma.educationLevel.findMany({ orderBy: { order: "asc" } }),
    prisma.contractType.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <ReferenceClient
      experienceLevels={experienceLevels.map((e) => ({
        id: e.id, name: e.name, nameEn: e.nameEn, slug: e.slug,
        order: e.order, minYears: e.minYears, maxYears: e.maxYears,
      }))}
      educationLevels={educationLevels.map((e) => ({
        id: e.id, name: e.name, nameEn: e.nameEn, slug: e.slug, order: e.order,
      }))}
      contractTypes={contractTypes.map((c) => ({
        id: c.id, name: c.name, nameEn: c.nameEn, slug: c.slug,
      }))}
    />
  );
}
