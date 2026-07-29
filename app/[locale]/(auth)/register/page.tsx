"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Loader2, Eye, EyeOff, User, Building2, Check, X } from "lucide-react";
import { registerCandidate } from "@/actions/candidates";
import { registerCompany } from "@/actions/companies";
import { signIn } from "next-auth/react";
import { AutocompleteInput } from "@/components/ui/autocomplete-input";

const PASSWORD_RULES = [
  { id: "length", label: "8 to 15 characters", test: (p: string) => p.length >= 8 && p.length <= 15 },
  { id: "upper", label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "lower", label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { id: "number", label: "One number", test: (p: string) => /[0-9]/.test(p) },
  { id: "special", label: "One special character", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

const COMPANY_SIZES = [
  { value: "SIZE_1_10", label: "1 – 10 employees" },
  { value: "SIZE_11_50", label: "11 – 50 employees" },
  { value: "SIZE_51_200", label: "51 – 200 employees" },
  { value: "SIZE_201_1000", label: "201 – 1,000 employees" },
  { value: "SIZE_1000_PLUS", label: "1,000+ employees" },
];

const COMPANY_TYPES = [
  { value: "PME", label: "SME" },
  { value: "GRANDE_ENTREPRISE", label: "Large company" },
  { value: "ONG", label: "NGO / Association" },
  { value: "ECOLE", label: "School / University" },
  { value: "ADMINISTRATION", label: "Public administration" },
  { value: "CABINET_RH", label: "HR / Recruitment firm" },
  { value: "FREELANCE", label: "Freelance recruiter" },
];

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  return (
    <div className="mt-2 p-3 rounded-lg bg-muted/50 border border-border space-y-1.5">
      <p className="text-xs font-medium text-muted-foreground mb-2">Password requirements:</p>
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(password);
        return (
          <div key={rule.id} className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${ok ? "bg-emerald-500" : "bg-muted border border-border"}`}>
              {ok ? <Check size={10} className="text-white" /> : <X size={10} className="text-muted-foreground" />}
            </div>
            <span className={`text-xs ${ok ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`}>
              {rule.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 15) return "Password must be at most 15 characters";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter";
  if (!/[0-9]/.test(password)) return "Password must contain at least one number";
  if (!/[^A-Za-z0-9]/.test(password)) return "Password must contain at least one special character";
  return null;
}

export default function RegisterPage() {
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [step, setStep] = useState<"type" | "form">("type");
  const [accountType, setAccountType] = useState<"candidate" | "company" | null>(null);

  // Common fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Company fields
  const [companyForm, setCompanyForm] = useState({
    companyName: "",
    size: "",
    type: "",
    sectorId: "",
    countryId: "",
    cityId: "",
  });

  function setCompanyField(field: string, value: string) {
    setCompanyForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleCandidateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const pwdError = validatePassword(password);
    if (pwdError) { setError(pwdError); return; }
    if (password !== confirm) { setError("Passwords do not match"); return; }

    setLoading(true);
    const result = await registerCandidate({ email, password });
    setLoading(false);

    if (!result.success) {
      setError(result.error ?? "An error occurred");
      return;
    }

    await signIn("credentials", { email, password, redirect: false });
    startTransition(() => router.push(`/${locale}/verify-email`));
  }

  async function handleCompanySubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const pwdError = validatePassword(password);
    if (pwdError) { setError(pwdError); return; }
    if (password !== confirm) { setError("Passwords do not match"); return; }
    if (!companyForm.size || !companyForm.type) {
      setError("Please select company size and type");
      return;
    }

    setLoading(true);
    const result = await registerCompany({
      companyName: companyForm.companyName,
      email,
      password,
      size: companyForm.size as "SIZE_1_10",
      type: companyForm.type as "PME",
      sectorId: companyForm.sectorId || undefined,
      countryId: companyForm.countryId || undefined,
      cityId: companyForm.cityId || undefined,
    });
    setLoading(false);

    if (!result.success) {
      setError(result.error ?? "An error occurred");
      return;
    }

    await signIn("credentials", { email, password, redirect: false });
    startTransition(() => router.push(`/${locale}/company/onboarding/verify-email`));
  }

  const inputCls = "w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition";

  if (step === "type") {
    return (
      <div className="rounded-xl border bg-card shadow-sm p-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Create an account</h1>
        <p className="text-sm text-muted-foreground mb-8">Choose your account type to get started</p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => { setAccountType("candidate"); setStep("form"); }}
            className="p-6 rounded-xl border-2 border-border hover:border-accent hover:bg-accent/5 transition-all text-left group"
          >
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
              <User size={24} className="text-accent" />
            </div>
            <p className="font-semibold text-foreground mb-1">Candidate</p>
            <p className="text-xs text-muted-foreground">Find and apply for job opportunities</p>
          </button>

          <button
            onClick={() => { setAccountType("company"); setStep("form"); }}
            className="p-6 rounded-xl border-2 border-border hover:border-accent hover:bg-accent/5 transition-all text-left group"
          >
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
              <Building2 size={24} className="text-accent" />
            </div>
            <p className="font-semibold text-foreground mb-1">Company</p>
            <p className="text-xs text-muted-foreground">Post jobs and recruit top talent</p>
          </button>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href={`/${locale}/login`} className="text-accent hover:underline font-medium">
            Log in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm p-8">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => { setStep("type"); setError(null); }}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
        >
          ← Back
        </button>
        <div className="flex items-center gap-2">
          {accountType === "candidate" ? (
            <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center">
              <User size={14} className="text-accent" />
            </div>
          ) : (
            <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center">
              <Building2 size={14} className="text-accent" />
            </div>
          )}
          <h1 className="text-xl font-bold text-foreground">
            {accountType === "candidate" ? "Candidate account" : "Company account"}
          </h1>
        </div>
      </div>

      <form onSubmit={accountType === "candidate" ? handleCandidateSubmit : handleCompanySubmit} className="space-y-4">
        {/* Company-specific fields */}
        {accountType === "company" && (
          <>
            <div>
              <label className="block text-sm font-medium mb-1.5">Company name *</label>
              <input
                type="text"
                required
                value={companyForm.companyName}
                onChange={(e) => setCompanyField("companyName", e.target.value)}
                className={inputCls}
                placeholder="My Company Inc."
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">Size *</label>
                <select required value={companyForm.size} onChange={(e) => setCompanyField("size", e.target.value)} className={inputCls}>
                  <option value="">Select...</option>
                  {COMPANY_SIZES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Type *</label>
                <select required value={companyForm.type} onChange={(e) => setCompanyField("type", e.target.value)} className={inputCls}>
                  <option value="">Select...</option>
                  {COMPANY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>

            <AutocompleteInput
              resource="sectors"
              label="Industry sector"
              placeholder="e.g. Technology & Digital"
              onChange={(opt) => setCompanyField("sectorId", opt?.id ?? "")}
              renderOption={(opt) => (
                <span className="flex items-center gap-2">
                  {opt.icon != null && <span>{String(opt.icon)}</span>}
                  <span>{opt.name}</span>
                </span>
              )}
            />

            <AutocompleteInput
              resource="countries"
              label="Country"
              placeholder="e.g. Cameroon"
              onChange={(opt) => { setCompanyField("countryId", opt?.id ?? ""); setCompanyField("cityId", ""); }}
            />

            <AutocompleteInput
              resource="cities"
              label="City"
              placeholder={companyForm.countryId ? "e.g. Douala" : "Select a country first"}
              extraParams={companyForm.countryId ? { countryId: companyForm.countryId } : {}}
              onChange={(opt) => setCompanyField("cityId", opt?.id ?? "")}
            />
          </>
        )}

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1.5">
            {accountType === "company" ? "Professional email *" : "Email address *"}
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className={inputCls}
            placeholder="you@example.com"
          />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1.5">Password *</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={`${inputCls} pr-10`}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <PasswordStrength password={password} />
        </div>

        {/* Confirm password */}
        <div>
          <label htmlFor="confirm" className="block text-sm font-medium mb-1.5">Confirm password *</label>
          <div className="relative">
            <input
              id="confirm"
              type={showConfirm ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              className={`${inputCls} pr-10`}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {confirm && password !== confirm && (
            <p className="text-xs text-destructive mt-1">Passwords do not match</p>
          )}
        </div>

        {error && (
          <div className="rounded-md bg-destructive/10 border border-destructive/20 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || isPending}
          className="w-full flex items-center justify-center gap-2 rounded-md bg-accent text-accent-foreground px-4 py-2.5 text-sm font-medium hover:bg-accent/90 disabled:opacity-60 transition"
        >
          {(loading || isPending) && <Loader2 size={15} className="animate-spin" />}
          {loading || isPending ? "Creating account..." : "Create my account"}
        </button>

        <p className="text-xs text-muted-foreground text-center">
          By creating an account, you agree to our terms of service
        </p>
      </form>

      <div className="mt-6 pt-6 border-t text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href={`/${locale}/login`} className="text-accent hover:underline font-medium">
          Log in
        </Link>
      </div>
    </div>
  );
}
