"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";

export interface BottomNavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  activeIcon?: React.ReactNode;
  badge?: number;
}

interface BottomNavProps {
  items: BottomNavItem[];
}

export function BottomNav({ items }: BottomNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (pathname === href || (href !== "/" && pathname.startsWith(href))) return;
    e.preventDefault();
    setPendingHref(href);
    startTransition(() => {
      router.push(href);
    });
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-sm border-t border-border safe-area-pb">
      <div className="flex items-center justify-around h-16 px-1">
        {items.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          const isLoading = pendingHref === item.href && isPending;
          const isDisabled = isPending && !isLoading;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => handleClick(e, item.href)}
              aria-busy={isLoading}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full py-2 px-1 rounded-xl transition-colors",
                isActive ? "text-accent" : "text-muted-foreground active:text-foreground",
                isDisabled && "opacity-40 pointer-events-none"
              )}
            >
              {isActive && !isLoading && (
                <motion.div
                  layoutId="bottom-nav-indicator"
                  className="absolute inset-x-2 top-1.5 h-0.5 rounded-full bg-accent"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <span className="relative">
                {isLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : isActive && item.activeIcon ? (
                  item.activeIcon
                ) : (
                  item.icon
                )}
                {!isLoading && item.badge != null && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] rounded-full bg-destructive text-white text-[8px] font-bold flex items-center justify-center px-0.5">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </span>
              <span className={cn("text-[10px] font-medium leading-tight", isActive ? "text-accent" : "")}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
