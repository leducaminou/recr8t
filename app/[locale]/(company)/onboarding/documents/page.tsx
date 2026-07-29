import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { OnboardingSteps } from "@/components/company/onboarding-steps";
import { DocumentUploadWrapper } from "./document-upload-wrapper";

export default async function CompanyDocumentsPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id, role: "OWNER" },
    include: { company: true },
  });

  if (!membership) redirect(`/${locale}/company/onboarding/verify-email`);

  const company = membership.company;

  if (company.status === "UNDER_REVIEW" || company.status === "VERIFIED") {
    redirect(`/${locale}/company/onboarding/pending`);
  }

  const existingDocs = await prisma.companyDocument.findMany({
    where: { companyId: company.id },
    select: { type: true, fileName: true, status: true },
  });

  return (
    <div className="max-w-lg mx-auto py-12 px-4">
      <OnboardingSteps steps={[
        { label: "Email", done: !!session.user.emailVerified },
        { label: "Documents", current: true },
        { label: "Validation" },
      ]} />

      <div className="rounded-xl border bg-card p-8">
        <h1 className="text-xl font-bold text-foreground mb-1">Documents légaux</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Téléversez vos documents pour vérification. Délai : 24h ouvrées.
        </p>

        <DocumentUploadWrapper
          companyId={company.id}
          companyType={company.type}
          locale={locale}
          existingDocs={existingDocs}
        />
      </div>
    </div>
  );
}
