import * as React from "react"

import { cn } from "~/lib/utils"
import type { RankedSource } from "~/components/signalboard/types"

/**
 * Ranked sources
 * ---------------------------------------------------------------------------
 * Row: dot + truncated name + right-aligned tabular count + fixed-width share.
 * The share bar is a 3px rounded track pinned to the row bottom; clicking a row filters by that source.
 */
export interface RankedSourcesProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  data: RankedSource[]
  title?: string
  subtitle?: string
  variant?: "accent" | "money"
  footnote?: string
  selectedId?: string | null
  onSelect?: (id: string) => void
}

export function RankedSources({
  data,
  title = "来源分布",
  subtitle = "当前筛选条目数",
  variant = "accent",
  footnote,
  selectedId,
  onSelect,
  className,
  ...props
}: RankedSourcesProps) {
  const max = Math.max(...data.map(d => d.share), 1)

  return (
    <div className={cn("rounded-card border border-line bg-card shadow-card", className)} {...props}>
      <div className="flex items-start justify-between gap-3 px-space-5 pb-space-3 pt-space-5">
        <div>
          <h3 className="text-title font-semibold tracking-[-0.01em] text-ink">{title}</h3>
          <p className="mt-0.5 text-label text-muted">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center justify-between px-space-4 pb-2 text-label text-muted">
        <span>来源</span>
        <span>条目 · 占比</span>
      </div>

      <ul>
        {data.map((row) => {
          const active = selectedId === row.id
          const rowClassName = cn(
            "relative flex h-11 w-full items-center gap-3 px-space-4 pb-1.5 text-left transition-colors duration-fast ease-out",
            "hover:bg-soft/60",
            active && (variant === "money" ? "bg-money/[0.07]" : "bg-accent/[0.07]"),
          )
          const content = (
            <>
              <span
                aria-hidden
                data-variant={variant === "money" ? "money" : undefined}
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  variant === "money" ? "bg-money" : "bg-accent",
                )}
              />
              <span className="min-w-0 flex-1 truncate text-dense text-ink-2">{row.name}</span>
              <span className="text-dense tnum text-ink">{row.count}</span>
              <span className="w-12 text-right text-label tnum text-muted">
                {row.share < 0.1 ? "<0.1%" : `${row.share.toFixed(1)}%`}
              </span>
              <span className="absolute inset-x-4 bottom-0 h-[3px] overflow-hidden rounded-track bg-line">
                <span
                  data-variant={variant === "money" ? "money" : undefined}
                  className={cn(
                    "block h-full rounded-track transition-[width] duration-morph ease-in-out",
                    variant === "money" ? "bg-money/75" : "bg-accent/75",
                  )}
                  style={{ width: `${(row.share / max) * 100}%` }}
                />
              </span>
            </>
          )
          return (
            <li key={row.id}>
              {onSelect
                ? (
                    <button
                      type="button"
                      aria-pressed={active}
                      title={active ? "取消按来源筛选" : `只看 ${row.name}`}
                      onClick={() => onSelect(row.id)}
                      className={rowClassName}
                    >
                      {content}
                    </button>
                  )
                : (
                    <div className={rowClassName}>{content}</div>
                  )}
            </li>
          )
        })}
      </ul>

      {footnote
        ? (
            <p className="px-space-4 py-3 text-micro text-muted">{footnote}</p>
          )
        : null}
    </div>
  )
}
