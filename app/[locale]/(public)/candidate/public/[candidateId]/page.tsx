import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Award, Briefcase, GraduationCap, Globe, Linkedin } from "lucide-react";
import type { Metadata } from "next";

const BADGE_LABELS: Record<string, { label: string; color: string }> = {
  PROFILE_COMPLETE: { label: "Profil Complet", color: "bg-green-100 text-green-700" },
  CV_VERIFIED: { label: "CV Vérifié", color: "bg-blue-100 text-blue-700" },
  TOP_CANDIDATE: { label: "Top Candidat", color: "bg-yellow-100 text-yellow-800" },
};

const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: "Débutant",
  INTERMEDIATE: "Intermédiaire",
  ADVANCED: "Avancé",
  EXPERT: "Expert",
};

interface Props {
  params: Promise<{ candidateId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { candidateId } = await params;
  const candidate = await prisma.candidate.findUnique({
    where: { id: candidateId },
    include: { user: true },
  });
  if (!candidate) return { title: "Candidat introuvable" };
  const name = [candidate.firstName, candidate.lastName].filter(Boolean).join(" ") || candidate.user.email;
  return {
    title: `${name} — Recr8t`,
    description: candidate.bio ?? `Profil candidat de ${name} sur Recr8t`,
  };
}

export default async function PublicCandidateProfile({ params }: Props) {
  const { candidateId } = await params;
  const candidate = await prisma.candidate.findUnique({
    where: { id: candidateId },
    include: {
      skills: true,
      experiences: { orderBy: { startDate: "desc" } },
      educations: { orderBy: { startDate: "desc" } },
      badges: true,
    },
  });

  if (!candidate || !candidate.isPublic) notFound();

  // Fetch skill names
  const skillIds = candidate.skills.map((s) => s.skillId);
  const skills = skillIds.length > 0 ? await prisma.skill.findMany({ where: { id: { in: skillIds } } }) : [];
  const skillsWithNames = candidate.skills.map((cs) => ({
    ...cs,
    name: skills.find((s) => s.id === cs.skillId)?.name ?? "",
  }));

  const displayName = [candidate.firstName, candidate.lastName].filter(Boolean).join(" ") || "Candidat";

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="rounded-xl border bg-card p-6 flex gap-5 items-start">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center text-accent-foreground text-xl font-bold shrink-0">
            {displayName[0]?.toUpperCase() ?? "C"}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-foreground">{displayName}</h1>
              {candidate.badges.map((b) => {
                const conf = BADGE_LABELS[b.type];
                return conf ? (
                  <span key={b.type} className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${conf.color}`}>
                    <Award size={10} />
                    {conf.label}
                  </span>
                ) : null;
              })}
            </div>
            {candidate.title && <p className="text-sm text-muted-foreground mt-1">{candidate.title}</p>}
            {candidate.bio && <p className="text-sm text-foreground mt-2">{candidate.bio}</p>}
            <div className="flex gap-3 mt-3">
              {candidate.linkedinUrl && (
                <a href={candidate.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition">
                  <Linkedin size={13} /> LinkedIn
                </a>
              )}
              {candidate.portfolioUrl && (
                <a href={candidate.portfolioUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition">
                  <Globe size={13} /> Portfolio
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Skills */}
        {skillsWithNames.length > 0 && (
          <div className="rounded-xl border bg-card p-6">
            <h2 className="font-semibold text-foreground mb-4">Compétences</h2>
            <div className="flex flex-wrap gap-2">
              {skillsWithNames.map((cs) => (
                <span key={cs.skillId} className="px-3 py-1.5 rounded-full border bg-background text-sm flex items-center gap-1.5">
                  {cs.name}
                  <span className="text-xs text-muted-foreground">· {LEVEL_LABELS[cs.level] ?? cs.level}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Experiences */}
        {candidate.experiences.length > 0 && (
          <div className="rounded-xl border bg-card p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Briefcase size={16} /> Expériences
            </h2>
            <div className="space-y-4">
              {candidate.experiences.map((exp) => (
                <div key={exp.id} className="border-l-2 border-accent/30 pl-4">
                  <p className="font-medium text-sm text-foreground">{exp.title}</p>
                  <p className="text-sm text-muted-foreground">{exp.company}{exp.location && ` · ${exp.location}`}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {exp.startDate.toISOString().slice(0, 7)} — {exp.isCurrent ? "Présent" : exp.endDate?.toISOString().slice(0, 7) ?? ""}
                  </p>
                  {exp.description && <p className="text-xs text-muted-foreground mt-1">{exp.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Educations */}
        {candidate.educations.length > 0 && (
          <div className="rounded-xl border bg-card p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <GraduationCap size={16} /> Formations
            </h2>
            <div className="space-y-4">
              {candidate.educations.map((edu) => (
                <div key={edu.id} className="border-l-2 border-accent/30 pl-4">
                  <p className="font-medium text-sm text-foreground">{edu.degree}</p>
                  <p className="text-sm text-muted-foreground">{edu.institution}{edu.fieldOfStudy && ` · ${edu.fieldOfStudy}`}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {edu.startDate.toISOString().slice(0, 7)} — {edu.isCurrent ? "Présent" : edu.endDate?.toISOString().slice(0, 7) ?? ""}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
