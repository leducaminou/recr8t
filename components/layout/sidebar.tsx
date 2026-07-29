"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { useSidebar } from "./sidebar-context";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

interface SidebarProps {
  sections?: NavSection[];
  items?: NavItem[];
  className?: string;
  footer?: React.ReactNode;
}

export function Sidebar({ sections, items, className, footer }: SidebarProps) {
  const { collapsed } = useSidebar();
  const pathname = usePathname();
  const locale = useLocale();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleNavClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (pathname === href || pathname.startsWith(href + "/")) return;
    e.preventDefault();
    setPendingHref(href);
    startTransition(() => {
      router.push(href);
    });
  }

  const normalizedSections: NavSection[] =
    sections ?? (items ? [{ items }] : []);

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className={cn(
        "relative flex flex-col border-r bg-background shrink-0 overflow-hidden",
        className
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-14 border-b shrink-0 overflow-hidden">
        <Link
          href={`/${locale}`}
          className={cn(
            "flex items-center shrink-0 transition-all duration-200",
            collapsed ? "w-16 justify-center" : "px-4"
          )}
        >
          {collapsed ? (
            /* Show only the icon mark — clip at ~36px, image renders at natural ratio */
            <div className="w-9 h-7 overflow-hidden flex-shrink-0">
              <Image
                src="/logo.png"
                alt="R"
                width={400}
                height={110}
                className="h-7 w-auto max-w-none"
                priority
              />
            </div>
          ) : (
            <Image
              src="/logo.png"
              alt="Recr8t"
              width={110}
              height={30}
              className="h-7 w-auto"
              priority
            />
          )}
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-5 overflow-y-auto">
        {normalizedSections.map((section, si) => (
          <div key={si} className="space-y-0.5">
            {section.title && !collapsed && (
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
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors group relative",
                    isActive
                      ? "bg-secondary text-accent font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted",
                    isDisabled && "opacity-50 pointer-events-none"
                  )}
                  aria-busy={isLoading}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="shrink-0 relative">
                    {isLoading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      item.icon
                    )}
                    {collapsed && !isLoading && item.badge != null && item.badge > 0 && (
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-500 text-white text-[8px] font-bold flex items-center justify-center">
                        {item.badge > 9 ? "9+" : item.badge}
                      </span>
                    )}
                  </span>
                  <AnimatePresence initial={false}>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 truncate whitespace-nowrap overflow-hidden flex items-center gap-2"
                      >
                        {item.label}
                        {!isLoading && item.badge != null && item.badge > 0 && (
                          <span className="ml-auto shrink-0 min-w-[18px] h-[18px] rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-[10px] font-bold flex items-center justify-center px-1">
                            {item.badge > 99 ? "99+" : item.badge}
                          </span>
                        )}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer slot */}
      {footer && (
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="pb-2"
            >
              {footer}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </motion.aside>
  );
}
