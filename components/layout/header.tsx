"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useSession, signOut } from "next-auth/react";
import {
  Sun, Moon, Globe, LogIn, UserPlus, Menu,
  Briefcase, Building2, LayoutDashboard, LogOut, ChevronRight,
} from "lucide-react";
import Image from "next/image";
import {
  Sheet, SheetTrigger, SheetContent, SheetClose,
} from "@/components/ui/sheet";

export function Header() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();

  const otherLocale = locale === "fr" ? "en" : "fr";
  const isDark = theme === "dark";

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* Logo */}
          <Link href={`/${locale}`} className="flex items-center shrink-0">
            <Image
              src="/logo.png"
              alt="Recr8t"
              width={120}
              height={36}
              className="h-8 w-auto object-contain"
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href={`/${locale}/jobs`}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {t("jobs")}
            </Link>
            <Link
              href={`/${locale}/companies`}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {t("companies")}
            </Link>
          </nav>

          {/* Desktop right actions */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link
              href={`/${otherLocale}`}
              className="flex items-center gap-1 p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-sm"
              aria-label={t("language")}
            >
              <Globe size={16} />
              <span className="uppercase text-xs font-medium">{otherLocale}</span>
            </Link>

            {session ? (
              <div className="flex items-center gap-2">
                <Link
                  href={`/${locale}/dashboard`}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold text-accent border border-accent/40 rounded-lg bg-accent/5 hover:bg-accent/10 hover:border-accent/60 transition-colors"
                >
                  <LayoutDashboard size={15} aria-hidden="true" />
                  {t("dashboard")}
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: `/${locale}` })}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium text-muted-foreground border border-border rounded-lg hover:text-destructive hover:border-destructive/40 hover:bg-destructive/5 transition-colors"
                >
                  <LogOut size={15} aria-hidden="true" />
                  {t("logout")}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href={`/${locale}/login`}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground border border-border rounded-md hover:bg-muted transition-colors"
                >
                  <LogIn size={15} />
                  {t("login")}
                </Link>
                <Link
                  href={`/${locale}/register/candidate`}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-accent text-accent-foreground rounded-md hover:bg-accent/90 transition-colors"
                >
                  <UserPlus size={15} />
                  {t("register")}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile right: utilities + burger */}
          <div className="flex md:hidden items-center gap-1">
            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link
              href={`/${otherLocale}`}
              className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label={t("language")}
            >
              <Globe size={18} />
            </Link>

            <Sheet>
              <SheetTrigger asChild>
                <button
                  className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  aria-label="Menu"
                >
                  <Menu size={20} />
                </button>
              </SheetTrigger>

              <SheetContent side="right" className="w-full max-w-[320px] p-0 flex flex-col">
                {/* Sheet header */}
                <div className="flex items-center justify-between px-5 h-16 border-b border-border shrink-0">
                  <SheetClose asChild>
                    <Link href={`/${locale}`} className="flex items-center">
                      <Image
                        src="/logo.png"
                        alt="Recr8t"
                        width={100}
                        height={30}
                        className="h-7 w-auto object-contain"
                      />
                    </Link>
                  </SheetClose>
                </div>

                {/* Nav links */}
                <nav className="flex flex-col px-3 pt-4 gap-1 flex-1 overflow-y-auto">
                  <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                    Explorer
                  </p>

                  <SheetClose asChild>
                    <Link
                      href={`/${locale}/jobs`}
                      className="flex items-center justify-between px-3 py-3.5 rounded-xl text-foreground hover:bg-muted active:bg-muted/70 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-accent/10 text-accent">
                          <Briefcase size={17} />
                        </div>
                        <span className="text-sm font-medium">{t("jobs")}</span>
                      </div>
                      <ChevronRight size={16} className="text-muted-foreground/50 group-hover:text-muted-foreground transition-colors" />
                    </Link>
                  </SheetClose>

                  <SheetClose asChild>
                    <Link
                      href={`/${locale}/companies`}
                      className="flex items-center justify-between px-3 py-3.5 rounded-xl text-foreground hover:bg-muted active:bg-muted/70 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-accent/10 text-accent">
                          <Building2 size={17} />
                        </div>
                        <span className="text-sm font-medium">{t("companies")}</span>
                      </div>
                      <ChevronRight size={16} className="text-muted-foreground/50 group-hover:text-muted-foreground transition-colors" />
                    </Link>
                  </SheetClose>

                  {session && (
                    <>
                      <div className="h-px bg-border my-3 mx-3" />
                      <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                        Mon compte
                      </p>
                      <SheetClose asChild>
                        <Link
                          href={`/${locale}/dashboard`}
                          className="flex items-center justify-between px-3 py-3.5 rounded-xl text-foreground hover:bg-muted active:bg-muted/70 transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-accent/10 text-accent">
                              <LayoutDashboard size={17} />
                            </div>
                            <span className="text-sm font-medium">{t("dashboard")}</span>
                          </div>
                          <ChevronRight size={16} className="text-muted-foreground/50 group-hover:text-muted-foreground transition-colors" />
                        </Link>
                      </SheetClose>
                    </>
                  )}
                </nav>

                {/* Sheet footer: CTAs */}
                <div className="px-4 pb-8 pt-4 border-t border-border shrink-0 flex flex-col gap-2.5">
                  {session ? (
                    <SheetClose asChild>
                      <button
                        onClick={() => signOut({ callbackUrl: `/${locale}` })}
                        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      >
                        <LogOut size={16} />
                        {t("logout")}
                      </button>
                    </SheetClose>
                  ) : (
                    <>
                      <SheetClose asChild>
                        <Link
                          href={`/${locale}/register/candidate`}
                          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-accent text-accent-foreground text-sm font-semibold hover:bg-accent/90 active:scale-[0.98] transition-all"
                        >
                          <UserPlus size={16} />
                          {t("register")}
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link
                          href={`/${locale}/login`}
                          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-border bg-card text-foreground text-sm font-medium hover:bg-muted active:scale-[0.98] transition-all"
                        >
                          <LogIn size={16} />
                          {t("login")}
                        </Link>
                      </SheetClose>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>

        </div>
      </div>
    </header>
  );
}
