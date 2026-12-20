import * as React from "react"

import { cn } from "~/lib/utils"

/**
 * Staggered entrance list container
 * ---------------------------------------------------------------------------
 * Each item only fades in and moves up 6px: no scaling, bounce or rotation.
 * Delay grows 45ms per index up to the 9th item; easing is a critically damped spring (no overshoot).
 */
export interface StaggerListProps extends React.HTMLAttributes<HTMLUListElement> {
  step?: number
  max?: number
  gap?: "space-2" | "space-3" | "space-4" | "space-5"
}

export function StaggerList({
  step,
  max,
  gap = "space-3",
  className,
  style,
  children,
  ...props
}: StaggerListProps) {
  const items = React.Children.toArray(children)

  return (
    <ul className={cn("flex flex-col", `gap-${gap}`, className)} style={style} {...props}>
      {items.map((child, index) => (
        <li
          key={React.isValidElement(child) && child.key != null ? child.key : index}
          className="sb-enter"
          style={{
            ...(step
              ? { animationDelay: `${Math.min(index, (max ?? 8) - 1) * step}ms` }
              : { ["--sb-index" as string]: Math.min(index, (max ?? 8) - 1) }),
          }}
        >
          {child}
        </li>
      ))}
    </ul>
  )
}
