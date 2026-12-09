import type { ReactNode } from "react"

import { PlatformList } from "@/components/ui"
import { count, day, dollars } from "@/lib/format"
import type { CampaignData } from "./tabs"

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title}>
    <h2 className="mb-2.5 px-1 text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>
    <div className="flex flex-col gap-1.5">{children}</div>
  </section>
)

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-3 rounded-lg bg-muted/50 px-4 py-3.5 text-[13.5px] sm:flex-row sm:items-center sm:justify-between">
    <p className="font-medium">{label}</p>
    <div>{children}</div>
  </div>
)

/** What creators are asked to do and what a post earns, as the campaign was set. */
export function DetailsTab({ campaign }: CampaignData) {
  return (
    <div className="space-y-6">
      <Group title="The brief">
        <p className="rounded-lg bg-muted/50 px-4 py-3.5 text-[13.5px] whitespace-pre-wrap">
          {campaign.brief || "No rules written."}
        </p>
        <p className="px-1 text-xs text-muted-foreground">Creators see it as written.</p>
      </Group>
      <Group title="Pay">
        <Row label="Per 1,000 views">{dollars(campaign.per1kViewsCents)}</Row>
        <Row label="Per approved post">{dollars(campaign.perPostCents)}</Row>
        <Row label="Earns from">{count(campaign.minViews)} views</Row>
        <Row label="Most a post earns">
          {campaign.maxPerPostCents === null ? "No cap" : dollars(campaign.maxPerPostCents)}
        </Row>
        <Row label="Budget">{dollars(campaign.budgetCents)}</Row>
      </Group>
      <Group title="Tracking">
        <Row label="Platforms">
          <PlatformList ids={campaign.platforms} />
        </Row>
        <Row label="Each post read for">{campaign.trackingDays} days</Row>
        <Row label="Hold before payable">{campaign.holdDays} days</Row>
        <Row label="Starts">{day(campaign.startsAt)}</Row>
        <Row label="Ends">{campaign.endsAt ? day(campaign.endsAt) : "When you close it"}</Row>
      </Group>
    </div>
  )
}
