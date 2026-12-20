import { createFileRoute, redirect } from "@tanstack/react-router"
import type { ColumnID } from "@shared/types"
import { fixedColumnIds, hiddenColumns } from "@shared/metadata"
import { BoardPage } from "~/components/board/board-page"

// Accept category columns (including /c/tech, /c/finance, /c/other) as direct routes.
// The top navigation only exposes AI / Finance / Other; legacy columns stay routable for compatibility.
const validColumnIds = [...fixedColumnIds, ...hiddenColumns] as ColumnID[]

export const Route = createFileRoute("/c/$column")({
  component: SectionComponent,
  params: {
    parse: (params) => {
      const column = validColumnIds.find(x => x === params.column.toLowerCase())
      if (!column) throw new Error(`"${params.column}" is not a valid column.`)
      return {
        column,
      }
    },
    stringify: params => params,
  },
  onError: (error) => {
    if (error?.routerCode === "PARSE_PARAMS") {
      throw redirect({ to: "/" })
    }
  },
})

function SectionComponent() {
  const { column } = Route.useParams()
  return <BoardPage column={column} />
}
