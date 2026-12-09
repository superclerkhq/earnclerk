import { ArrowLeft } from "@phosphor-icons/react"
import type { CreatorCampaign } from "@superclerk/sdk"
import { useMutation, useQuery } from "@tanstack/react-query"
import { Link, useSearch } from "@tanstack/react-router"
import { useState } from "react"

import { all, superclerk } from "@/api"
import { FormDialog } from "@/components/form-dialog"
import { Button, chipClass, Loading, Metric, Page, PlatformList, Problem, StatusDot } from "@/components/ui"
import { count, dollars } from "@/lib/format"
import { CreatorsTab } from "./creators-tab"
import { DetailsTab } from "./details-tab"
import { PayoutsTab } from "./payouts-tab"
import { PostsTab } from "./posts-tab"
import { CampaignTabs } from "./tabs"

const Tabs = { posts: PostsTab, creators: CreatorsTab, payouts: PayoutsTab, details: DetailsTab }

// The move each status leads to; a closed campaign has none.
const Next = {
  draft: { move: "activate", label: "Activate", variant: "primary" },
  active: { move: "pause", label: "Pause", variant: "secondary" },
  paused: { move: "activate", label: "Resume", variant: "primary" },
} as const

function CloseDialog({ campaign, onClose }: { campaign: CreatorCampaign; onClose: () => void }) {
  const close = useMutation({ mutationFn: () => superclerk.creatorCampaigns.close(campaign.id), onSuccess: onClose })
  return (
    <FormDialog
      title="Close this campaign?"
      description="It takes no more creators or posts, and views stop being read. What creators are owed stays owed."
      action="Close campaign"
      variant="danger"
      mutation={close}
      onSubmit={() => close.mutate()}
      onClose={onClose}
    />
  )
}

function Moves({ campaign }: { campaign: CreatorCampaign }) {
  const [closing, setClosing] = useState(false)
  const move = useMutation({ mutationFn: (to: "activate" | "pause") => superclerk.creatorCampaigns[to](campaign.id) })
  if (campaign.status === "closed") return null
  const next = Next[campaign.status]
  return (
    <div className="flex items-center gap-2">
      <Button variant={next.variant} pending={move.isPending} onClick={() => move.mutate(next.move)}>
        {next.label}
      </Button>
      <Button variant="ghost" onClick={() => setClosing(true)}>
        Close
      </Button>
      <Problem error={move.error} />
      {closing && <CloseDialog campaign={campaign} onClose={() => setClosing(false)} />}
    </div>
  )
}

/** One campaign: its spend at a glance, then its posts, creators, payouts and terms. */
export function CampaignView({ campaignID }: { campaignID: string }) {
  const { tab = "posts" } = useSearch({ from: "/" })
  const campaign = useQuery({
    queryKey: ["campaigns", campaignID],
    queryFn: () => superclerk.creatorCampaigns.get(campaignID),
  })
  const stats = useQuery({
    queryKey: ["campaigns", campaignID, "stats"],
    queryFn: () => superclerk.creatorCampaigns.stats(campaignID),
  })
  const posts = useQuery({
    queryKey: ["campaigns", campaignID, "posts"],
    queryFn: () => all(superclerk.campaignSubmissions.list({ campaignID })),
  })
  const creators = useQuery({
    queryKey: ["campaigns", campaignID, "creators"],
    queryFn: () => all(superclerk.campaignParticipants.list({ campaignID })),
  })
  if (!campaign.data) return <Loading query={campaign} />
  if (!stats.data) return <Loading query={stats} />
  if (!posts.data) return <Loading query={posts} />
  if (!creators.data) return <Loading query={creators} />
  const item = campaign.data
  const { submissions, participants } = stats.data
  const Tab = Tabs[tab]
  return (
    <Page
      eyebrow={
        <Link
          to="/"
          search={{}}
          className="mb-1.5 inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3" />
          Campaigns
        </Link>
      }
      title={
        <>
          <StatusDot status={item.status} />
          {item.name}
        </>
      }
      description={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="capitalize">{item.status}</span>
          <PlatformList ids={item.platforms} />
        </span>
      }
      actions={<Moves campaign={item} />}
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric
          label="Committed"
          value={dollars(stats.data.committedCents)}
          detail={`of ${dollars(stats.data.budgetCents)}`}
        />
        <Metric label="Views" value={count(stats.data.platforms.reduce((total, row) => total + row.views, 0))} />
        <Metric
          label="Posts"
          value={count(submissions.tracking + submissions.inReview + submissions.approved + submissions.rejected)}
          detail={`${count(submissions.inReview)} to review`}
        />
        <Metric
          label="Creators"
          value={count(participants.active + participants.suspended)}
          detail={participants.suspended > 0 ? `${count(participants.suspended)} suspended` : undefined}
        />
      </div>
      <nav className="flex flex-wrap gap-2">
        {CampaignTabs.map((name) => (
          <Link
            key={name}
            to="/"
            search={{ campaign: campaignID, tab: name }}
            aria-current={tab === name ? "page" : undefined}
            className={chipClass(tab === name)}
          >
            <span className="capitalize">{name}</span>
          </Link>
        ))}
      </nav>
      <Tab campaign={item} stats={stats.data} posts={posts.data} creators={creators.data} />
    </Page>
  )
}
