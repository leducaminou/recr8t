import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { JobWizardClient } from "./job-wizard-client";

export default async function NewJobPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const member = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: { company: true },
  });

  if (!member || member.company.status !== "VERIFIED") {
    redirect(`/${locale}/company/dashboard`);
  }

  if (!["OWNER", "ADMIN", "RECRUITER"].includes(member.role)) {
    redirect(`/${locale}/company/dashboard`);
  }

  const [templates, contractTypes, jobCategories, experienceLevels, educationLevels, countries] =
    await Promise.all([
      prisma.jobTemplate.findMany({ orderBy: { title: "asc" } }),
      prisma.contractType.findMany({ orderBy: { name: "asc" } }),
      prisma.jobCategory.findMany({ orderBy: { name: "asc" } }),
      prisma.experienceLevel.findMany({ orderBy: { order: "asc" } }),
      prisma.educationLevel.findMany({ orderBy: { order: "asc" } }),
      prisma.country.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    ]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Nouvelle offre</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Créez votre offre en 4 étapes guidées.
        </p>
      </div>

      <JobWizardClient
        templates={templates.map((t) => ({
          id: t.id,
          title: t.title,
          slug: t.slug,
          description: t.description,
          suggestedSkills: Array.isArray(t.suggestedSkills) ? (t.suggestedSkills as string[]) : [],
        }))}
        contractTypes={contractTypes}
        jobCategories={jobCategories}
        experienceLevels={experienceLevels}
        educationLevels={educationLevels}
        countries={countries.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
      />
    </div>
  );
}
