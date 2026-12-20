import { SOURCE_GRID_CLASS } from "~/components/signalboard/stagger-grid"
import { Skeleton } from "~/components/ui/skeleton"

/** One source block placeholder mirroring the real card dimensions. */
export function SourceBlockSkeleton() {
  return (
    <div
      className="flex h-[480px] flex-col overflow-hidden rounded-card border border-line bg-card shadow-card"
      aria-hidden
    >
      <div className="flex items-start justify-between gap-2 px-space-4 pb-space-3 pt-space-4">
        <div className="flex items-center gap-space-2.5">
          <Skeleton className="size-8 rounded-[10px]" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <Skeleton className="size-7 rounded-pill" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden border-t border-line px-space-4 py-space-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex flex-col gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-[94%]" />
            {index % 2 === 0 ? <Skeleton className="h-4 w-[68%]" /> : null}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Grid of source block placeholders. */
export function SourceGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className={SOURCE_GRID_CLASS}>
      {Array.from({ length: count }).map((_, index) => (
        <SourceBlockSkeleton key={index} />
      ))}
    </div>
  )
}
