import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ApplicationsClient } from "./applications-client";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobApplicationsPage({ params }: Props) {
  const { id: jobId } = await params;
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const member = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
  });
  if (!member) redirect(`/${locale}/company/dashboard`);

  const job = await prisma.job.findFirst({
    where: { id: jobId, companyId: member.companyId, deletedAt: null },
  });
  if (!job) notFound();

  const applications = await prisma.application.findMany({
    where: { jobId },
    include: {
      candidate: {
        include: {
          skills: { include: { skill: true }, take: 10 },
        },
      },
      resumeVersion: true,
      answers: { include: { question: true } },
    },
    orderBy: { submittedAt: "desc" },
  });

  // Récupérer les scores de matching
  const matchScores = await prisma.matchScore.findMany({
    where: { jobId },
    select: { candidateId: true, score: true },
  });
  const scoreMap = Object.fromEntries(matchScores.map((m) => [m.candidateId, Math.round(m.score)]));

  const appsWithScore = applications.map((app) => ({
    ...app,
    score: scoreMap[app.candidateId] ?? null,
  }));

  // Sort by score descending
  appsWithScore.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));

  const canManage = ["OWNER", "ADMIN", "RECRUITER"].includes(member.role);

  return (
    <div>
      <Link href={`/${locale}/company/jobs/${jobId}`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft size={14} />
        Retour à l'offre
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">{job.title}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {applications.length} candidature(s) · Triées par score de compatibilité
        </p>
      </div>

      <ApplicationsClient
        applications={appsWithScore.map((app) => ({
          id: app.id,
          status: app.status,
          submittedAt: app.submittedAt,
          score: app.score,
          candidate: {
            id: app.candidate.id,
            firstName: app.candidate.firstName,
            lastName: app.candidate.lastName,
            photo: app.candidate.photo,
            title: app.candidate.title,
            skills: app.candidate.skills.map((s) => ({ skill: { name: s.skill.name } })),
          },
          resumeVersion: { label: app.resumeVersion.label, versionNumber: app.resumeVersion.versionNumber },
          answers: app.answers.map((a) => ({ id: a.id, question: { text: a.question.text }, answer: a.answer })),
        }))}
        canManage={canManage}
        locale={locale}
      />
    </div>
  );
}
