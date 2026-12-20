import { createFileRoute, redirect } from "@tanstack/react-router"
import type { ColumnID } from "@shared/types"
import { fixedColumnIds, hiddenColumns } from "@shared/metadata"
import { Column } from "~/components/column"

// 分类列（国内 / 国际 / AI 看板 / 金融看板 / 体育）也允许直接访问：/c/tech、/c/finance 等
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
  return <Column id={column} />
}
