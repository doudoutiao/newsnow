import { useCallback, useMemo } from "react"
import { useQueries } from "@tanstack/react-query"
import type { SourceID, SourceResponse } from "@shared/types"
import { fetchSource } from "~/api/source"
import type { SignalItem } from "~/components/signalboard/types"
import { useRefetch } from "~/hooks/useRefetch"
import { useEntireQuery, useUpdateQuery } from "~/hooks/query"
import { toSignalItems } from "~/lib/signal"

export interface FailedSource {
  id: SourceID
  message: string
}

function errorMessage(error: unknown): string {
  if (!error) return "未知错误"
  if (typeof error === "string") return error
  const err = error as { data?: { message?: string }, message?: string }
  return err.data?.message || err.message || "未知错误"
}

/**
 * Board data loading
 * ---------------------------------------------------------------------------
 * Keeps NewsNow's two API paths:
 *   1. POST /api/s/entire: one cache-table snapshot written into cacheSources;
 *   2. GET  /api/s?id=<id>: per-source fetch (reuses cacheSources when present).
 * Each source gets a ["source", id] query, compatible with the existing
 * useRefetch / useUpdateQuery hooks; manual refresh keeps the force-refresh flow.
 */
export function useBoardData(sourceIds: SourceID[]) {
  useEntireQuery(sourceIds)

  const queries = useQueries({
    queries: sourceIds.map(id => ({
      queryKey: ["source", id] as const,
      queryFn: ({ queryKey, signal }: { queryKey: readonly ["source", SourceID], signal?: AbortSignal }) =>
        fetchSource(queryKey[1], signal),
      placeholderData: (prev: SourceResponse | undefined) => prev,
      staleTime: Infinity,
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
      retry: false,
    })),
  })

  const items = useMemo<SignalItem[]>(() => {
    const all: SignalItem[] = []
    sourceIds.forEach((id, index) => {
      const data = queries[index]?.data
      if (data?.items?.length) {
        all.push(...toSignalItems(data, id))
      }
    })
    // Newest first; items without a publish time go last (stable sort keeps source order).
    return all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  }, [queries, sourceIds])

  const activeSourceIds = useMemo(() => {
    const set = new Set<string>()
    sourceIds.forEach((id, index) => {
      const data = queries[index]?.data
      if (data?.items?.length) set.add(id)
    })
    return set
  }, [queries, sourceIds])

  const failed = useMemo<FailedSource[]>(() => {
    const result: FailedSource[] = []
    sourceIds.forEach((id, index) => {
      const query = queries[index]
      if (query?.isError) {
        result.push({ id, message: errorMessage(query.error) })
      }
    })
    return result
  }, [queries, sourceIds])

  const fetchedAt = useMemo(() => {
    let max = 0
    for (const query of queries) {
      const updated = query.data?.updatedTime
      const ts = typeof updated === "number" ? updated : Number(updated)
      if (Number.isFinite(ts) && ts > max) max = ts
    }
    return max || null
  }, [queries])

  const loading = queries.some(query => query.isPending)
  const refreshing = queries.some(query => query.isFetching)

  const updateQuery = useUpdateQuery()
  const reload = useCallback(() => {
    if (sourceIds.length) void updateQuery(...sourceIds)
  }, [sourceIds, updateQuery])

  const { refresh: forceRefresh } = useRefetch()
  const refresh = useCallback(() => {
    if (sourceIds.length) forceRefresh(...sourceIds)
  }, [sourceIds, forceRefresh])

  return {
    items,
    activeSourceIds,
    failed,
    loading,
    refreshing,
    fetchedAt,
    errorMessage: failed[0]?.message ?? null,
    reload,
    refresh,
  }
}
