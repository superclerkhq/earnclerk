import "@fontsource/inter/latin-400.css"
import "@fontsource/inter/latin-500.css"
import "@fontsource/inter/latin-600.css"
import "@fontsource/jetbrains-mono/latin-400.css"
import "@fontsource/outfit/latin-600.css"
import "./index.css"

import { MutationCache, QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query"
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  RouterProvider,
  useSearch,
} from "@tanstack/react-router"
import { lazy, StrictMode, Suspense } from "react"
import { createRoot } from "react-dom/client"

import { CampaignTabs, type CampaignTab } from "@/campaigns/tabs"
import { Landing } from "@/components/landing"
import { Loading } from "@/components/ui"

// The brand's app and the creator's pages load only when opened, so the landing page stays light. The router preloads
// a route's lazy component; the brand's app is no route, so it is React's own lazy component inside Suspense.
const Workspace = lazy(() => import("@/workspace"))

// iOS Safari ignores interactive-widget=resizes-content, so the frame follows the visual viewport instead.
const viewport = window.visualViewport!
const followViewport = () => {
  if (viewport.scale !== 1) return
  document.documentElement.style.setProperty("--app-viewport-top", `${viewport.offsetTop}px`)
  document.documentElement.style.setProperty("--app-viewport-height", `${viewport.height}px`)
}
followViewport()
viewport.addEventListener("resize", followViewport)
viewport.addEventListener("scroll", followViewport)

/** The brand's app once this browser is signed in to Superclerk, and the landing page before. */
function Home() {
  const { problem } = useSearch({ from: "/" })
  const session = useQuery({
    queryKey: ["session"],
    queryFn: async (): Promise<{ workspace: string | null }> => (await fetch("/api/session")).json(),
  })
  if (!session.data) return <Loading query={session} />
  const { workspace } = session.data
  if (!workspace) return <Landing problem={problem} />
  return (
    <Suspense fallback={<Loading query={session} />}>
      <Workspace workspace={workspace} />
    </Suspense>
  )
}

const text = (value: unknown) => (typeof value === "string" ? value : undefined)

const root = createRootRoute()
const home = createRoute({
  getParentRoute: () => root,
  path: "/",
  // `problem` says why signing in or out went wrong, as the server sent the browser back.
  validateSearch: (search): { campaign?: string; tab?: CampaignTab; problem?: string } => ({
    campaign: text(search.campaign),
    tab: CampaignTabs.find((name) => name === search.tab),
    problem: text(search.problem),
  }),
  component: Home,
})
// A creator's own page: their personal link carries the token that is their only sign-in.
const creatorPage = createRoute({
  getParentRoute: () => root,
  path: "/c/$token",
  validateSearch: (search): { connect_status?: string; connect_error?: string } => ({
    connect_status: text(search.connect_status),
    connect_error: text(search.connect_error),
  }),
  component: lazyRouteComponent(() => import("@/creator/creator-page")),
})
// A campaign's open link: anyone joins with a name and email.
const joinPage = createRoute({
  getParentRoute: () => root,
  path: "/join/$code",
  component: lazyRouteComponent(() => import("@/creator/join-page")),
})
// Each route is its own const: built inline, a route's type would refer to the router being typed, and turn to any.
const router = createRouter({ routeTree: root.addChildren([home, creatorPage, joinPage]) })

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

const queryClient: QueryClient = new QueryClient({
  // After any change, every query on screen reads again, so the page shows what Superclerk now holds.
  mutationCache: new MutationCache({ onSuccess: () => queryClient.invalidateQueries() }),
  // Superclerk reads views on its own schedule; pages look again every 15 seconds.
  defaultOptions: { queries: { refetchInterval: 15_000, refetchOnWindowFocus: false, retry: 1, staleTime: 2_000 } },
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
