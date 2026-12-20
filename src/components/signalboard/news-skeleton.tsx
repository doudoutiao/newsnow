import * as React from "react"

import { cn } from "~/lib/utils"
import { Skeleton } from "~/components/ui/skeleton"

/**
 * News list skeleton: mirrors NewsCard structure (source row -> two title lines -> two summary lines -> footer).
 */
export interface NewsSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  count?: number
}

export function NewsSkeleton({ count = 5, className, ...props }: NewsSkeletonProps) {
  return (
    <div className={cn("flex flex-col gap-space-3", className)} {...props}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex flex-col gap-space-3 rounded-inner border border-line bg-card p-space-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-[22px] w-[86px] rounded-md" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-[18px] w-[92%]" />
            <Skeleton className="h-[18px] w-[64%]" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-[78%]" />
          </div>
          <div className="border-t border-line pt-3">
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** KPI skeleton: reserves space at final dimensions */
export function KpiSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="mb-space-5 grid grid-cols-2 overflow-hidden rounded-card border border-line bg-card sm:grid-cols-3 lg:grid-cols-5">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex flex-col gap-2 border-r border-line px-space-5 py-space-4 last:border-r-0">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      ))}
    </div>
  )
}
