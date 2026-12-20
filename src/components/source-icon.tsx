import { useState } from "react"
import type { SourceID } from "@shared/types"
import { cn } from "~/lib/utils"

/**
 * Source icon with graceful fallback: full id icon -> first-segment icon -> initial letter.
 */
export function SourceIcon({
  id,
  name,
  className,
}: {
  id: SourceID
  name: string
  className?: string
}) {
  const [failed, setFailed] = useState(false)

  return (
    <span
      className={cn(
        "relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-[10px] border border-line bg-soft text-label text-muted",
        className,
      )}
    >
      {name.slice(0, 1)}
      {failed
        ? null
        : (
            <img
              src={`/icons/${id}.png`}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
              onError={(event) => {
                const img = event.currentTarget
                const fallback = `/icons/${id.split("-")[0]}.png`
                if (img.dataset.fallback === "1") {
                  setFailed(true)
                  return
                }
                img.dataset.fallback = "1"
                img.src = fallback
              }}
            />
          )}
    </span>
  )
}
