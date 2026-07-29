"use client";

import Link from "next/link";
import { Search, MapPin, ArrowRight } from "lucide-react";

interface HeroSearchProps {
  locale: string;
  searchPlaceholder: string;
  locationPlaceholder: string;
  searchButtonLabel: string;
  filters: { label: string; value: string }[];
}

export function HeroSearch({
  locale,
  searchPlaceholder,
  locationPlaceholder,
  searchButtonLabel,
  filters,
}: HeroSearchProps) {
  return (
    <>
      <form
        action={`/${locale}/jobs`}
        method="get"
        className="flex flex-col sm:flex-row gap-2 p-2 rounded-xl border bg-card shadow-sm"
      >
        <div className="flex items-center gap-2 flex-1 px-3">
          <Search size={18} className="text-muted-foreground shrink-0" />
          <input
            name="q"
            type="text"
            placeholder={searchPlaceholder}
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 border-l">
          <MapPin size={18} className="text-muted-foreground shrink-0" />
          <input
            name="location"
            type="text"
            placeholder={locationPlaceholder}
            className="w-40 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition"
        >
          {searchButtonLabel}
          <ArrowRight size={15} />
        </button>
      </form>

      <div className="flex flex-wrap justify-center gap-2 mt-4">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={`/${locale}/jobs?contract=${encodeURIComponent(f.value)}`}
            className="px-3 py-1 rounded-full border text-sm text-muted-foreground hover:text-foreground hover:border-accent hover:bg-accent/5 transition-colors"
          >
            {f.label}
          </Link>
        ))}
      </div>
    </>
  );
}
