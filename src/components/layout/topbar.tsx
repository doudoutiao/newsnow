import { Link, useRouterState } from "@tanstack/react-router"
import { useAtom } from "jotai"
import { Moon, MoreHorizontal, Sun } from "lucide-react"
import { sourceManagerOpenAtom } from "~/atoms"
import { NAV_BOARDS } from "~/config/boards"
import { useTheme } from "~/hooks/useTheme"
import { cn } from "~/lib/utils"

/**
 * Top bar: brand, the three board tabs (AI / Finance / Other),
 * the light/dark theme toggle and the "More" source manager trigger.
 */
export function Topbar() {
  const { isDark, toggleTheme } = useTheme()
  const [managerOpen, setManagerOpen] = useAtom(sourceManagerOpenAtom)
  const pathname = useRouterState({ select: state => state.location.pathname })

  const isActive = (column: string) =>
    pathname === `/c/${column}` || (column === "tech" && pathname === "/")

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-[1640px] items-center justify-between gap-2 px-space-4 sm:px-space-6 lg:px-space-8">
        <Link to="/" className="flex min-w-0 shrink items-center gap-space-3" aria-label="NewsNow 首页">
          <span
            aria-hidden
            className="grid size-7 shrink-0 place-items-center rounded-[8px] border border-line bg-soft text-accent"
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
            return (
              <Link
                key={board.id}
                to="/c/$column"
                params={{ column: board.id }}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-pill px-2.5 py-1.5 text-label transition-colors duration-fast ease-out sm:px-3 sm:text-dense",
                  active
                    ? "bg-soft text-ink"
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
            className="inline-flex size-8 items-center justify-center rounded-pill text-muted transition-colors duration-fast ease-out hover:bg-soft hover:text-ink"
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
            className="inline-flex h-8 items-center gap-1.5 rounded-pill border border-line bg-card px-2.5 text-label text-ink-2 transition-colors duration-fast ease-out hover:border-line-strong hover:text-ink sm:px-3 sm:text-dense"
          >
            <MoreHorizontal className="size-4 stroke-[1.5]" aria-hidden />
            更多
          </button>
        </div>
      </div>
    </header>
  )
}
