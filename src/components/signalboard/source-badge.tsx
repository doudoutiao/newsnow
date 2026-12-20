import * as React from "react"

import { cn } from "~/lib/utils"

/**
 * Source badge
 * ---------------------------------------------------------------------------
 * Source is the most important metadata on a news card and sits before the title.
 * The dot uses only semantic colors (accent / money / warn / muted); the site name stays readable.
 */
export type SourceVariant = "accent" | "money" | "warn" | "neutral"

export interface SourceBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string
  variant?: SourceVariant
  detail?: string
}

export function SourceBadge({
  name,
  variant = "accent",
  detail,
  className,
  ...props
}: SourceBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 rounded-md border border-line bg-soft px-2 text-micro text-ink-2",
        className,
      )}
      title={detail ? `${name} · ${detail}` : name}
      {...props}
    >
      <span
        aria-hidden
        data-variant={variant === "neutral" ? undefined : variant}
        className={cn(
          "size-[5px] shrink-0 rounded-full",
          variant === "accent" && "bg-accent",
          variant === "money" && "bg-money",
          variant === "warn" && "bg-warn",
          variant === "neutral" && "bg-muted",
        )}
      />
      {name}
    </span>
  )
}
