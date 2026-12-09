import { Plus } from "@phosphor-icons/react"
import { useQuery } from "@tanstack/react-query"
import { Link, useSearch } from "@tanstack/react-router"
import { useState } from "react"

import { all, superclerk } from "@/api"
import { CampaignView } from "@/campaigns/campaign-view"
import { NewCampaignDialog } from "@/campaigns/new-campaign"
import { Button, Empty, List, Loading, Logo, Page, ROW, StatusDot, Wordmark } from "@/components/ui"

function SignedIn({ workspace, className }: { workspace: string; className: string }) {
  return (
    <form method="post" action="/oauth/signout" className={className}>
      <p className="truncate" title={workspace}>
        Signed in to <span className="font-medium text-foreground">{workspace}</span>
      </p>
      <button type="submit" className="cursor-pointer pt-1.5 hover:text-foreground">
        Sign out
      </button>
    </form>
  )
}

/** The app once this browser is signed in to `workspace`. It loads only then, so the landing page stays light. */
export default function Workspace({ workspace }: { workspace: string }) {
  const { campaign: open } = useSearch({ from: "/" })
  const campaigns = useQuery({ queryKey: ["campaigns"], queryFn: () => all(superclerk.creatorCampaigns.list()) })
  const [creating, setCreating] = useState(false)
  return (
    <div className="app-viewport flex overflow-hidden pt-[env(safe-area-inset-top)]">
      <aside className="hidden w-60 shrink-0 flex-col bg-shelf text-xs text-muted-foreground shadow-[inset_-0.5px_0_0_var(--chrome-edge)] sm:flex">
        <Link to="/" search={{}} className="flex h-12 shrink-0 items-center px-4 text-foreground">
          <Wordmark />
        </Link>
        <div className="px-2 pb-2">
          <Button variant="secondary" className="w-full justify-center" onClick={() => setCreating(true)}>
            <Plus weight="bold" className="size-3.5" />
            New campaign
          </Button>
        </div>
        <ul aria-label="Campaigns" className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto px-2 pb-2">
          {campaigns.data?.map((item) => (
            <li key={item.id}>
              {/* The router marks the open campaign's link active. */}
              <Link
                to="/"
                search={{ campaign: item.id }}
                className="flex h-[30px] items-center gap-2 rounded-[10px] px-2 text-sm text-foreground/90 hover:bg-foreground/[0.04] hover:text-foreground data-[status=active]:bg-foreground/[0.06]"
              >
                <StatusDot status={item.status} />
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <SignedIn workspace={workspace} className="px-4 pt-3" />
        <a
          href="https://github.com/superclerkhq/earnclerk"
          target="_blank"
          rel="noreferrer"
          className="px-4 py-3 hover:text-foreground"
        >
          Open source, on the Superclerk API
        </a>
      </aside>
      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        {open ? (
          <CampaignView key={open} campaignID={open} />
        ) : (
          <Page
            title="Campaigns"
            description="Each campaign pays creators for the views of the posts they publish about you."
            actions={
              <Button size="lg" onClick={() => setCreating(true)}>
                <Plus weight="bold" className="size-4" />
                New campaign
              </Button>
            }
          >
            {campaigns.data ? (
              <List
                items={campaigns.data}
                empty={
                  <Empty title="No campaigns yet">
                    Set what a post earns, share the link, and creators join, connect and post.
                  </Empty>
                }
              >
                {(item) => (
                  <li key={item.id}>
                    <Link to="/" search={{ campaign: item.id }} className={`${ROW} hover:bg-surface-strong`}>
                      <StatusDot status={item.status} />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.name}</span>
                      <span className="flex gap-1">
                        {item.platforms.map((id) => (
                          <Logo key={id} id={id} />
                        ))}
                      </span>
                      <span className="w-14 text-right text-xs text-muted-foreground capitalize">{item.status}</span>
                    </Link>
                  </li>
                )}
              </List>
            ) : (
              <Loading query={campaigns} />
            )}
            {/* Phones have no sidebar. */}
            <SignedIn workspace={workspace} className="pt-6 text-xs text-muted-foreground sm:hidden" />
          </Page>
        )}
      </main>
      {creating && <NewCampaignDialog onClose={() => setCreating(false)} />}
    </div>
  )
}
