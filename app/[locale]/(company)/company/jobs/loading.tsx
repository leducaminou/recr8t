import { Skeleton } from "@/components/ui/skeleton";

export default function CompanyJobsLoading() {
  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-5">
      <div className="flex items-center justify-between mb-2">
        <Skeleton className="h-6 w-40 rounded" />
        <Skeleton className="h-9 w-36 rounded-lg" />
      </div>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="p-4 rounded-xl border border-border flex items-center justify-between gap-4">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-56 rounded" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-14 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Skeleton className="h-8 w-20 rounded-lg" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
