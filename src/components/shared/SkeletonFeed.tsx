import { Skeleton } from "@/components/ui/skeleton";

export function SkeletonFeed({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border/50 overflow-hidden animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
          {/* Header */}
          <div className="flex items-center gap-3 p-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-2.5 w-16" />
            </div>
          </div>
          {/* Media */}
          <Skeleton className="aspect-square w-full" />
          {/* Actions */}
          <div className="p-4 space-y-3">
            <div className="flex gap-3">
              <Skeleton className="h-6 w-6 rounded" />
              <Skeleton className="h-6 w-6 rounded" />
              <Skeleton className="h-6 w-6 rounded" />
            </div>
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
      ))}
    </div>
  );
}
