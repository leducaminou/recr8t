import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const jobId = body?.jobId;
  if (!jobId || typeof jobId !== "string") {
    return NextResponse.json({ error: "jobId required" }, { status: 400 });
  }

  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!candidate) {
    return NextResponse.json({ error: "Candidate profile not found" }, { status: 404 });
  }

  const job = await prisma.job.findUnique({
    where: { id: jobId, status: "PUBLISHED", deletedAt: null },
    select: { id: true },
  });
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  const existing = await prisma.candidateFavorite.findUnique({
    where: { candidateId_jobId: { candidateId: candidate.id, jobId } },
  });

  if (existing) {
    await prisma.candidateFavorite.delete({
      where: { candidateId_jobId: { candidateId: candidate.id, jobId } },
    });
    return NextResponse.json({ saved: false });
  }

  await prisma.candidateFavorite.create({
    data: { candidateId: candidate.id, jobId },
  });
  return NextResponse.json({ saved: true });
}
