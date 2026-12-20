import { createFileRoute } from "@tanstack/react-router"
import { focusSourcesAtom } from "~/atoms"
import { Column } from "~/components/column"

export const Route = createFileRoute("/")({
  component: IndexComponent,
})

function IndexComponent() {
  const focusSources = useAtomValue(focusSourcesAtom)
  // 默认落在 AI 看板（tech 列）；用户自己选过 focus 源时仍然优先显示 focus 列。
  const id = useMemo(() => focusSources.length ? "focus" : "tech", [])
  return <Column id={id} />
}
