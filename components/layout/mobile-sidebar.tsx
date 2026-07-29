"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTransition, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "./sidebar-context";
import type { NavSection } from "./sidebar";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";

interface MobileSidebarProps {
  sections: NavSection[];
  footer?: React.ReactNode;
}

export function MobileSidebar({ sections, footer }: MobileSidebarProps) {
  const { mobileOpen, closeMobile } = useSidebar();
  const pathname = usePathname();
  const locale = useLocale();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleNavClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (pathname === href || pathname.startsWith(href + "/")) {
      closeMobile();
      return;
    }
    e.preventDefault();
    setPendingHref(href);
    startTransition(() => {
      router.push(href);
      closeMobile();
    });
  }

  return (
    <Sheet open={mobileOpen} onOpenChange={(open) => !open && closeMobile()}>
      <SheetContent side="left" className="w-[280px] p-0 flex flex-col">
        <SheetTitle className="sr-only">Menu de navigation</SheetTitle>

        {/* Logo */}
        <div className="flex items-center h-14 border-b px-4 shrink-0">
          <Link href={`/${locale}`} onClick={closeMobile} className="flex items-center">
            <Image
              src="/logo.png"
              alt="Recr8t"
              width={110}
              height={30}
              className="h-7 w-auto"
              priority
            />
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-5 overflow-y-auto">
          {sections.map((section, si) => (
            <div key={si} className="space-y-0.5">
              {section.title && (
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 select-none">
                  {section.title}
                </p>
              )}
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(item.href + "/");
                const isLoading = pendingHref === item.href && isPending;
                const isDisabled = isPending && !isLoading;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors",
                      isActive
                        ? "bg-secondary text-accent font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted",
                      isDisabled && "opacity-50 pointer-events-none"
                    )}
                    aria-busy={isLoading}
                  >
                    <span className="shrink-0">
                      {isLoading ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        item.icon
                      )}
                    </span>
                    <span className="flex-1 truncate">{item.label}</span>
                    {!isLoading && item.badge != null && item.badge > 0 && (
                      <span className="shrink-0 min-w-[18px] h-[18px] rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-[10px] font-bold flex items-center justify-center px-1">
                        {item.badge > 99 ? "99+" : item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        {footer && <div className="pb-3">{footer}</div>}
      </SheetContent>
    </Sheet>
  );
}
