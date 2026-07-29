import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getLocale } from "next-intl/server";
import type { Metadata } from "next";
import { ApplyFlowClient } from "./apply-flow-client";
import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import Link from "next/link";

interface Props {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await prisma.job.findUnique({
    where: { slug },
    select: { title: true, company: { select: { name: true } } },
  });
  if (!job) return { title: "Offre introuvable" };
  return { title: `Postuler — ${job.title} | Recr8t` };
}

export default async function ApplyPage({ params }: Props) {
  const { slug } = await params;
  const locale = await getLocale();
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect(`/${locale}/login?callbackUrl=/${locale}/jobs/${slug}/apply`);
  }

  const job = await prisma.job.findUnique({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    include: {
      company: { select: { name: true, logo: true, slug: true } },
      contractType: { select: { name: true } },
      country: { select: { name: true } },
      city: { select: { name: true } },
      questions: { orderBy: { order: "asc" } },
    },
  });

  if (!job) notFound();

  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    include: {
      resumeVersions: {
        where: { status: "PUBLISHED" },
        orderBy: [{ isDefault: "desc" }, { publishedAt: "desc" }],
      },
    },
  });

  if (!candidate) {
    redirect(`/${locale}/candidate/dashboard`);
  }

  // Vérifier si déjà candidaté
  const existing = await prisma.application.findUnique({
    where: { jobId_candidateId: { jobId: job.id, candidateId: candidate.id } },
    select: { id: true },
  });
  if (existing) {
    redirect(`/${locale}/candidate/applications/${existing.id}`);
  }

  // Vérifier les prérequis
  const checks = {
    emailVerified: !!session.user.emailVerified,
    kycVerified: candidate.kycStatus === "VERIFIED",
    profileComplete: !!(candidate.firstName && candidate.lastName && candidate.countryId),
    hasCv: candidate.resumeVersions.length > 0,
  };

  const allGood = Object.values(checks).every(Boolean);

  if (!allGood) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-amber-100 dark:bg-amber-950 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={26} className="text-amber-600" />
          </div>
          <h1 className="text-lg font-bold text-foreground mb-2">Votre profil est incomplet</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Vous devez compléter ces étapes avant de postuler à <strong>{job.title}</strong>.
          </p>

          <div className="text-left space-y-3 mb-8">
            <PrereqItem ok={checks.emailVerified} label="Email vérifié" href={`/${locale}/candidate/dashboard`} />
            <PrereqItem ok={checks.kycVerified} label="Identité vérifiée (KYC)" href={`/${locale}/candidate/kyc`} />
            <PrereqItem ok={checks.profileComplete} label="Profil complété (nom, pays)" href={`/${locale}/candidate/profile`} />
            <PrereqItem ok={checks.hasCv} label="Au moins un CV publié" href={`/${locale}/candidate/resume`} />
          </div>

          <div className="flex flex-col gap-2">
            <Link
              href={`/${locale}/candidate/dashboard`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-accent-foreground text-sm font-medium hover:bg-accent/90 transition-colors"
            >
              Compléter mon profil
            </Link>
            <Link
              href={`/${locale}/jobs/${slug}`}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Retour à l&apos;offre
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const defaultResumeId = candidate.resumeVersions.find((rv) => rv.isDefault)?.id ?? candidate.resumeVersions[0]?.id ?? null;

  return (
    <ApplyFlowClient
      job={{
        id: job.id,
        title: job.title,
        slug: job.slug,
        companyName: job.company.name,
        companyLogo: job.company.logo,
        companySlug: job.company.slug,
        contractType: job.contractType.name,
        location: job.city ? `${job.city.name}, ${job.country.name}` : job.country.name,
        isRemote: job.isRemote,
        questions: job.questions.map((q) => ({
          id: q.id,
          text: q.text,
          type: q.type,
          options: q.options as string[] | null,
          isRequired: q.isRequired,
          order: q.order,
        })),
      }}
      resumeVersions={candidate.resumeVersions.map((rv) => ({
        id: rv.id,
        label: rv.label ?? `CV v${rv.versionNumber}`,
        isDefault: rv.isDefault,
        versionNumber: rv.versionNumber,
      }))}
      defaultResumeId={defaultResumeId}
    />
  );
}

function PrereqItem({ ok, label, href }: { ok: boolean; label: string; href: string }) {
  return (
    <div className="flex items-center gap-3">
      {ok ? (
        <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
      ) : (
        <AlertTriangle size={18} className="text-amber-500 shrink-0" />
      )}
      <span className={`text-sm flex-1 ${ok ? "text-muted-foreground line-through" : "text-foreground"}`}>
        {label}
      </span>
      {!ok && (
        <Link href={href} className="text-xs text-accent hover:underline shrink-0">
          Compléter →
        </Link>
      )}
    </div>
  );
}
