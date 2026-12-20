import "~/styles/globals.css"
import { useEffect } from "react"
import { Outlet, createRootRouteWithContext } from "@tanstack/react-router"
import type { QueryClient } from "@tanstack/react-query"
import { Toast } from "~/components/common/toast"
import { Footer } from "~/components/footer"
import { Topbar } from "~/components/layout/topbar"
import { SourceManager } from "~/components/source-manager"
import { useOnReload } from "~/hooks/useOnReload"
import { usePWA } from "~/hooks/usePWA"
import { useSync } from "~/hooks/useSync"

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
})

function NotFoundComponent() {
  const nav = Route.useNavigate()
  useEffect(() => {
    nav({ to: "/" })
  }, [nav])
  return null
}

function RootComponent() {
  useOnReload()
  useSync()
  usePWA()

  return (
    <div className="flex min-h-screen flex-col bg-page text-ink">
      <Topbar />
      <main className="mx-auto w-full max-w-[1640px] flex-1 px-space-4 pb-space-12 pt-space-8 sm:px-space-6 lg:px-space-8">
        <Outlet />
      </main>
      <footer className="border-t border-line py-space-6">
        <Footer />
      </footer>
      <Toast />
      <SourceManager />
    </div>
  )
}
