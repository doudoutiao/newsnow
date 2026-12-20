import type { ColumnID, FixedColumnID, SourceID } from "@shared/types"
import { fixedColumnIds, metadata } from "@shared/metadata"
import type { Update } from "./types"
import { getBoardSourceIds, isCategoryBoardColumn, sourcePrefsAtom } from "./sourcePrefs"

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

/** Whether the "More" source manager dialog is open. */
export const sourceManagerOpenAtom = atom(false)

export const currentSourcesAtom = atom((get) => {
  const id = get(currentColumnIDAtom)
  // The three top-level boards (AI / Finance / Other) derive their sources from
  // the category metadata plus local user preferences (category overrides / hidden list).
  if (isCategoryBoardColumn(id)) {
    return getBoardSourceIds(id, get(sourcePrefsAtom))
  }
  // Legacy category columns fall back to the static metadata list.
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
