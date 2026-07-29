import { Skeleton } from "@/components/ui/skeleton";

interface AdminTableSkeletonProps {
  rows?: number;
  cols?: number;
}

export function AdminTableSkeleton({ rows = 8, cols = 5 }: AdminTableSkeletonProps) {
  return (
    <div className="space-y-6">
      {/* Tab filters skeleton */}
      <div className="flex items-center gap-1 border-b border-border pb-0">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-t" />
        ))}
      </div>

      {/* Table skeleton */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="bg-muted/30 border-b border-border px-4 py-3 flex gap-4">
          {[...Array(cols)].map((_, i) => (
            <Skeleton key={i} className="h-3 w-20 rounded" />
          ))}
        </div>
        <div className="divide-y divide-border">
          {[...Array(rows)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3.5">
              <div className="flex items-center gap-2 flex-1">
                <Skeleton className="w-7 h-7 rounded-full shrink-0" />
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-32 rounded" />
                  <Skeleton className="h-3 w-24 rounded" />
                </div>
              </div>
              {[...Array(cols - 2)].map((_, j) => (
                <Skeleton key={j} className="h-3 w-16 rounded hidden md:block" />
              ))}
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Skeleton className="h-7 w-48 rounded" />
        <Skeleton className="h-4 w-64 rounded" />
      </div>
      <AdminTableSkeleton />
    </div>
  );
}
