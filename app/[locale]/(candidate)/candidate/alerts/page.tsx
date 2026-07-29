import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { AlertsClient } from "./alerts-client";

export default async function CandidateAlertsPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const alerts = await prisma.jobAlert.findMany({
    where: { userId: session.user.id },
    include: {
      jobCategory: true,
      country: true,
      city: true,
      experienceLevel: true,
      contractType: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const [jobCategories, countries, experienceLevels, contractTypes] = await Promise.all([
    prisma.jobCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.country.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.experienceLevel.findMany({ orderBy: { order: "asc" } }),
    prisma.contractType.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <AlertsClient
      alerts={alerts.map((a) => ({
        id: a.id,
        frequency: a.frequency,
        isActive: a.isActive,
        jobCategory: a.jobCategory ? { name: a.jobCategory.name } : null,
        country: a.country ? { name: a.country.name } : null,
        city: a.city ? { name: a.city.name } : null,
        experienceLevel: a.experienceLevel ? { name: a.experienceLevel.name } : null,
        contractType: a.contractType ? { name: a.contractType.name } : null,
      }))}
      jobCategories={jobCategories}
      countries={countries}
      experienceLevels={experienceLevels}
      contractTypes={contractTypes}
    />
  );
}
