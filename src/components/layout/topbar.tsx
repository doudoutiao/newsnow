import { useEffect, useState } from "react"
import type { DragEvent } from "react"
import { Link, useRouterState } from "@tanstack/react-router"
import { useAtom } from "jotai"
import { Moon, MoreHorizontal, Sun } from "lucide-react"
import { sources } from "@shared/sources"
import type { SourceID } from "@shared/types"
import { sourceManagerOpenAtom } from "~/atoms"
import {
  COLUMN_TO_CATEGORY,
  type CategoryBoardColumn,
  getBoardSourceIds,
  sourcePrefsAtom,
} from "~/atoms/sourcePrefs"
import { NAV_BOARDS } from "~/config/boards"
import { useTheme } from "~/hooks/useTheme"
import { SOURCE_DRAG_MIME } from "~/lib/source-order"
import { cn } from "~/lib/utils"

/**
 * Top bar: brand, the three board tabs (AI / Finance / Other),
 * the light/dark theme toggle and the "More" source manager trigger.
 * Board tabs are also drop targets: dragging a source card onto another tab
 * moves that source to the target board's category.
 */
export function Topbar() {
  const { isDark, toggleTheme } = useTheme()
  const [managerOpen, setManagerOpen] = useAtom(sourceManagerOpenAtom)
  const [, setPrefs] = useAtom(sourcePrefsAtom)
  const pathname = useRouterState({ select: state => state.location.pathname })
  const [dragOverBoard, setDragOverBoard] = useState<CategoryBoardColumn | null>(null)

  const currentColumn = pathname === "/"
    ? "tech"
    : pathname.startsWith("/c/")
      ? pathname.slice(3).split("/")[0]
      : null

  const isActive = (column: string) =>
    pathname === `/c/${column}` || (column === "tech" && pathname === "/")

  const hasSourceDrag = (event: DragEvent<HTMLElement>) =>
    Array.from(event.dataTransfer.types).includes(SOURCE_DRAG_MIME)

  // A drag can end outside any tab; listen globally so the highlight never sticks.
  useEffect(() => {
    const clear = () => setDragOverBoard(null)
    window.addEventListener("dragend", clear)
    window.addEventListener("drop", clear)
    return () => {
      window.removeEventListener("dragend", clear)
      window.removeEventListener("drop", clear)
    }
  }, [])

  const handleBoardDragOver = (column: CategoryBoardColumn) => (event: DragEvent<HTMLAnchorElement>) => {
    if (!hasSourceDrag(event)) return
    if (column === currentColumn) {
      event.dataTransfer.dropEffect = "none"
      setDragOverBoard(null)
      return
    }
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
    setDragOverBoard(prev => (prev === column ? prev : column))
  }

  const handleBoardDragLeave = (column: CategoryBoardColumn) => (event: DragEvent<HTMLAnchorElement>) => {
    const next = event.relatedTarget as Node | null
    if (next && event.currentTarget.contains(next)) return
    setDragOverBoard(prev => (prev === column ? null : prev))
  }

  const handleBoardDrop = (column: CategoryBoardColumn) => (event: DragEvent<HTMLAnchorElement>) => {
    if (!hasSourceDrag(event)) return
    event.preventDefault()
    setDragOverBoard(null)
    const id = event.dataTransfer.getData(SOURCE_DRAG_MIME) as SourceID
    if (!id || column === currentColumn || !(sources as Record<string, unknown>)[id]) return
    const category = COLUMN_TO_CATEGORY[column]
    setPrefs((prev) => {
      // Append the moved source to the end of the target board order while
      // keeping that board's existing custom order, and drop stale ids from
      // every other board's saved order.
      const base = getBoardSourceIds(column, prev).filter(sourceId => sourceId !== id)
      const nextOrder: Record<string, SourceID[]> = { ...prev.order, [column]: [...base, id] }
      for (const key of Object.keys(nextOrder)) {
        if (key !== column) nextOrder[key] = nextOrder[key].filter(sourceId => sourceId !== id)
      }
      return {
        ...prev,
        categories: { ...prev.categories, [id]: category },
        hidden: prev.hidden.filter(item => item !== id),
        order: nextOrder,
      }
    })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-[1640px] items-center justify-between gap-2 px-space-4 sm:px-space-6 lg:px-space-8">
        <Link to="/" className="flex min-w-0 shrink items-center gap-space-3" aria-label="NewsNow 首页">
          <span
            aria-hidden
            className="grid size-7 shrink-0 place-items-center rounded-control border border-line bg-soft text-accent"
          >
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M3 13h4l3-8 4 16 3-8h4" />
            </svg>
          </span>
          <span className="hidden truncate text-[14px] font-medium tracking-[-0.01em] text-ink sm:inline">NewsNow</span>
          <span className="hidden text-label text-muted md:inline">每日信号台</span>
        </Link>

        <nav aria-label="看板切换" className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          {NAV_BOARDS.map((board) => {
            const active = isActive(board.id)
            const dropActive = dragOverBoard === board.id
            return (
              <Link
                key={board.id}
                to="/c/$column"
                params={{ column: board.id }}
                aria-current={active ? "page" : undefined}
                onDragOver={handleBoardDragOver(board.id)}
                onDragLeave={handleBoardDragLeave(board.id)}
                onDrop={handleBoardDrop(board.id)}
                className={cn(
                  "rounded-pill px-2.5 py-1.5 text-label transition-colors duration-fast ease-out sm:px-3 sm:text-dense",
                  active
                    ? "bg-soft text-ink"
                    : dropActive
                      ? "bg-accent/15 text-ink ring-1 ring-accent/40"
                      : "text-muted hover:bg-soft/70 hover:text-ink-2",
                )}
              >
                {board.navLabel}
              </Link>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            data-theme-toggle
            aria-label={isDark ? "切换到浅色模式" : "切换到深色模式"}
            title={isDark ? "切换到浅色模式" : "切换到深色模式"}
            className="inline-flex size-8 items-center justify-center rounded-control text-muted transition-[color,background-color,transform] duration-fast ease-out hover:bg-soft hover:text-ink"
          >
            {isDark
              ? <Sun className="size-4 stroke-[1.5]" aria-hidden />
              : <Moon className="size-4 stroke-[1.5]" aria-hidden />}
          </button>

          <button
            type="button"
            onClick={() => setManagerOpen(true)}
            data-source-manager-trigger
            aria-haspopup="dialog"
            aria-expanded={managerOpen}
            className="inline-flex h-8 items-center gap-1.5 rounded-control border border-line bg-card px-2.5 text-label text-ink-2 transition-[color,background-color,border-color,transform] duration-fast ease-out hover:border-line-strong hover:text-ink sm:px-3 sm:text-dense"
          >
            <MoreHorizontal className="size-4 stroke-[1.5]" aria-hidden />
            更多
          </button>
        </div>
      </div>
    </header>
  )
}
