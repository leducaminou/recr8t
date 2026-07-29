import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResumeBuilder } from "@/src/features/resume/components/builder/ResumeBuilder";

interface Props {
  params: { locale: string; id: string };
}

export default async function BuilderEditPage({ params }: Props) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect(`/${params.locale}/auth/login`);

  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!candidate) redirect(`/${params.locale}/candidate/onboarding`);

  const resume = await prisma.resumeVersion.findUnique({
    where: { id: params.id },
    include: {
      sections: { orderBy: { order: "asc" } },
    },
  });

  if (!resume) notFound();
  if (resume.candidateId !== candidate.id) notFound();

  return <ResumeBuilder resume={resume} />;
}
