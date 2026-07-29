import { prisma } from "@/lib/prisma";

// ─────────────────────────────────────────────
// Algorithme de scoring candidat ↔ offre
// Skills 40% | Exp 25% | Edu 20% | Location 15%
// ─────────────────────────────────────────────

export async function computeAndSaveMatchScore(candidateId: string, jobId: string): Promise<number> {
  const [candidate, job] = await Promise.all([
    prisma.candidate.findUnique({
      where: { id: candidateId },
      include: { skills: true, educations: true },
    }),
    prisma.job.findUnique({
      where: { id: jobId },
      include: {
        skills: true,
        experienceLevel: true,
        educationLevel: true,
        country: { select: { continent: true } },
      },
    }),
  ]);

  if (!candidate || !job) return 0;

  // Skills score (40%)
  let skillsScore = 40;
  if (job.skills.length > 0) {
    const candidateSkillIds = new Set(candidate.skills.map((s) => s.skillId));
    const matchAll = job.skills.filter((s) => candidateSkillIds.has(s.skillId)).length;
    skillsScore = (matchAll / job.skills.length) * 40;
  }

  // Experience score (25%) — compare via candidate.experiences count vs job level
  let expScore = 0;
  if (job.experienceLevel) {
    const candidateExpCount = await prisma.candidateExperience.count({ where: { candidateId } });
    const totalYears = candidateExpCount * 2; // rough estimate
    const minYears = job.experienceLevel.minYears ?? 0;
    if (totalYears >= minYears) expScore = 25;
    else if (totalYears >= minYears - 1) expScore = 15;
    else if (totalYears >= minYears - 2) expScore = 5;
  } else {
    expScore = 25;
  }

  // Education score (20%) — CandidateEducation only stores free-text `degree`, no FK to EducationLevel.
  // Score based on whether the candidate has any education record at all.
  const eduScore = candidate.educations.length > 0 ? 20 : (job.educationLevelId ? 0 : 20);

  // Location score (15%)
  let locationScore = 0;
  if (candidate.cityId && job.cityId && candidate.cityId === job.cityId) {
    locationScore = 15;
  } else if (candidate.countryId && job.countryId && candidate.countryId === job.countryId) {
    locationScore = 8;
  } else {
    // Same continent — would need to join Country. Use countryId mismatch as proxy.
    locationScore = 3;
  }

  const totalScore = Math.round(skillsScore + expScore + eduScore + locationScore);

  await prisma.matchScore.upsert({
    where: { candidateId_jobId: { candidateId, jobId } },
    update: { score: totalScore, skillsScore, expScore, eduScore, locationScore, computedAt: new Date() },
    create: { candidateId, jobId, score: totalScore, skillsScore, expScore, eduScore, locationScore },
  });

  return totalScore;
}

export async function recomputeScoresForCandidate(candidateId: string): Promise<void> {
  const jobs = await prisma.job.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    select: { id: true },
    take: 100,
    orderBy: { publishedAt: "desc" },
  });
  await Promise.allSettled(jobs.map((j) => computeAndSaveMatchScore(candidateId, j.id)));
}

export async function recomputeScoresForJob(jobId: string): Promise<void> {
  const candidates = await prisma.candidate.findMany({
    where: { kycStatus: "VERIFIED", isPublic: true },
    select: { id: true },
    take: 500,
  });
  await Promise.allSettled(candidates.map((c) => computeAndSaveMatchScore(c.id, jobId)));
}

export async function computeCompletenessScore(candidateId: string): Promise<number> {
  const candidate = await prisma.candidate.findUnique({
    where: { id: candidateId },
    include: {
      resumeVersions: { where: { status: "PUBLISHED" } },
      skills: true,
      experiences: true,
      educations: true,
    },
  });

  if (!candidate) return 0;

  let score = 0;
  if (candidate.resumeVersions.length > 0) score += 40;
  if (candidate.skills.length >= 3) score += 20;
  if (candidate.experiences.length >= 1) score += 20;
  if (candidate.educations.length >= 1) score += 10;
  if (candidate.photo) score += 10;

  await prisma.candidate.update({
    where: { id: candidateId },
    data: { completenessScore: score },
  });

  return score;
}
