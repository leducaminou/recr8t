"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Loader2, ArrowLeft } from "lucide-react";
import { requestPasswordReset } from "@/actions/auth";

export default function ResetPasswordRequestPage() {
  const t = useTranslations("auth.resetPassword.request");
  const locale = useLocale();

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    await requestPasswordReset(email);
    // Always show success (security — don't reveal if email exists)
    setStatus("success");
  }

  if (status === "success") {
    return (
      <div className="rounded-xl border bg-card shadow-sm p-8 text-center">
        <h1 className="text-xl font-bold text-foreground mb-2">{t("title")}</h1>
        <p className="text-sm text-muted-foreground mb-6">
          {t("success").replace("{email}", email)}
        </p>
        <Link
          href={`/${locale}/login`}
          className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
        >
          <ArrowLeft size={14} />
          {t("backToLogin")}
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm p-8">
      <Link
        href={`/${locale}/login`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft size={14} />
        {t("backToLogin")}
      </Link>

      <h1 className="text-2xl font-bold text-foreground mb-1">{t("title")}</h1>
      <p className="text-sm text-muted-foreground mb-6">{t("subtitle")}</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
            {t("email")}
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition"
            placeholder="vous@exemple.com"
          />
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full flex items-center justify-center gap-2 rounded-md bg-accent text-accent-foreground px-4 py-2.5 text-sm font-medium hover:bg-accent/90 disabled:opacity-60 transition"
        >
          {status === "loading" && <Loader2 size={15} className="animate-spin" />}
          {t("submit")}
        </button>
      </form>
    </div>
  );
}
