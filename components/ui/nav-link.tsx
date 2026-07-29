"use client";

import * as React from "react";
import Link, { type LinkProps } from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface NavLinkProps extends Omit<LinkProps, "onClick"> {
  className?: string;
  children: React.ReactNode;
  loadingClassName?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

export function NavLink({ className, loadingClassName, children, onClick, href, ...props }: NavLinkProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    if (onClick) onClick(e);
    const hrefStr = typeof href === "string" ? href : String(href);
    startTransition(() => {
      router.push(hrefStr);
    });
  }

  return (
    <Link
      href={href}
      {...props}
      onClick={handleClick}
      className={cn(
        className,
        isPending && (loadingClassName ?? "opacity-60 pointer-events-none")
      )}
      aria-busy={isPending}
    >
      {children}
    </Link>
  );
}
