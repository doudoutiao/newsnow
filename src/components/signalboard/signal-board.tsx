import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "~/lib/utils"
import { BoardHeader } from "~/components/signalboard/board-header"
import { DeltaPill } from "~/components/signalboard/delta-pill"
import { EmptyState, ErrorState, StaleOverlay } from "~/components/signalboard/empty-state"
import { type FilterTab, FilterTabs } from "~/components/signalboard/filter-tabs"
import { KpiStrip } from "~/components/signalboard/kpi-tile"
import { NewsCard } from "~/components/signalboard/news-card"
import { KpiSkeleton, NewsSkeleton } from "~/components/signalboard/news-skeleton"
import { RankedSources } from "~/components/signalboard/ranked-sources"
import { StaggerList } from "~/components/signalboard/stagger-list"
import { Button } from "~/components/ui/button"
import type { KpiDatum, RankedSource, SignalItem } from "~/components/signalboard/types"

/**
 * Composed board view
 * ---------------------------------------------------------------------------
 * Screen skeleton: header + KPI strip + 12-column grid (8 cols news feed / 4 cols ranked sources).
 * Cards in the same row share height; sidebar blocks stack in one flex column.
 */
export type SignalBoardState = "loading" | "ready" | "empty" | "error"

export interface SignalBoardProps {
  title: string
  eyebrow?: string
  question?: string
  updated?: string
  live?: boolean
  state?: SignalBoardState
  stale?: boolean
  tabs?: FilterTab[]
  activeTab?: string
  onTabChange?: (id: string) => void
  headerExtra?: React.ReactNode
  kpis?: KpiDatum[]
  selectedKpi?: string
  onKpiSelect?: (id: string) => void
  items?: SignalItem[]
  sources?: RankedSource[]
  sourceVariant?: "accent" | "money"
  sourcesTitle?: string
  sourcesSubtitle?: string
  sourcesFootnote?: string
  activeSource?: string | null
  onSourceSelect?: (id: string | null) => void
  /** Source dot semantics (Other board uses neutral) */
  itemSourceVariant?: "accent" | "money" | "neutral"
  onEmptyAction?: () => void
  emptyActionLabel?: string
  emptyDescription?: string
  errorDescription?: string
  onRetry?: () => void
  hasMore?: boolean
  remaining?: number
  onLoadMore?: () => void
  className?: string
}

export function SignalBoard({
  title,
  eyebrow,
  question,
  updated,
  live,
  state = "ready",
  stale,
  tabs,
  activeTab,
  onTabChange,
  headerExtra,
  kpis,
  selectedKpi,
  onKpiSelect,
  items = [],
  sources,
  sourceVariant = "accent",
  sourcesTitle = "来源分布",
  sourcesSubtitle,
  sourcesFootnote,
  activeSource,
  onSourceSelect,
  itemSourceVariant,
  onEmptyAction,
  emptyActionLabel,
  emptyDescription,
  errorDescription,
  onRetry,
  hasMore,
  remaining = 0,
  onLoadMore,
  className,
}: SignalBoardProps) {
  const showEmpty = state === "empty" || (state === "ready" && items.length === 0)

  return (
    <section className={cn("w-full", className)}>
      <BoardHeader eyebrow={eyebrow} title={title} question={question} updated={updated} live={live}>
        {headerExtra}
        {tabs && tabs.length > 1 && onTabChange
          ? (
              <FilterTabs tabs={tabs} value={activeTab ?? tabs[0]?.id ?? ""} onValueChange={onTabChange} />
            )
          : null}
      </BoardHeader>

      {state === "error"
        ? (
            <div className="mb-space-5">
              <ErrorState stale={stale} description={errorDescription} onRetry={onRetry} />
            </div>
          )
        : null}

      <StaleOverlay stale={stale}>
        {state === "loading"
          ? (
              <KpiSkeleton count={kpis?.length ?? 5} />
            )
          : kpis && kpis.length > 0
            ? (
                <KpiStrip
                  data={kpis}
                  selectedId={selectedKpi}
                  onSelect={onKpiSelect}
                  columns={kpis.length >= 5 ? 5 : kpis.length >= 3 ? 3 : 2}
                />
              )
            : null}

        <div className="grid gap-space-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            {state === "loading"
              ? (
                  <NewsSkeleton count={5} />
                )
              : showEmpty
                ? (
                    <EmptyState
                      description={emptyDescription}
                      actionLabel={emptyActionLabel}
                      onAction={onEmptyAction}
                    />
                  )
                : state === "error" && items.length === 0
                  ? null
                  : (
                      <>
                        <StaggerList>
                          {items.map(item => (
                            <NewsCard
                              key={item.id}
                              item={item}
                              sourceVariant={itemSourceVariant ?? sourceVariant}
                            />
                          ))}
                        </StaggerList>
                        {hasMore && onLoadMore
                          ? (
                              <div className="mt-space-4 flex justify-center">
                                <Button variant="default" size="default" onClick={onLoadMore}>
                                  <ChevronDown className="size-3.5 stroke-[1.5]" aria-hidden />
                                  加载更多
                                  <span className="text-micro tnum text-muted">
                                    剩余
                                    {remaining}
                                    {" "}
                                    条
                                  </span>
                                </Button>
                              </div>
                            )
                          : null}
                      </>
                    )}
          </div>

          <aside className="min-w-0">
            <div className="flex flex-col gap-space-5">
              {sources && sources.length > 0
                ? (
                    <RankedSources
                      data={sources}
                      title={sourcesTitle}
                      subtitle={sourcesSubtitle}
                      variant={sourceVariant === "money" ? "money" : "accent"}
                      footnote={sourcesFootnote}
                      selectedId={activeSource}
                      onSelect={onSourceSelect ? id => onSourceSelect(activeSource === id ? null : id) : undefined}
                    />
                  )
                : null}
            </div>
          </aside>
        </div>
      </StaleOverlay>
    </section>
  )
}

export { DeltaPill }
