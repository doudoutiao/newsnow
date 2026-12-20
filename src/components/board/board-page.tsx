import { useEffect, useMemo, useState } from "react"
import { useAtom, useAtomValue } from "jotai"
import { RefreshCw } from "lucide-react"
import { useTitle } from "react-use"
import { fixedColumnIds, metadata } from "@shared/metadata"
import type { ColumnID, FixedColumnID, SourceID } from "@shared/types"
import { currentColumnIDAtom, sourceManagerOpenAtom } from "~/atoms"
import { primitiveMetadataAtom } from "~/atoms/primitiveMetadataAtom"
import { getBoardSourceIds, isCategoryBoardColumn, sourcePrefsAtom } from "~/atoms/sourcePrefs"
import { SourceBlock } from "~/components/board/source-block"
import { SourceGridSkeleton } from "~/components/board/source-block-skeleton"
import { BoardHeader } from "~/components/signalboard/board-header"
import { EmptyState, ErrorState, StaleOverlay } from "~/components/signalboard/empty-state"
import { type FilterTab, FilterTabs } from "~/components/signalboard/filter-tabs"
import { KpiSkeleton, KpiStrip } from "~/components/signalboard/kpi-tile"
import { StaggerGrid } from "~/components/signalboard/stagger-grid"
import { Button } from "~/components/ui/button"
import { getBoardGroups, getBoardMeta, getPreferredKpiGroupIds } from "~/config/boards"
import { useBoardSources } from "~/hooks/useBoardSources"
import { computeKpis, formatUpdated, sourceDisplayName } from "~/lib/signal"
import { cn } from "~/lib/utils"

/**
 * One board page: board header + category pills + KPI strip + a source-block grid
 * (one card per source, in the original NewsNow layout). Shared by AI / Finance /
 * Other and by legacy column URLs.
 */
export function BoardPage({ column }: { column: ColumnID }) {
  const fallbackName = metadata[column]?.name ?? column
  const meta = getBoardMeta(column, fallbackName)
  const sourceVariant = meta.sourceVariant === "money" ? "money" : "accent"

  useTitle(`NewsNow | ${meta.title}`)

  const [, setCurrentColumnID] = useAtom(currentColumnIDAtom)
  useEffect(() => {
    setCurrentColumnID(column)
  }, [column, setCurrentColumnID])

  const [, setSourceManagerOpen] = useAtom(sourceManagerOpenAtom)
  const prefs = useAtomValue(sourcePrefsAtom)
  const primitiveMetadata = useAtomValue(primitiveMetadataAtom)

  const sourceIds = useMemo<SourceID[]>(() => {
    if (isCategoryBoardColumn(column)) return getBoardSourceIds(column, prefs)
    if (!(fixedColumnIds as readonly string[]).includes(column)) return metadata[column].sources
    return primitiveMetadata.data[column as FixedColumnID] ?? []
  }, [column, prefs, primitiveMetadata])

  const groups = useMemo(() => getBoardGroups(column, sourceIds), [column, sourceIds])
  const data = useBoardSources(sourceIds)

  const [activeTab, setActiveTab] = useState("all")

  useEffect(() => {
    if (activeTab !== "all" && !groups.some(group => group.id === activeTab)) setActiveTab("all")
  }, [activeTab, groups])

  const activeGroup = groups.find(group => group.id === activeTab)
  const visibleSourceIds = useMemo(() => {
    if (!activeGroup) return sourceIds
    const allowed = new Set<SourceID>(activeGroup.sourceIds)
    return sourceIds.filter(id => allowed.has(id))
  }, [activeGroup, sourceIds])

  const tabs: FilterTab[] = useMemo(() => [
    { id: "all", label: "全部", count: data.items.length },
    ...groups.map(group => ({
      id: group.id,
      label: group.label,
      count: group.sourceIds.reduce((sum, id) => sum + (data.stateById.get(id)?.items.length ?? 0), 0),
    })),
  ], [data.items.length, data.stateById, groups])

  const kpis = useMemo(
    () => computeKpis(groups, sourceIds, data.items, data.activeSourceIds, getPreferredKpiGroupIds(column)),
    [column, data.activeSourceIds, data.items, groups, sourceIds],
  )

  const hasSources = sourceIds.length > 0
  const allFailed = hasSources && !data.loading && !data.refreshing && data.failed.length === sourceIds.length
  const stale = data.items.length > 0 && data.failed.length === sourceIds.length
  const loading = data.loading && data.items.length === 0
  const updatedText = formatUpdated(data.fetchedAt, data.refreshing)

  const headerExtra = (
    <>
      <Button
        variant="default"
        size="sm"
        className="h-[30px]"
        onClick={data.refresh}
        disabled={data.refreshing || !hasSources}
        title="刷新当前看板的来源"
      >
        <RefreshCw className={cn("size-3.5 stroke-[1.5]", data.refreshing && "animate-spin")} aria-hidden />
        {data.refreshing ? "刷新中" : "刷新"}
      </Button>

      {data.failed.length > 0 && data.items.length > 0
        ? (
            <span
              title={data.failed.map(source => `${sourceDisplayName(source.id)}：${source.message}`).join("\n")}
              className="inline-flex h-[30px] cursor-help items-center gap-1.5 rounded-pill border border-warn/30 bg-warn/10 px-3 text-dense text-warn"
            >
              {data.failed.length}
              {" "}
              个来源拉取失败
            </span>
          )
        : null}
    </>
  )

  return (
    <section className="w-full">
      <BoardHeader
        eyebrow={meta.eyebrow}
        title={meta.title}
        question={meta.question}
        updated={updatedText}
        live={hasSources && !allFailed && !stale}
      >
        {headerExtra}
        {tabs.length > 1
          ? <FilterTabs tabs={tabs} value={activeTab} onValueChange={setActiveTab} />
          : null}
      </BoardHeader>

      {loading
        ? <KpiSkeleton count={5} />
        : hasSources && !allFailed
          ? <KpiStrip data={kpis} columns={kpis.length >= 5 ? 5 : kpis.length >= 3 ? 3 : 2} />
          : null}

      <StaleOverlay stale={stale}>
        {!hasSources
          ? (
              <EmptyState
                title="当前看板暂无来源"
                description="可以在「更多」里把来源归入这个看板，或恢复默认分类。"
                actionLabel="打开更多"
                onAction={() => setSourceManagerOpen(true)}
              />
            )
          : allFailed
            ? (
                <ErrorState
                  description={
                    data.errorMessage
                      ? `无法拉取最新信号：${data.errorMessage}。请确认 NewsNow 服务已启动后重试。`
                      : "无法拉取最新信号。请确认 NewsNow 服务已启动后重试。"
                  }
                  onRetry={data.reload}
                />
              )
            : loading
              ? <SourceGridSkeleton count={Math.min(6, sourceIds.length)} />
              : visibleSourceIds.length === 0
                ? (
                    <EmptyState
                      title="当前分类暂无来源"
                      description="这个分类下没有可显示的来源，可以查看全部来源。"
                      actionLabel="查看全部"
                      onAction={() => setActiveTab("all")}
                    />
                  )
                : (
                    <StaggerGrid>
                      {visibleSourceIds.map((id) => {
                        const state = data.stateById.get(id)
                        if (!state) return null
                        return (
                          <SourceBlock
                            key={id}
                            id={id}
                            state={state}
                            variant={sourceVariant}
                            onRefresh={data.refreshOne}
                          />
                        )
                      })}
                    </StaggerGrid>
                  )}
      </StaleOverlay>
    </section>
  )
}
