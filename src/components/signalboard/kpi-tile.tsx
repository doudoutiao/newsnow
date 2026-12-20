import * as React from "react"

import { cn } from "~/lib/utils"
import { DeltaPill } from "~/components/signalboard/delta-pill"
import type { KpiDatum } from "~/components/signalboard/types"
import { Skeleton } from "~/components/ui/skeleton"

/**
 * KPI tile
 * ---------------------------------------------------------------------------
 * Label -> value (30px semibold, tabular) -> delta + baseline.
 * KPIs in one row are separated by hairlines instead of floating as five separate cards.
 */
export interface KpiTileProps extends React.HTMLAttributes<HTMLDivElement> {
  datum: KpiDatum
  exactTitle?: string
  selected?: boolean
  onSelect?: () => void
}

export function KpiTile({
  datum,
  exactTitle,
  selected,
  onSelect,
  className,
  ...props
}: KpiTileProps) {
  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-dense text-ink-2">{datum.label}</span>
        {datum.estimated
          ? (
              <span className="shrink-0 rounded bg-warn/10 px-1.5 py-0.5 text-micro text-warn">估算</span>
            )
          : null}
      </div>
      <div className="mt-1.5 text-kpi font-semibold tracking-[-0.03em] text-ink tnum" title={exactTitle}>
        {datum.value}
        {datum.unit
          ? (
              <span className="ml-0.5 text-dense font-normal tracking-normal text-muted">{datum.unit}</span>
            )
          : null}
      </div>
      <DeltaPill
        className="mt-2"
        value={datum.delta}
        baseline={datum.baseline}
        base={datum.base}
        smallBase={datum.smallBase}
        lowerIsBetter={datum.lowerIsBetter}
      />
    </>
  )

  if (!onSelect) {
    return (
      <div className={cn("min-w-0 px-space-5 py-space-4", className)} {...props}>
        {content}
      </div>
    )
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      title={exactTitle}
      className={cn(
        "min-w-0 px-space-5 py-space-4 text-left transition-colors duration-fast ease-out",
        selected ? "bg-accent/[0.06] ring-1 ring-inset ring-accent/20" : "hover:bg-soft/70",
        className,
      )}
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {content}
    </button>
  )
}

export interface KpiStripProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  data: KpiDatum[]
  selectedId?: string
  onSelect?: (id: string) => void
  columns?: 2 | 3 | 5
}

export function KpiStrip({
  data,
  selectedId,
  onSelect,
  columns = 5,
  className,
  ...props
}: KpiStripProps) {
  const gridClass
    = columns === 2
      ? "grid-cols-2"
      : columns === 3
        ? "grid-cols-2 sm:grid-cols-3"
        : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"

  return (
    <div
      className={cn(
        "mb-space-5 grid overflow-hidden rounded-card border border-line bg-card shadow-card",
        gridClass,
        className,
      )}
      {...props}
    >
      {data.map(datum => (
        <div
          key={datum.id}
          className={cn(
            "min-w-0 border-r border-line",
            "max-sm:[&:nth-child(2n)]:border-r-0",
            "sm:[&:nth-child(3n)]:border-r-0",
            "lg:[&:nth-child(5n)]:border-r-0",
          )}
        >
          <KpiTile
            datum={datum}
            selected={selectedId === datum.id}
            onSelect={onSelect ? () => onSelect(datum.id) : undefined}
          />
        </div>
      ))}
    </div>
  )
}

/** KPI skeleton: reserves space at final dimensions */
export function KpiSkeleton({ count = 5 }: { count?: number }) {
  const gridClass = count <= 2
    ? "grid-cols-2"
    : count === 3
      ? "grid-cols-2 sm:grid-cols-3"
      : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"

  return (
    <div
      className={cn(
        "mb-space-5 grid overflow-hidden rounded-card border border-line bg-card shadow-card",
        gridClass,
      )}
    >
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
