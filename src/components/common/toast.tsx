import { useCallback, useEffect, useRef, useState } from "react"
import { useAtomValue, useSetAtom } from "jotai"
import { useMount } from "react-use"
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react"
import type { ToastItem } from "~/atoms/types"
import { toastAtom } from "~/hooks/useToast"
import { cn } from "~/lib/utils"
import { Timer } from "~/utils"

const TONES = {
  success: { icon: CheckCircle2, className: "text-live" },
  error: { icon: XCircle, className: "text-down" },
  warning: { icon: AlertTriangle, className: "text-warn" },
  info: { icon: Info, className: "text-accent" },
} as const

export function Toast() {
  const toastItems = useAtomValue(toastAtom)
  return (
    <ol
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-4 z-[100] flex w-[min(380px,calc(100vw-32px))] -translate-x-1/2 flex-col gap-2"
    >
      {toastItems.map(item => <Item key={item.id} info={item} />)}
    </ol>
  )
}

function Item({ info }: { info: ToastItem }) {
  const tone = TONES[info.type ?? "info"]
  const Icon = tone.icon
  const setToastItems = useSetAtom(toastAtom)
  const hidden = useCallback((dismiss = true) => {
    setToastItems(prev => prev.filter(item => item.id !== info.id))
    if (dismiss) {
      info.onDismiss?.()
    }
  }, [info, setToastItems])
  const timer = useRef<Timer | undefined>(undefined)

  useMount(() => {
    timer.current = new Timer(() => {
      hidden()
    }, info.duration ?? 5000)
    return () => timer.current?.clear()
  })

  const [hovered, setHovered] = useState(false)
  useEffect(() => {
    if (hovered) {
      timer.current?.pause()
    } else {
      timer.current?.resume()
    }
  }, [hovered])

  return (
    <li
      className="sb-toast-enter pointer-events-auto flex items-start gap-2.5 rounded-inner border border-line bg-card px-space-3 py-2.5 text-dense text-ink shadow-pop"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0 stroke-[1.5]", tone.className)} aria-hidden />
      <span className="min-w-0 flex-1">{info.msg}</span>
      {info.action
        ? (
            <button
              type="button"
              className="shrink-0 rounded-control border border-line-strong bg-soft px-2.5 py-0.5 text-label text-ink-2 transition-colors duration-fast ease-out hover:border-accent/40 hover:text-ink"
              onClick={info.action.onClick}
            >
              {info.action.label}
            </button>
          )
        : null}
      <button
        type="button"
        aria-label="关闭提示"
        className="shrink-0 rounded-control p-0.5 text-muted transition-colors duration-fast ease-out hover:bg-soft hover:text-ink-2"
        onClick={() => hidden(false)}
      >
        <X className="size-3.5 stroke-[1.5]" aria-hidden />
      </button>
    </li>
  )
}
