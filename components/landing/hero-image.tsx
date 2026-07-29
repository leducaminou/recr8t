"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

interface Props {
  alt: string;
}

export function HeroImage({ alt }: Props) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const src = mounted && resolvedTheme === "dark" ? "/rc-hero-dark.png" : "/rc-hero.png";

  return (
    <Image
      src={src}
      alt={alt}
      width={600}
      height={700}
      priority
      quality={90}
      className="w-full max-w-[320px] sm:max-w-[400px] lg:max-w-[600px] h-auto object-contain drop-shadow-2xl"
    />
  );
}
