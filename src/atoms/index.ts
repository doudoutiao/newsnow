import type { ColumnID, FixedColumnID, SourceID } from "@shared/types"
import { fixedColumnIds, metadata } from "@shared/metadata"
import type { Update } from "./types"

export const focusSourcesAtom = atom((get) => {
  return get(primitiveMetadataAtom).data.focus
}, (get, set, update: Update<SourceID[]>) => {
  const _ = update instanceof Function ? update(get(focusSourcesAtom)) : update
  set(primitiveMetadataAtom, {
    updatedTime: Date.now(),
    action: "manual",
    data: {
      ...get(primitiveMetadataAtom).data,
      focus: _,
    },
  })
})

export const currentColumnIDAtom = atom<ColumnID>("focus")

export const currentSourcesAtom = atom((get) => {
  const id = get(currentColumnIDAtom)
  // 分类列（AI 看板 / 金融看板 / 国内 / 国际 / 体育）的源由 column 字段静态决定，
  // 不进入用户可自定义的 metadata（localStorage）。
  if (!(fixedColumnIds as readonly string[]).includes(id)) {
    return metadata[id].sources
  }
  return get(primitiveMetadataAtom).data[id as FixedColumnID]
}, (get, set, update: Update<SourceID[]>) => {
  const id = get(currentColumnIDAtom)
  if (id !== "focus") return
  const _ = update instanceof Function ? update(get(currentSourcesAtom)) : update
  set(primitiveMetadataAtom, {
    updatedTime: Date.now(),
    action: "manual",
    data: {
      ...get(primitiveMetadataAtom).data,
      [id]: _,
    },
  })
})

export const goToTopAtom = atom({
  ok: false,
  el: undefined as HTMLElement | undefined,
  fn: undefined as (() => void) | undefined,
})
