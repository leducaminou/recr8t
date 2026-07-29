import { Skeleton } from "@/components/ui/skeleton";

export default function JobsLoading() {
  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="mb-6 space-y-1">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-32" />
      </div>

      <div className="flex gap-2 mb-4">
        <Skeleton className="flex-1 h-10 rounded-lg" />
        <Skeleton className="w-28 h-10 rounded-lg" />
      </div>

      <div className="flex gap-2 mb-6">
        {[60, 70, 52, 64].map((w, i) => <Skeleton key={i} className={`h-7 w-${w === 60 ? "14" : w === 70 ? "16" : w === 52 ? "12" : "14"} rounded-full`} />)}
      </div>

      <div className="flex gap-8">
        <aside className="hidden md:block w-56 shrink-0 space-y-4">
          <Skeleton className="h-3 w-12" />
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-9 w-full rounded-lg" />)}
        </aside>
        <div className="flex-1 space-y-2.5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-start gap-4 p-4 rounded-xl border border-border bg-card">
              <Skeleton className="w-11 h-11 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
                <div className="flex gap-1.5 pt-1">
                  <Skeleton className="h-5 w-12 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
