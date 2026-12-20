import { createFileRoute } from "@tanstack/react-router"
import { BoardPage } from "~/components/board/board-page"

export const Route = createFileRoute("/")({
  component: IndexComponent,
})

function IndexComponent() {
  // The home page always lands on the AI board (tech column).
  return <BoardPage column="tech" />
}
