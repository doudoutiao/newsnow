import * as React from "react"

import { cn } from "~/lib/utils"

/**
 * Delta badge
 * ---------------------------------------------------------------------------
 * 1. Direction is repeated with ▲ / ▼; red/green never carries meaning alone;
 * 2. When the base is below the threshold, show a gray "was N" instead of a percentage;
 * 3. Neutral metrics (volume, counts) stay gray by default.
 */
export interface DeltaPillProps extends React.HTMLAttributes<HTMLSpanElement> {
  value?: number | null
  baseline?: string
  base?: number
  lowerIsBetter?: boolean
  neutral?: boolean
  smallBase?: number
}

export function DeltaPill({
  value,
  baseline,
  base,
  lowerIsBetter = false,
  neutral = false,
  smallBase = 5,
  className,
  ...props
}: DeltaPillProps) {
  if (value === null || value === undefined) {
    return (
      <span className={cn("inline-flex items-center gap-1 text-label text-muted", className)} {...props}>
        <span>—</span>
        {baseline ? <span className="text-muted">{baseline}</span> : null}
      </span>
    )
  }

  if (base !== undefined && base < smallBase) {
    return (
      <span
        className={cn("inline-flex items-center gap-1 text-label font-medium text-muted", className)}
        title={`基数只有 ${base}，百分比没有意义`}
        {...props}
      >
        <span>
          曾为
          {base}
        </span>
        {baseline ? <span className="font-normal text-muted">{baseline}</span> : null}
      </span>
    )
  }

  const up = value > 0
  const flat = value === 0
  const good = lowerIsBetter ? !up : up
  const tone = neutral || flat ? "flat" : good ? "up" : "down"
  const arrow = flat ? "±" : up ? "▲" : "▼"
  const text = `${Math.abs(value).toFixed(1)}%`

  return (
    <span
      data-tone={tone}
      className={cn(
        "inline-flex items-center gap-1 text-label font-medium tnum",
        tone === "up" && "text-up",
        tone === "down" && "text-down",
        tone === "flat" && "text-muted",
        className,
      )}
      {...props}
    >
      <span aria-hidden>{arrow}</span>
      <span>{text}</span>
      {baseline ? <span className="font-normal text-muted">{baseline}</span> : null}
    </span>
  )
}
