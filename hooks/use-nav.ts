"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function useNav() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function navigate(href: string) {
    startTransition(() => {
      router.push(href);
    });
  }

  function replace(href: string) {
    startTransition(() => {
      router.replace(href);
    });
  }

  function refresh() {
    startTransition(() => {
      router.refresh();
    });
  }

  return { navigate, replace, refresh, isPending };
}
