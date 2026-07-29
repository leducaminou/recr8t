"use client";

import { useState, useTransition, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Building2, MapPin, Briefcase, Monitor, BadgeCheck,
  Search, SlidersHorizontal, X, Heart, Banknote,
  Clock, ChevronRight, TrendingUp, Loader2, LayoutGrid, List,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface Job {
  id: string;
  title: string;
  slug: string;
  company: { name: string; logo: string | null; slug: string; isVerified: boolean };
  jobCategory: { name: string };
  sector: { name: string };
  contractType: { name: string };
  experienceLevel: { name: string };
  country: { name: string };
  city: { name: string } | null;
  isRemote: boolean;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  publishedAt: string | null;
  skills: string[];
  matchScore: number | null;
  isFavorite: boolean;
}

interface Filters {
  sectors: { id: string; name: string }[];
  contractTypes: { id: string; name: string; slug: string }[];
  experienceLevels: { id: string; name: string }[];
  countries: { id: string; name: string }[];
}

interface Props {
  jobs: Job[];
  total: number;
  nextCursor: string | null;
  filters: Filters;
  initialParams: {
    q?: string;
    sectorId?: string;
    contractTypeId?: string;
    contractTypeSlug?: string;
    countryId?: string;
    experienceLevelId?: string;
    isRemote?: boolean;
  };
  locale: string;
  isLoggedIn: boolean;
}

const QUICK_FILTERS = [
  { label: "CDI", param: "contractTypeSlug", value: "cdi" },
  { label: "Freelance", param: "contractTypeSlug", value: "freelance" },
  { label: "Stage", param: "contractTypeSlug", value: "stage" },
  { label: "Remote", param: "isRemote", value: "true" },
];

function daysAgo(date: string | null): string {
  if (!date) return "";
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Hier";
  return `Il y a ${diff}j`;
}

function formatSalary(min: number | null, max: number | null, currency: string | null): string | null {
  if (!min && !max) return null;
  const fmt = (n: number) => n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)} ${currency ?? "XAF"}`;
  if (min) return `${fmt(min)}+ ${currency ?? "XAF"}`;
  return `≤ ${fmt(max!)} ${currency ?? "XAF"}`;
}

function getMatchColor(score: number) {
  if (score >= 75) return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400";
  if (score >= 50) return "bg-accent/10 text-accent";
  return "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400";
}

export function SearchJobsClient({
  jobs, total, nextCursor, filters, initialParams, locale, isLoggedIn,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [q, setQ] = useState(initialParams.q ?? "");
  const [sectorId, setSectorId] = useState(initialParams.sectorId ?? "");
  const [contractTypeId, setContractTypeId] = useState(initialParams.contractTypeId ?? "");
  const [contractTypeSlug, setContractTypeSlug] = useState(initialParams.contractTypeSlug ?? "");
  const [countryId, setCountryId] = useState(initialParams.countryId ?? "");
  const [experienceLevelId, setExperienceLevelId] = useState(initialParams.experienceLevelId ?? "");
  const [isRemote, setIsRemote] = useState(initialParams.isRemote ?? false);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const buildQuery = useCallback((overrides: Record<string, string | boolean | undefined> = {}) => {
    const sp = new URLSearchParams();
    const cur = { q, sectorId, contractTypeId, contractTypeSlug, countryId, experienceLevelId, isRemote, ...overrides };
    if (cur.q) sp.set("q", cur.q as string);
    if (cur.sectorId) sp.set("sectorId", cur.sectorId as string);
    if (cur.contractTypeId) sp.set("contractTypeId", cur.contractTypeId as string);
    if (cur.contractTypeSlug) sp.set("contractTypeSlug", cur.contractTypeSlug as string);
    if (cur.countryId) sp.set("countryId", cur.countryId as string);
    if (cur.experienceLevelId) sp.set("experienceLevelId", cur.experienceLevelId as string);
    if (cur.isRemote) sp.set("isRemote", "true");
    return sp.toString();
  }, [q, sectorId, contractTypeId, contractTypeSlug, countryId, experienceLevelId, isRemote]);

  function applyFilter(key: string, value: string | boolean) {
    const setters: Record<string, (v: string | boolean) => void> = {
      sectorId: setSectorId as (v: string | boolean) => void,
      contractTypeId: setContractTypeId as (v: string | boolean) => void,
      contractTypeSlug: setContractTypeSlug as (v: string | boolean) => void,
      countryId: setCountryId as (v: string | boolean) => void,
      experienceLevelId: setExperienceLevelId as (v: string | boolean) => void,
      isRemote: setIsRemote as (v: string | boolean) => void,
    };
    setters[key]?.(value);
    const qs = buildQuery({ [key]: value });
    startTransition(() => router.push(`${pathname}?${qs}`, { scroll: false }));
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    startTransition(() => router.push(`${pathname}?${buildQuery()}`, { scroll: false }));
  }

  function resetAll() {
    setSectorId(""); setContractTypeId(""); setContractTypeSlug("");
    setCountryId(""); setExperienceLevelId(""); setIsRemote(false);
    startTransition(() => router.push(pathname, { scroll: false }));
  }

  const activeFilterCount = [sectorId, contractTypeId, contractTypeSlug, countryId, experienceLevelId, isRemote].filter(Boolean).length;

  const FilterPanel = (
    <div className="space-y-5">
      <div>
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Secteur</Label>
        <Select value={sectorId || "_all"} onValueChange={(v) => applyFilter("sectorId", v === "_all" ? "" : v)}>
          <SelectTrigger className="mt-1.5 h-9 text-sm">
            <SelectValue placeholder="Tous les secteurs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="_all">Tous les secteurs</SelectItem>
            {filters.sectors.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Contrat</Label>
        <Select
          value={contractTypeId || contractTypeSlug || "_all"}
          onValueChange={(v) => {
            if (v === "_all") {
              setContractTypeId(""); setContractTypeSlug("");
              startTransition(() => router.push(`${pathname}?${buildQuery({ contractTypeId: "", contractTypeSlug: "" })}`, { scroll: false }));
            } else {
              const ct = filters.contractTypes.find((c) => c.id === v);
              if (ct) { setContractTypeId(ct.id); setContractTypeSlug(""); }
              startTransition(() => router.push(`${pathname}?${buildQuery({ contractTypeId: v, contractTypeSlug: "" })}`, { scroll: false }));
            }
          }}
        >
          <SelectTrigger className="mt-1.5 h-9 text-sm">
            <SelectValue placeholder="Tous les contrats" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="_all">Tous les contrats</SelectItem>
            {filters.contractTypes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pays</Label>
        <Select value={countryId || "_all"} onValueChange={(v) => applyFilter("countryId", v === "_all" ? "" : v)}>
          <SelectTrigger className="mt-1.5 h-9 text-sm">
            <SelectValue placeholder="Tous les pays" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="_all">Tous les pays</SelectItem>
            {filters.countries.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Expérience</Label>
        <Select value={experienceLevelId || "_all"} onValueChange={(v) => applyFilter("experienceLevelId", v === "_all" ? "" : v)}>
          <SelectTrigger className="mt-1.5 h-9 text-sm">
            <SelectValue placeholder="Tous niveaux" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="_all">Tous niveaux</SelectItem>
            {filters.experienceLevels.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <Switch id="remote" checked={isRemote} onCheckedChange={(v) => applyFilter("isRemote", v)} />
        <Label htmlFor="remote" className="cursor-pointer text-sm">Télétravail uniquement</Label>
      </div>

      {activeFilterCount > 0 && (
        <button
          onClick={resetAll}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <X size={12} />
          Réinitialiser les filtres ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Offres d&apos;emploi</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {total > 0 ? `${total} offre${total > 1 ? "s" : ""} disponible${total > 1 ? "s" : ""}` : "Aucune offre pour le moment"}
        </p>
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Métier, entreprise, mots-clés..."
            className="pl-9 h-10"
          />
        </div>
        <Button type="submit" disabled={isPending} className="bg-accent text-accent-foreground hover:bg-accent/90 h-10 gap-2 shrink-0">
          {isPending ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
          Rechercher
        </Button>

        {/* Mobile filter */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="md:hidden h-10 w-10 p-0 relative shrink-0">
              <SlidersHorizontal size={16} />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-white text-[9px] flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader><SheetTitle>Filtres</SheetTitle></SheetHeader>
            <div className="mt-5">{FilterPanel}</div>
          </SheetContent>
        </Sheet>
      </form>

      {/* Quick filters */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        {QUICK_FILTERS.map((f) => {
          const isActive = f.param === "isRemote" ? isRemote : contractTypeSlug === f.value;
          return (
            <button
              key={f.label}
              onClick={() => {
                if (f.param === "isRemote") {
                  applyFilter("isRemote", !isRemote);
                } else {
                  const newVal = contractTypeSlug === f.value ? "" : f.value;
                  setContractTypeSlug(newVal);
                  setContractTypeId("");
                  startTransition(() => router.push(`${pathname}?${buildQuery({ contractTypeSlug: newVal, contractTypeId: "" })}`, { scroll: false }));
                }
              }}
              className={cn(
                "text-xs px-3 py-1.5 rounded-full border transition-all",
                isActive
                  ? "border-accent bg-accent/10 text-accent font-medium"
                  : "border-border hover:border-accent/50 hover:text-accent text-muted-foreground"
              )}
            >
              {f.label}
              {isActive && <X size={10} className="inline ml-1.5" />}
            </button>
          );
        })}

        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setViewMode("list")}
            className={cn("p-1.5 rounded-md transition-colors", viewMode === "list" ? "bg-accent/10 text-accent" : "text-muted-foreground hover:text-foreground")}
            aria-label="Vue liste"
          >
            <List size={15} />
          </button>
          <button
            onClick={() => setViewMode("grid")}
            className={cn("p-1.5 rounded-md transition-colors", viewMode === "grid" ? "bg-accent/10 text-accent" : "text-muted-foreground hover:text-foreground")}
            aria-label="Vue grille"
          >
            <LayoutGrid size={15} />
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar — desktop only */}
        <aside className="hidden md:block w-56 shrink-0 space-y-6">
          <div className="sticky top-24">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">Filtres</p>
            {FilterPanel}
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          {isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="p-5 rounded-xl border border-border">
                  <div className="flex gap-3">
                    <Skeleton className="w-11 h-11 rounded-xl shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-1/3" />
                      <div className="flex gap-2 pt-1">
                        <Skeleton className="h-5 w-14 rounded-full" />
                        <Skeleton className="h-5 w-20 rounded-full" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-border rounded-xl bg-card">
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-3">
                <Briefcase size={22} className="text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground mb-1">Aucune offre trouvée</p>
              <p className="text-xs text-muted-foreground mb-4">Essayez d'élargir vos critères de recherche</p>
              {activeFilterCount > 0 && (
                <button onClick={resetAll} className="text-xs text-accent hover:underline">
                  Réinitialiser les filtres
                </button>
              )}
            </div>
          ) : viewMode === "list" ? (
            <div className="space-y-2.5">
              {jobs.map((job) => <JobCardList key={job.id} job={job} locale={locale} />)}
              {nextCursor && <LoadMoreButton cursor={nextCursor} buildQuery={buildQuery} />}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {jobs.map((job) => <JobCardGrid key={job.id} job={job} locale={locale} />)}
              {nextCursor && <div className="col-span-full"><LoadMoreButton cursor={nextCursor} buildQuery={buildQuery} /></div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function JobCardList({ job, locale }: { job: Job; locale: string }) {
  const salary = formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency);
  const published = daysAgo(job.publishedAt);
  const isNew = job.publishedAt && (Date.now() - new Date(job.publishedAt).getTime()) < 48 * 3600_000;

  return (
    <Link
      href={`/${locale}/jobs/${job.slug}`}
      className="group flex items-start gap-4 p-4 rounded-xl border border-border bg-card hover:border-accent/40 hover:shadow-sm transition-all duration-200"
    >
      {/* Logo */}
      <div className="w-11 h-11 rounded-xl border border-border bg-muted flex items-center justify-center shrink-0 overflow-hidden">
        {job.company.logo ? (
          <Image src={job.company.logo} alt={job.company.name} width={44} height={44} className="object-contain" />
        ) : (
          <Building2 size={18} className="text-muted-foreground" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors truncate">
                {job.title}
              </h2>
              {isNew && (
                <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded-full bg-accent/10 text-accent font-semibold">
                  Nouveau
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-xs text-muted-foreground truncate">{job.company.name}</span>
              {job.company.isVerified && <BadgeCheck size={12} className="text-emerald-500 shrink-0" />}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {job.matchScore !== null && (
              <span className={cn("text-[11px] px-2 py-0.5 rounded-full font-semibold flex items-center gap-1", getMatchColor(job.matchScore))}>
                <TrendingUp size={10} />
                {job.matchScore}%
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">{published}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-2.5">
          <Badge variant="secondary" className="text-[11px] gap-1 font-normal">
            <Briefcase size={9} /> {job.contractType.name}
          </Badge>
          <Badge variant="secondary" className="text-[11px] gap-1 font-normal">
            <MapPin size={9} />
            {job.city ? `${job.city.name}, ${job.country.name}` : job.country.name}
          </Badge>
          {job.isRemote && (
            <Badge variant="secondary" className="text-[11px] gap-1 font-normal">
              <Monitor size={9} /> Remote
            </Badge>
          )}
          {salary && (
            <Badge variant="outline" className="text-[11px] gap-1 font-normal text-foreground">
              <Banknote size={9} /> {salary}
            </Badge>
          )}
          {job.skills.slice(0, 2).map((sk) => (
            <Badge key={sk} variant="outline" className="text-[11px] font-normal">{sk}</Badge>
          ))}
        </div>
      </div>

      <ChevronRight size={16} className="text-muted-foreground/40 group-hover:text-accent shrink-0 mt-1 transition-colors hidden sm:block" />
    </Link>
  );
}

function JobCardGrid({ job, locale }: { job: Job; locale: string }) {
  const salary = formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency);
  const published = daysAgo(job.publishedAt);
  const isNew = job.publishedAt && (Date.now() - new Date(job.publishedAt).getTime()) < 48 * 3600_000;

  return (
    <Link
      href={`/${locale}/jobs/${job.slug}`}
      className="group flex flex-col h-full p-4 rounded-xl border border-border bg-card hover:border-accent/40 hover:shadow-sm transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="w-10 h-10 rounded-lg border border-border bg-muted flex items-center justify-center overflow-hidden shrink-0">
          {job.company.logo ? (
            <Image src={job.company.logo} alt={job.company.name} width={40} height={40} className="object-contain" />
          ) : (
            <Building2 size={16} className="text-muted-foreground" />
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {job.matchScore !== null && (
            <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-bold", getMatchColor(job.matchScore))}>
              {job.matchScore}%
            </span>
          )}
          {isNew && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent/10 text-accent font-semibold">New</span>}
        </div>
      </div>

      <h2 className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-2 mb-1">
        {job.title}
      </h2>
      <div className="flex items-center gap-1 mb-3">
        <span className="text-xs text-muted-foreground truncate">{job.company.name}</span>
        {job.company.isVerified && <BadgeCheck size={11} className="text-emerald-500 shrink-0" />}
      </div>

      <div className="flex flex-wrap gap-1 mb-3 mt-auto">
        <Badge variant="secondary" className="text-[10px] font-normal">{job.contractType.name}</Badge>
        <Badge variant="secondary" className="text-[10px] gap-0.5 font-normal">
          <MapPin size={8} />
          {job.city ? `${job.city.name}` : job.country.name}
        </Badge>
        {job.isRemote && <Badge variant="secondary" className="text-[10px] gap-0.5 font-normal"><Monitor size={8} /> Remote</Badge>}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border">
        {salary ? (
          <span className="text-xs font-medium text-foreground flex items-center gap-1">
            <Banknote size={11} className="text-accent" /> {salary}
          </span>
        ) : <span />}
        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
          <Clock size={10} /> {published}
        </span>
      </div>
    </Link>
  );
}

function LoadMoreButton({ cursor, buildQuery }: { cursor: string; buildQuery: (o?: Record<string, string | boolean | undefined>) => string }) {
  return (
    <div className="text-center pt-4">
      <Link
        href={`?${new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(buildQuery())), cursor }).toString()}`}
        className="inline-flex items-center gap-2 px-5 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:border-accent/50 hover:text-accent transition-all"
      >
        Charger plus d&apos;offres
        <ChevronRight size={14} />
      </Link>
    </div>
  );
}
