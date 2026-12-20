import * as React from "react"

import { cn } from "~/lib/utils"

/**
 * Staggered categorical grid
 * ---------------------------------------------------------------------------
 * Source blocks enter one after another: opacity + 6px rise, 45ms per card up
 * to the 9th card, critically damped easing (no overshoot).
 */
export interface StaggerGridProps extends React.HTMLAttributes<HTMLDivElement> {
  max?: number
}

/** Responsive source-block grid: 1 column on narrow screens, 2 at md, 3 at lg, 5 at xl and up. */
export const SOURCE_GRID_CLASS = "grid gap-space-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"

export function StaggerGrid({ max = 8, className, children, ...props }: StaggerGridProps) {
  const items = React.Children.toArray(children)

  return (
    <div className={cn(SOURCE_GRID_CLASS, className)} {...props}>
      {items.map((child, index) => (
        <div
          key={React.isValidElement(child) && child.key != null ? child.key : index}
          className="sb-enter min-w-0"
          style={{ ["--sb-index" as string]: Math.min(index, max - 1) }}
        >
          {child}
        </div>
      ))}
    </div>
  )
}
