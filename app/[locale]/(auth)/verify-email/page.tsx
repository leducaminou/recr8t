"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { MailCheck, Loader2 } from "lucide-react";
import { resendVerificationEmail } from "@/actions/auth";

export default function VerifyEmailPage() {
  const t = useTranslations("auth.verifyEmail");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");

  async function handleResend() {
    setStatus("loading");
    const result = await resendVerificationEmail();
    setStatus(result.success ? "sent" : "error");
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm p-8 text-center">
      <div className="flex justify-center mb-4">
        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-accent/10">
          <MailCheck size={28} className="text-accent" />
        </div>
      </div>

      <h1 className="text-2xl font-bold text-foreground mb-2">{t("title")}</h1>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">
        {t("description")}
      </p>

      <button
        onClick={handleResend}
        disabled={status === "loading" || status === "sent"}
        className="inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60 transition"
      >
        {status === "loading" && <Loader2 size={15} className="animate-spin" />}
        {t("resend")}
      </button>

      {status === "sent" && (
        <p className="mt-3 text-sm text-success">{t("resendSuccess")}</p>
      )}
      {status === "error" && (
        <p className="mt-3 text-sm text-destructive">{t("resendError")}</p>
      )}

      <p className="mt-6 text-xs text-muted-foreground">
        <a href={`/${locale}/login`} className="hover:underline">
          Retour à la connexion
        </a>
      </p>
    </div>
  );
}
