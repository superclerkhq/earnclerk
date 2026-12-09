import type { CreatorCampaign } from "@superclerk/sdk"

export type Platform = CreatorCampaign["platforms"][number]

/** Each platform a campaign may take posts from, with its name and logo. */
export const Platforms: { id: Platform; name: string; logo: string }[] = [
  { id: "tiktok", name: "TikTok", logo: "/logos/tiktok.svg" },
  { id: "instagram", name: "Instagram", logo: "/logos/instagram.png" },
  { id: "x", name: "X", logo: "/logos/x.svg" },
  { id: "threads", name: "Threads", logo: "/logos/threads.svg" },
  { id: "youtube", name: "YouTube", logo: "/logos/youtube.svg" },
]

export const platform = (id: Platform) => Platforms.find((item) => item.id === id)!
