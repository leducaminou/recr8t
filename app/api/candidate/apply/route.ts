import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  let body: { jobId?: string; resumeVersionId?: string; answers?: { questionId: string; answer: string }[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const { jobId, resumeVersionId, answers = [] } = body;

  if (!jobId || !resumeVersionId) {
    return NextResponse.json({ error: "jobId et resumeVersionId sont requis." }, { status: 400 });
  }

  // Charger le candidat avec ses vérifications
  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      countryId: true,
      kycStatus: true,
    },
  });

  if (!candidate) {
    return NextResponse.json({ error: "Profil candidat introuvable." }, { status: 404 });
  }

  // Vérifications prérequis
  if (!session.user.emailVerified) {
    return NextResponse.json({ error: "Vous devez vérifier votre email avant de postuler." }, { status: 403 });
  }
  if (candidate.kycStatus !== "VERIFIED") {
    return NextResponse.json({ error: "Votre identité doit être vérifiée (KYC) avant de postuler." }, { status: 403 });
  }
  if (!candidate.firstName || !candidate.lastName || !candidate.countryId) {
    return NextResponse.json({ error: "Votre profil est incomplet. Renseignez votre nom et votre pays." }, { status: 403 });
  }

  // Vérifier que le job existe et est publié
  const job = await prisma.job.findUnique({
    where: { id: jobId, status: "PUBLISHED", deletedAt: null },
    include: {
      questions: { orderBy: { order: "asc" } },
      company: { select: { id: true } },
    },
  });

  if (!job) {
    return NextResponse.json({ error: "Cette offre n'est plus disponible." }, { status: 404 });
  }

  // Vérifier que la version de CV appartient au candidat et est publiée
  const rv = await prisma.resumeVersion.findFirst({
    where: { id: resumeVersionId, candidateId: candidate.id, status: "PUBLISHED" },
    select: { id: true },
  });

  if (!rv) {
    return NextResponse.json({ error: "Version de CV introuvable ou non publiée." }, { status: 404 });
  }

  // Vérifier l'unicité de la candidature
  const existing = await prisma.application.findUnique({
    where: { jobId_candidateId: { jobId, candidateId: candidate.id } },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Vous avez déjà postulé à cette offre.", applicationId: existing.id },
      { status: 409 }
    );
  }

  // Valider les réponses aux questions obligatoires
  const requiredQuestions = job.questions.filter((q) => q.isRequired);
  for (const q of requiredQuestions) {
    const answer = answers.find((a) => a.questionId === q.id);
    if (!answer || !answer.answer.trim()) {
      return NextResponse.json(
        { error: `La question "${q.text}" est obligatoire.` },
        { status: 400 }
      );
    }
  }

  // Filtrer les réponses aux questions valides uniquement
  const validQuestionIds = new Set(job.questions.map((q) => q.id));
  const validAnswers = answers.filter(
    (a) => validQuestionIds.has(a.questionId) && a.answer.trim()
  );

  // Créer la candidature et les réponses en transaction
  const application = await prisma.$transaction(async (tx) => {
    const app = await tx.application.create({
      data: {
        jobId,
        candidateId: candidate.id,
        resumeVersionId,
        status: "SUBMITTED",
        answers: {
          create: validAnswers.map((a) => ({
            questionId: a.questionId,
            answer: a.answer.trim(),
          })),
        },
      },
      select: { id: true },
    });

    // Audit trail — premier statut
    await tx.applicationStatusHistory.create({
      data: {
        applicationId: app.id,
        toStatus: "SUBMITTED",
        changedById: session.user.id,
      },
    });

    // Notification au candidat
    await tx.notification.create({
      data: {
        userId: session.user.id,
        type: "APPLICATION_RECEIVED",
        title: "Candidature envoyée",
        body: `Votre candidature pour "${job.title}" a bien été soumise.`,
        link: `/candidate/applications/${app.id}`,
      },
    });

    return app;
  });

  return NextResponse.json({ applicationId: application.id }, { status: 201 });
}
