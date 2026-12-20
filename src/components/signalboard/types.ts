/**
 * Signal board data model
 * ---------------------------------------------------------------------------
 * Components consume the normalized SignalItem, mapped from the real NewsNow
 * API response (NewsItem: title / url / pubDate / extra.{hover,date,info})
 * by src/lib/signal.ts:
 *   title     headline (long titles are the norm; readability comes first)
 *   url       original link (array-shaped urls are normalized upstream)
 *   md        summary text (mapped from extra.hover; there is no top-level md field)
 *   extra     extra info (mapped from extra.info: points, price change, etc.)
 *   createdAt publish timestamp (from pubDate / extra.date; 0 means unknown)
 */

export type SignalBoardId = "tech" | "finance" | "other" | string

export interface SignalItem {
  id: string
  title: string
  /** Original article link */
  url?: string
  md?: string
  extra?: string
  image?: string
  hover?: string
  createdAt: number
  /** Category tag (current board group name), used in card metadata and filtering */
  category?: string
  /** Display name of the source site */
  source?: string
  /** NewsNow SourceID, used for per-source filtering and stats */
  sourceId?: string
  /** Whether this item is estimated (estimates must be labeled) */
  estimated?: boolean
}

export interface KpiDatum {
  id: string
  label: string
  value: string
  unit?: string
  /** Delta value; baseline is a one-or-two word comparison label */
  delta?: number | null
  baseline?: string
  /** Small-base guard: hide percentages when the base is below this value */
  base?: number
  /** Small-base threshold, default 5; volatile metrics like "new today" may use 10 */
  smallBase?: number
  lowerIsBetter?: boolean
  estimated?: boolean
}

export interface RankedSource {
  id: string
  name: string
  count: number
  share: number
}
