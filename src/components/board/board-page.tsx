import { useEffect, useMemo, useState } from "react"
import { useAtom, useAtomValue } from "jotai"
import { RefreshCw, X } from "lucide-react"
import { useTitle } from "react-use"
import { fixedColumnIds, metadata } from "@shared/metadata"
import type { ColumnID, FixedColumnID, SourceID } from "@shared/types"
import { currentColumnIDAtom } from "~/atoms"
import { primitiveMetadataAtom } from "~/atoms/primitiveMetadataAtom"
import { getBoardSourceIds, isCategoryBoardColumn, sourcePrefsAtom } from "~/atoms/sourcePrefs"
import { SignalBoard, type SignalBoardState } from "~/components/signalboard/signal-board"
import type { FilterTab } from "~/components/signalboard/filter-tabs"
import { Button } from "~/components/ui/button"
import { getBoardGroups, getBoardMeta, getPreferredKpiGroupIds } from "~/config/boards"
import { useBoardData } from "~/hooks/useBoardData"
import { computeKpis, computeRankedSources, formatUpdated, sourceDisplayName } from "~/lib/signal"
import { cn } from "~/lib/utils"

const PAGE_SIZE = 20
const RANKED_LIMIT = 8

type ActiveSource = SourceID | null

/**
 * One board page: one question, one header, one KPI strip, a unified news feed
 * (left) and a ranked source panel (right). Shared by AI / Finance / Other
 * and by legacy column URLs.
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

  const prefs = useAtomValue(sourcePrefsAtom)
  const primitiveMetadata = useAtomValue(primitiveMetadataAtom)

  const sourceIds = useMemo<SourceID[]>(() => {
    if (isCategoryBoardColumn(column)) return getBoardSourceIds(column, prefs)
    if (!(fixedColumnIds as readonly string[]).includes(column)) return metadata[column].sources
    return primitiveMetadata.data[column as FixedColumnID] ?? []
  }, [column, prefs, primitiveMetadata])

  const groups = useMemo(() => getBoardGroups(column, sourceIds), [column, sourceIds])
  const groupBySource = useMemo(() => {
    const map = new Map<SourceID, string>()
    for (const group of groups) {
      for (const id of group.sourceIds) {
        if (!map.has(id)) map.set(id, group.label)
      }
    }
    return map
  }, [groups])

  const data = useBoardData(sourceIds)
  const items = useMemo(
    () => data.items.map(item => ({
      ...item,
      category: item.sourceId ? groupBySource.get(item.sourceId as SourceID) : undefined,
    })),
    [data.items, groupBySource],
  )

  const [activeTab, setActiveTab] = useState("all")
  const [activeSource, setActiveSource] = useState<ActiveSource>(null)
  const [visible, setVisible] = useState(PAGE_SIZE)

  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [activeTab, activeSource, column, sourceIds])

  useEffect(() => {
    if (activeSource && !sourceIds.includes(activeSource)) setActiveSource(null)
  }, [activeSource, sourceIds])

  useEffect(() => {
    if (activeTab !== "all" && !groups.some(group => group.id === activeTab)) setActiveTab("all")
  }, [activeTab, groups])

  const activeGroup = groups.find(group => group.id === activeTab)
  const tabItems = useMemo(() => {
    if (!activeGroup) return items
    const ids = new Set<string>(activeGroup.sourceIds)
    return items.filter(item => item.sourceId && ids.has(item.sourceId))
  }, [activeGroup, items])

  const filtered = useMemo(
    () => (activeSource ? tabItems.filter(item => item.sourceId === activeSource) : tabItems),
    [activeSource, tabItems],
  )

  const tabCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of items) {
      if (item.sourceId) counts.set(item.sourceId, (counts.get(item.sourceId) ?? 0) + 1)
    }
    return counts
  }, [items])

  const tabs: FilterTab[] = useMemo(() => [
    { id: "all", label: "全部", count: items.length },
    ...groups.map(group => ({
      id: group.id,
      label: group.label,
      count: group.sourceIds.reduce((sum, id) => sum + (tabCounts.get(id) ?? 0), 0),
    })),
  ], [groups, items.length, tabCounts])

  // Source distribution follows the current category tab (not the single-source filter),
  // so switching sources never hides the other sources from the list.
  const ranked = useMemo(() => computeRankedSources(sourceIds, tabItems), [sourceIds, tabItems])
  const topSources = useMemo(() => ranked.slice(0, RANKED_LIMIT), [ranked])
  const topShare = topSources.reduce((sum, row) => sum + row.share, 0)
  const sourcesFootnote = ranked.length > 0
    ? `前 ${topSources.length} 个来源合计 ${topShare.toFixed(1)}%${ranked.length > topSources.length ? ` · 共 ${ranked.length} 个来源` : ""}`
    : undefined

  const activeSourceIds = useMemo(
    () => new Set<string>([...data.activeSourceIds]),
    [data.activeSourceIds],
  )
  const kpis = useMemo(
    () => computeKpis(groups, sourceIds, items, activeSourceIds, getPreferredKpiGroupIds(column)),
    [activeSourceIds, column, groups, items, sourceIds],
  )

  const hasFilters = activeTab !== "all" || activeSource !== null
  const clearFilters = () => {
    setActiveTab("all")
    setActiveSource(null)
  }
  const handleTabChange = (id: string) => {
    setActiveTab(id)
    setActiveSource(null)
  }

  const stale = sourceIds.length > 0 && data.failed.length === sourceIds.length && data.items.length > 0

  let boardState: SignalBoardState
  if (data.items.length === 0 && (data.loading || data.refreshing)) {
    boardState = "loading"
  } else if (data.items.length === 0 && data.failed.length > 0 && !data.refreshing) {
    boardState = "error"
  } else if (filtered.length === 0) {
    boardState = "empty"
  } else {
    boardState = "ready"
  }

  const updatedText = formatUpdated(data.fetchedAt, data.refreshing)
  const activeSourceLabel = activeSource ? sourceDisplayName(activeSource) : ""

  const headerExtra = (
    <>
      <Button
        variant="default"
        size="sm"
        className="h-[30px]"
        onClick={data.refresh}
        disabled={data.refreshing}
        title="刷新当前看板的来源"
      >
        <RefreshCw
          className={cn("size-3.5 stroke-[1.5]", data.refreshing && "animate-spin")}
          aria-hidden
        />
        {data.refreshing ? "刷新中" : "刷新"}
      </Button>

      {activeSource
        ? (
            <button
              type="button"
              onClick={() => setActiveSource(null)}
              title="清除来源筛选"
              className="inline-flex h-[30px] items-center gap-1.5 rounded-pill border border-accent/25 bg-accent/[0.09] px-3 text-dense text-ink transition-colors duration-fast ease-out hover:border-accent/40"
            >
              来源：
              {activeSourceLabel}
              <X className="size-3.5 stroke-[1.5] text-muted" aria-hidden />
            </button>
          )
        : null}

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
    <SignalBoard
      title={meta.title}
      eyebrow={meta.eyebrow}
      question={meta.question}
      updated={updatedText}
      live={boardState !== "error" && !stale}
      state={boardState}
      stale={stale}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={handleTabChange}
      headerExtra={headerExtra}
      kpis={data.items.length > 0 || boardState === "loading" ? kpis : undefined}
      items={filtered.slice(0, visible)}
      sources={topSources}
      sourceVariant={sourceVariant}
      itemSourceVariant={meta.itemSourceVariant}
      sourcesSubtitle={`当前分类 · ${tabItems.length} 条`}
      sourcesFootnote={sourcesFootnote}
      activeSource={activeSource}
      onSourceSelect={id => setActiveSource(id as ActiveSource)}
      onEmptyAction={hasFilters ? clearFilters : data.reload}
      emptyActionLabel={hasFilters ? "清除筛选" : "重新加载"}
      emptyDescription={hasFilters ? undefined : "接口已连通，但当前看板的来源都没有返回条目。"}
      errorDescription={
        data.errorMessage
          ? `无法拉取最新信号：${data.errorMessage}。请确认 NewsNow 服务已启动后重试。`
          : "无法拉取最新信号。请确认 NewsNow 服务已启动后重试。"
      }
      onRetry={data.reload}
      hasMore={filtered.length > visible}
      remaining={Math.max(0, filtered.length - visible)}
      onLoadMore={() => setVisible(value => value + PAGE_SIZE)}
    />
  )
}
