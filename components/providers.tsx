"use client";

import { Suspense } from "react";
import { SessionProvider } from "next-auth/react";
import { TopProgress } from "@/components/ui/top-progress";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <Suspense fallback={null}>
        <TopProgress />
      </Suspense>
      {children}
    </SessionProvider>
  );
}
