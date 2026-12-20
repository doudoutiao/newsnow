import { createFileRoute } from "@tanstack/react-router"
import { Column } from "~/components/column"

export const Route = createFileRoute("/")({
  component: IndexComponent,
})

function IndexComponent() {
  // 首页默认落在 AI 看板（tech 列）
  return <Column id="tech" />
}
