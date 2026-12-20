import * as React from "react"
import { ArrowUpRight, Clock3 } from "lucide-react"

import { cn } from "~/lib/utils"
import { SourceBadge, type SourceVariant } from "~/components/signalboard/source-badge"
import type { SignalItem } from "~/components/signalboard/types"

/**
 * News card
 * ---------------------------------------------------------------------------
 * Hierarchy: meta row (source / time / category) -> title (16px / 500 / two lines) ->
 * summary (13px muted, two lines) -> footer action row ("Read original ↗" + extra).
 * Interaction: hover lifts 2px with a deeper shadow and brighter border; no scale, tilt or glow.
 */
export interface NewsCardProps extends React.HTMLAttributes<HTMLElement> {
  item: SignalItem
  sourceVariant?: SourceVariant
  estimated?: boolean
}

function formatTime(createdAt: number, now = Date.now()): string {
  if (!createdAt) return "时间未知"
  const diff = Math.max(0, now - createdAt)
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return "刚刚"
  if (minutes < 60) return `${minutes} 分钟前`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} 小时前`
  const days = Math.floor(hours / 24)
  if (days < 8) return `${days} 天前`
  return new Date(createdAt).toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" })
}

export function NewsCard({
  item,
  sourceVariant = "accent",
  estimated,
  className,
  ...props
}: NewsCardProps) {
  const source = item.source ?? item.hover ?? item.extra?.split("·")[0]?.trim() ?? "未知来源"

  const title = item.url
    ? (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-[16px] font-medium leading-[1.45] tracking-[-0.005em] text-ink line-clamp-2 transition-colors duration-fast ease-out hover:text-ink-2"
        >
          {item.title}
        </a>
      )
    : (
        <h3 className="text-[16px] font-medium leading-[1.45] tracking-[-0.005em] text-ink line-clamp-2">
          {item.title}
        </h3>
      )

  return (
    <article
      className={cn(
        "group relative rounded-inner border border-line bg-card p-space-4 shadow-card",
        "transition-[transform,box-shadow,border-color,background-color] duration-hover ease-spring-fast",
        "hover:-translate-y-0.5 hover:border-line-strong hover:bg-ink/[0.03] hover:shadow-lift",
        className,
      )}
      {...props}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <SourceBadge name={source} variant={sourceVariant} detail={item.extra} />
        <span className="inline-flex items-center gap-1 text-label text-muted tnum">
          <Clock3 className="size-3.5 stroke-[1.4]" aria-hidden />
          <time dateTime={item.createdAt ? new Date(item.createdAt).toISOString() : undefined}>
            {formatTime(item.createdAt)}
          </time>
        </span>
        {item.category
          ? (
              <span className="inline-flex h-5 items-center rounded bg-ink/[0.06] px-1.5 text-micro text-muted">
                {item.category}
              </span>
            )
          : null}
        {estimated || item.estimated
          ? (
              <span className="inline-flex h-5 items-center rounded bg-warn/10 px-1.5 text-micro text-warn">
                估算
              </span>
            )
          : null}
      </div>

      {title}

      {item.md
        ? (
            <p className="mt-1.5 text-dense leading-[1.6] text-muted line-clamp-2">{item.md}</p>
          )
        : null}

      <div className="mt-3 flex items-center gap-3 border-t border-line pt-3 text-label text-muted">
        {item.url
          ? (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-ink-2 transition-colors duration-fast ease-out hover:text-ink"
              >
                阅读原文
                <ArrowUpRight
                  className="size-3.5 stroke-[1.4] transition-transform duration-fast ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </a>
            )
          : (
              <span className="inline-flex shrink-0 items-center gap-1 text-muted">暂无原文链接</span>
            )}
        {item.extra
          ? (
              <span className="truncate text-muted" title={item.extra}>
                {item.extra}
              </span>
            )
          : null}
      </div>
    </article>
  )
}
