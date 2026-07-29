import { MailCheck } from "lucide-react";
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { OnboardingSteps } from "@/components/company/onboarding-steps";

export default async function CompanyVerifyEmailPage() {
  const locale = await getLocale();

  return (
    <div className="max-w-lg mx-auto py-12 px-4">
      <OnboardingSteps steps={[
        { label: "Email", current: true },
        { label: "Documents" },
        { label: "Validation" },
      ]} />

      <div className="rounded-xl border bg-card p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center">
            <MailCheck size={28} className="text-accent" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-foreground mb-2">Vérifiez votre email</h1>
        <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">
          Un email de vérification vous a été envoyé. Cliquez sur le lien pour activer votre compte.
        </p>
        <Link
          href={`/${locale}/company/onboarding/documents`}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition"
        >
          J&apos;ai vérifié mon email →
        </Link>
        <p className="text-xs text-muted-foreground mt-4">
          Pas reçu ?{" "}
          <Link href={`/${locale}/verify-email`} className="text-accent hover:underline">
            Renvoyer l&apos;email
          </Link>
        </p>
      </div>
    </div>
  );
}
