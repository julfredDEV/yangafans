import { cn } from "@/lib/utils";

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card overflow-hidden", className)}>
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <div className="h-12 w-12 rounded-full animate-shimmer" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-24 rounded animate-shimmer" />
          <div className="h-3 w-16 rounded animate-shimmer" />
        </div>
      </div>

      {/* Media */}
      <div className="aspect-square animate-shimmer" />

      {/* Actions */}
      <div className="p-4 space-y-3">
        <div className="flex gap-4">
          <div className="h-6 w-6 rounded animate-shimmer" />
          <div className="h-6 w-6 rounded animate-shimmer" />
          <div className="h-6 w-6 rounded animate-shimmer" />
        </div>
        <div className="h-4 w-32 rounded animate-shimmer" />
        <div className="h-4 w-full rounded animate-shimmer" />
      </div>
    </div>
  );
}
