"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function TopProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const [width, setWidth] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevRoute = useRef<string>("");

  const currentRoute = pathname + searchParams.toString();

  useEffect(() => {
    if (prevRoute.current === currentRoute) return;

    // New route started loading
    if (prevRoute.current !== "") {
      setActive(true);
      setWidth(0);

      // Fast initial jump to 30%
      requestAnimationFrame(() => setWidth(30));

      // Increment toward 85%
      timerRef.current = setTimeout(() => setWidth(70), 150);
      timerRef.current = setTimeout(() => setWidth(85), 400);
    }
    prevRoute.current = currentRoute;

    // Page settled — complete bar
    const completeTimer = setTimeout(() => {
      setWidth(100);
      const hideTimer = setTimeout(() => {
        setActive(false);
        setWidth(0);
      }, 300);
      return () => clearTimeout(hideTimer);
    }, 50);

    return () => {
      clearTimeout(completeTimer);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentRoute]);

  if (!active && width === 0) return null;

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={width}
      className="fixed top-0 left-0 right-0 z-[9999] h-[2px] pointer-events-none"
    >
      <div
        className="h-full bg-accent transition-[width] ease-out"
        style={{
          width: `${width}%`,
          transitionDuration: width === 100 ? "200ms" : "400ms",
          opacity: active ? 1 : 0,
          transition: width === 100 ? "width 200ms ease-out, opacity 300ms ease 200ms" : "width 400ms ease-out",
        }}
      />
    </div>
  );
}
