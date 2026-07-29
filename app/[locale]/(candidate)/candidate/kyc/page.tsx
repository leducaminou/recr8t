import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { CandidateKycClient } from "./candidate-kyc-client";
import { ShieldCheck, ShieldX, Clock } from "lucide-react";

export default async function CandidateKycPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    include: { kycDocuments: { orderBy: { createdAt: "desc" } } },
  });

  if (!candidate) redirect(`/${locale}/login`);

  if (candidate.kycStatus === "VERIFIED") {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Vérification d&apos;identité</h1>
        <div className="rounded-xl border border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-800 px-6 py-6 flex items-center gap-4">
          <ShieldCheck size={36} className="text-green-600 shrink-0" />
          <div>
            <p className="font-semibold text-green-900 dark:text-green-200">Identité vérifiée ✅</p>
            <p className="text-sm text-green-700 dark:text-green-400 mt-1">
              Votre identité a été vérifiée avec succès. Le badge <strong>CV Vérifié</strong> est actif sur votre profil.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (candidate.kycStatus === "PENDING") {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Vérification d&apos;identité</h1>
        <div className="rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800 px-6 py-6 flex items-center gap-4">
          <Clock size={36} className="text-blue-600 shrink-0" />
          <div>
            <p className="font-semibold text-blue-900 dark:text-blue-200">Vérification en cours</p>
            <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
              Vos documents ont été soumis. Notre équipe les examinera sous 24–48h.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Vérification d&apos;identité</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Téléversez votre CNI ou passeport pour obtenir le badge <strong>CV Vérifié</strong>.
        </p>
      </div>

      {candidate.kycStatus === "REJECTED" && candidate.kycRejectedReason && (
        <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-800 px-5 py-4 flex items-start gap-3">
          <ShieldX size={18} className="text-red-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-900 dark:text-red-200">Refus : {candidate.kycRejectedReason}</p>
            <p className="text-xs text-red-700 dark:text-red-400 mt-0.5">Soumettez de nouveaux documents ci-dessous.</p>
          </div>
        </div>
      )}

      <CandidateKycClient candidateId={candidate.id} existingDocs={candidate.kycDocuments.map((d) => ({ type: d.type, status: d.status, fileName: d.fileName }))} />
    </div>
  );
}
