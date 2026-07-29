import { Clock } from "lucide-react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { OnboardingSteps } from "@/components/company/onboarding-steps";

export default async function CompanyPendingPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: { company: true },
  });

  if (membership?.company.status === "VERIFIED") {
    redirect(`/${locale}/company/dashboard`);
  }

  return (
    <div className="max-w-lg mx-auto py-12 px-4">
      <OnboardingSteps steps={[
        { label: "Email", done: true },
        { label: "Documents", done: true },
        { label: "Validation", current: true },
      ]} />

      <div className="rounded-xl border bg-card p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-amber-100 dark:bg-amber-950/30 flex items-center justify-center">
            <Clock size={28} className="text-amber-600 dark:text-amber-400" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-foreground mb-2">Validation en cours</h1>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto">
          Nos équipes analysent vos documents. Vous recevrez une réponse par email dans les{" "}
          <strong>24h ouvrées</strong>.
        </p>
        {membership?.company.name && (
          <p className="mt-4 text-xs text-muted-foreground">
            Compte : <span className="font-medium text-foreground">{membership.company.name}</span>
          </p>
        )}
      </div>
    </div>
  );
}
