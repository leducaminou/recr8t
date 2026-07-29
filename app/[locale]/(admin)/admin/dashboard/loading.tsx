import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboardLoading() {
  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div className="space-y-1">
        <Skeleton className="h-7 w-52 rounded" />
        <Skeleton className="h-4 w-72 rounded" />
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="p-5 rounded-xl border border-border space-y-3">
            <Skeleton className="h-3 w-20 rounded" />
            <Skeleton className="h-7 w-14 rounded" />
            <Skeleton className="h-3 w-24 rounded" />
          </div>
        ))}
      </div>

      {/* KYC & Vérification */}
      <div className="space-y-3">
        <Skeleton className="h-5 w-40 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="rounded-xl border border-border overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded" />
                <Skeleton className="h-4 w-36 rounded" />
              </div>
              <div className="divide-y divide-border">
                {[...Array(4)].map((_, j) => (
                  <div key={j} className="flex items-center gap-3 px-4 py-3">
                    <Skeleton className="w-8 h-8 rounded-lg shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-32 rounded" />
                      <Skeleton className="h-3 w-24 rounded" />
                    </div>
                    <Skeleton className="h-3 w-14 rounded" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recruitment Insights */}
      <div className="space-y-3">
        <Skeleton className="h-5 w-48 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-xl border border-border p-4 space-y-3">
            <Skeleton className="h-4 w-36 rounded" />
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-3 w-24 rounded" />
                <Skeleton className="flex-1 h-2 rounded-full" />
                <Skeleton className="h-3 w-8 rounded" />
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-border p-4 space-y-3">
            <Skeleton className="h-4 w-40 rounded" />
            <Skeleton className="h-2 w-full rounded-full" />
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-2 h-2 rounded-full" />
                  <Skeleton className="h-3 w-20 rounded" />
                </div>
                <Skeleton className="h-3 w-10 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity + Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-xl border border-border overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-muted/20">
              <Skeleton className="h-4 w-36 rounded" />
            </div>
            <div className="divide-y divide-border">
              {[...Array(5)].map((_, j) => (
                <div key={j} className="flex items-center gap-3 px-4 py-3">
                  <Skeleton className="w-6 h-6 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-48 rounded" />
                    <Skeleton className="h-3 w-28 rounded" />
                  </div>
                  <Skeleton className="h-3 w-14 rounded" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-border">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="text-center space-y-2">
            <Skeleton className="h-3 w-24 mx-auto rounded" />
            <Skeleton className="h-7 w-12 mx-auto rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
