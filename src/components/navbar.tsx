import { metadata } from "@shared/metadata"
import type { ColumnID } from "@shared/types"
import { Link } from "@tanstack/react-router"
import { currentColumnIDAtom } from "~/atoms"

// 顶部导航只保留三项：AI（tech 列）/ 金融（finance 列）/ 其他（收拢其余全部源）
const navItems: { id: ColumnID, label: string }[] = [
  { id: "tech", label: "AI" },
  { id: "finance", label: "金融" },
  { id: "other", label: "其他" },
]

export function NavBar() {
  const currentId = useAtomValue(currentColumnIDAtom)
  const { toggle } = useSearchBar()
  return (
    <span className={$([
      "flex p-3 rounded-2xl bg-primary/1 text-sm",
      "shadow shadow-primary/20 hover:shadow-primary/50 transition-shadow-500",
    ])}
    >
      <button
        type="button"
        onClick={() => toggle(true)}
        className={$(
          "px-2 hover:(bg-primary/10 rounded-md) op-70 dark:op-90",
          "cursor-pointer transition-all",
        )}
      >
        更多
      </button>
      {navItems.map(({ id: columnId, label }) => (
        <Link
          key={columnId}
          to="/c/$column"
          params={{ column: columnId }}
          title={metadata[columnId].name}
          className={$(
            "px-2 hover:(bg-primary/10 rounded-md) cursor-pointer transition-all",
            currentId === columnId ? "color-primary font-bold" : "op-70 dark:op-90",
          )}
        >
          {label}
        </Link>
      ))}
    </span>
  )
}
