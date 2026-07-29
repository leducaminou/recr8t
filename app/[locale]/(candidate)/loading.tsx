import { Skeleton } from "@/components/ui/skeleton";

export default function CandidateLoading() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <Skeleton className="w-10 h-10 rounded-full" />
        <Skeleton className="h-4 w-32 rounded" />
      </div>
      {[...Array(4)].map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-xl" />
      ))}
    </div>
  );
}
