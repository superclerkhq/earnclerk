import type { CampaignParticipant, CampaignStats, CampaignSubmission, CreatorCampaign } from "@superclerk/sdk"

export const CampaignTabs = ["posts", "creators", "payouts", "details"] as const
export type CampaignTab = (typeof CampaignTabs)[number]

/** What every tab of a campaign is drawn from. */
export type CampaignData = {
  campaign: CreatorCampaign
  stats: CampaignStats
  posts: CampaignSubmission[]
  creators: CampaignParticipant[]
}
