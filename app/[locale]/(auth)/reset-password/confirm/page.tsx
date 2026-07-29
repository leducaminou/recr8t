"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { confirmPasswordReset } from "@/actions/auth";

export default function ResetPasswordConfirmPage() {
  const t = useTranslations("auth.resetPassword.confirm");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "expired">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setErrorMsg("Les mots de passe ne correspondent pas");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Minimum 8 caractères");
      return;
    }
    setErrorMsg("");
    setStatus("loading");

    const result = await confirmPasswordReset(token, password);
    if (result.success) {
      setStatus("success");
    } else if (result.error === "TOKEN_EXPIRED") {
      setStatus("expired");
    } else {
      setStatus("error");
      setErrorMsg(result.error ?? "Erreur inconnue");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl border bg-card shadow-sm p-8 text-center">
        <CheckCircle size={40} className="text-success mx-auto mb-4" />
        <h1 className="text-xl font-bold mb-2">{t("success")}</h1>
        <Link href={`/${locale}/login`} className="text-sm text-accent hover:underline">
          Se connecter
        </Link>
      </div>
    );
  }

  if (status === "expired") {
    return (
      <div className="rounded-xl border bg-card shadow-sm p-8 text-center">
        <XCircle size={40} className="text-destructive mx-auto mb-4" />
        <p className="text-sm text-muted-foreground mb-4">{t("tokenExpired")}</p>
        <Link
          href={`/${locale}/reset-password/request`}
          className="text-sm text-accent hover:underline"
        >
          Demander un nouveau lien
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm p-8">
      <h1 className="text-2xl font-bold text-foreground mb-6">{t("title")}</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1.5">
            {t("password")}
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent transition"
          />
        </div>

        <div>
          <label htmlFor="confirm" className="block text-sm font-medium mb-1.5">
            {t("confirmPassword")}
          </label>
          <input
            id="confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent transition"
          />
        </div>

        {errorMsg && (
          <p className="text-sm text-destructive">{errorMsg}</p>
        )}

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
