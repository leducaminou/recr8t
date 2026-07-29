import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { CandidateProfileClient } from "./candidate-profile-client";

export default async function CandidateProfilePage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const [candidate, countries] = await Promise.all([
    prisma.candidate.findUnique({
      where: { userId: session.user.id },
      include: {
        skills: { include: { candidate: false } },
        experiences: { orderBy: { startDate: "desc" } },
        educations: { orderBy: { startDate: "desc" } },
        badges: true,
      },
    }),
    prisma.country.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);

  if (!candidate) redirect(`/${locale}/login`);

  // Fetch skill details
  const skillIds = candidate.skills.map((s) => s.skillId);
  const skillDetails = skillIds.length > 0
    ? await prisma.skill.findMany({ where: { id: { in: skillIds } } })
    : [];

  const skillsWithDetails = candidate.skills.map((cs) => ({
    ...cs,
    skill: skillDetails.find((s) => s.id === cs.skillId)!,
  }));

  return (
    <CandidateProfileClient
      candidate={{
        ...candidate,
        birthDate: candidate.birthDate?.toISOString() ?? null,
        skills: skillsWithDetails,
        experiences: candidate.experiences.map((e) => ({
          ...e,
          startDate: e.startDate.toISOString(),
          endDate: e.endDate?.toISOString() ?? null,
        })),
        educations: candidate.educations.map((e) => ({
          ...e,
          startDate: e.startDate.toISOString(),
          endDate: e.endDate?.toISOString() ?? null,
        })),
      }}
      countries={countries}
    />
  );
}
