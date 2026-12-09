import { Copy, DownloadSimple, HandCoins } from "@phosphor-icons/react"
import { clsx } from "clsx"
import type { ReactNode } from "react"

import { Button, chipClass, FIELD, Logo, Mark, Metric, ROW } from "@/components/ui"

// The landing page's pictures of the app, drawn with the app's own parts and one sample campaign: Café Lumière's
// "Café clips", $2 per 1,000 views from 1,000 views, up to $100 a post, read for 30 days.

/** A piece of the app cut off at its panel's bottom edge. It is a picture: nothing in it takes a press or focus. */
export const Screen = ({ children }: { children: ReactNode }) => (
  <div inert className="rounded-t-xl border border-b-0 border-border bg-background p-3.5 select-none">
    {children}
  </div>
)

const Value = ({ label, value }: { label: string; value: string }) => (
  <div className="space-y-1.5">
    <p className="truncate text-xs font-medium">{label}</p>
    <p className={clsx(FIELD, "truncate")}>{value}</p>
  </div>
)

const LinkLine = ({ label, link }: { label: string; link: string }) => (
  <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs">
    <span className="shrink-0 text-muted-foreground">{label}</span>
    <code className="min-w-0 flex-1 truncate">{link}</code>
    <Copy weight="bold" className="size-3.5 shrink-0 text-muted-foreground" />
  </div>
)

export const CreateScreen = () => (
  <div className="space-y-3">
    <p className="text-sm font-semibold">New campaign</p>
    <div className="flex flex-wrap gap-2">
      <span className={chipClass(true)}>
        <Logo id="tiktok" alt="" />
        TikTok
      </span>
      <span className={chipClass(true)}>
        <Logo id="instagram" alt="" />
        Instagram
      </span>
      <span className={chipClass(false)}>
        <Logo id="youtube" alt="" />
        YouTube
      </span>
    </div>
    <div className="grid grid-cols-2 gap-2.5">
      <Value label="Per 1,000 views ($)" value="2" />
      <Value label="Views before it earns" value="1000" />
      <Value label="Most one post earns ($)" value="100" />
      <Value label="Budget ($)" value="500" />
    </div>
  </div>
)

export const InviteScreen = () => (
  <div className="space-y-1.5">
    <LinkLine label="Open link" link={`${location.host}/join/Qm7vXk2pL9aT4wZe`} />
    <LinkLine label="Maya's link" link={`${location.host}/c/cr_4fJ9sLq2…`} />
    <div className={ROW}>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Maya</p>
        <p className="truncate text-xs text-muted-foreground">maya@example.com</p>
      </div>
      <span className="flex items-center gap-1 text-xs">
        <Logo id="tiktok" />
        @maya.eats
      </span>
    </div>
  </div>
)

export const PostScreen = () => (
  <div className="space-y-3">
    <p className="text-[15px] font-semibold tracking-tight">Hi Maya</p>
    <div className="flex flex-wrap gap-2">
      <span className="flex items-center gap-2 rounded-full bg-surface-soft px-3 py-1.5 text-[13px]">
        <Logo id="tiktok" />
        @maya.eats
      </span>
      <Button variant="secondary">
        <Logo id="instagram" alt="" />
        Connect Instagram
      </Button>
    </div>
    <div className="flex gap-2">
      <p className={clsx(FIELD, "flex-1 truncate")}>https://www.tiktok.com/@maya.eats/video/74…</p>
      <Button>Submit</Button>
    </div>
  </div>
)

// Maya's post, read as it came in, an hour, six hours and a day later, then daily to day 30.
const Readings = [600, 2_400, 9_800, 21_000, 27_500, 31_000, 34_200, 36_100, 37_600, 38_500, 40_300, 41_200]
const Ticks: Record<number, string> = { 0: "Now", 2: "6 h", 3: "1 day", 11: "Day 30" }

export function ReadingsScreen() {
  const x = (index: number) => 8 + (index / (Readings.length - 1)) * 284
  const y = (views: number) => 78 - (views / 41_200) * 66
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="flex items-center gap-1.5 font-medium">
          <Logo id="tiktok" />
          Maya
        </span>
        <span className="tabular-nums">
          41,200 views · <span className="font-semibold">$82.40</span>
        </span>
      </div>
      <svg viewBox="0 0 300 100" className="w-full text-brand" aria-hidden>
        <polyline
          points={Readings.map((views, index) => `${x(index)},${y(views)}`).join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        {Readings.map((views, index) => (
          <circle key={index} cx={x(index)} cy={y(views)} r="2.5" className="fill-background" stroke="currentColor" />
        ))}
        {Object.entries(Ticks).map(([index, label]) => (
          <text
            key={index}
            x={x(Number(index))}
            y="96"
            textAnchor={index === "0" ? "start" : index === "11" ? "end" : "middle"}
            className="fill-muted-foreground text-[9px]"
          >
            {label}
          </text>
        ))}
      </svg>
    </div>
  )
}

const PostLine = ({
  name,
  views,
  score,
  earned,
  note,
}: {
  name: string
  views: string
  score: number
  earned: string
  note: string
}) => (
  <div className={ROW}>
    <div className="min-w-0 flex-1">
      <p className="flex items-center gap-1.5 text-sm font-medium">
        <Logo id="tiktok" />
        {name}
      </p>
      <p className="truncate text-xs text-muted-foreground">{note}</p>
    </div>
    <span className="text-sm tabular-nums">{views}</span>
    <span className={clsx("text-sm font-semibold tabular-nums", score >= 70 ? "text-emerald-600" : "text-destructive")}>
      {score}
    </span>
    <span className="text-sm tabular-nums">{earned}</span>
    <div className="flex gap-1.5">
      <Button variant="success" size="sm">
        Approve
      </Button>
      <Button variant="ghost" size="sm">
        Reject
      </Button>
    </div>
  </div>
)

export const ReviewScreen = () => (
  <div className="space-y-1.5">
    <PostLine name="Maya" views="41,200" score={100} earned="$82.40" note="To review" />
    <PostLine
      name="Jordan"
      views="64,000"
      score={10}
      earned="$100.00"
      note="Tracking · Most views came late, in one jump · Views far above the account's followers"
    />
  </div>
)

export const PayScreen = () => (
  <div className="space-y-2.5">
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <p>
        <span className="font-semibold tabular-nums">$82.40</span>{" "}
        <span className="text-muted-foreground">payable now</span>
      </p>
      <div className="flex gap-2">
        <Button variant="secondary">
          <DownloadSimple weight="bold" className="size-3.5" />
          Export CSV
        </Button>
        <Button>
          <HandCoins weight="bold" className="size-3.5" />
          Pay through Superclerk
        </Button>
      </div>
    </div>
    <div className={ROW}>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Maya</p>
        <p className="truncate text-xs text-muted-foreground">$0.00 paid so far · maya@example.com</p>
      </div>
      <span className="text-sm font-semibold tabular-nums">$82.40</span>
      <Button size="sm" variant="secondary">
        Mark paid
      </Button>
    </div>
    <div className="flex flex-wrap gap-2">
      <span className={chipClass(false)}>Daily</span>
      <span className={chipClass(true)}>Weekly, on Mondays</span>
      <span className={chipClass(false)}>Off</span>
    </div>
  </div>
)

export const CreatorScreen = () => (
  <div className="space-y-4">
    <div>
      <p className="text-xs text-muted-foreground">Café Lumière</p>
      <p className="text-[18px] font-semibold tracking-tight">Hi Maya</p>
    </div>
    <div className="space-y-2">
      <p className="text-sm font-medium">Getting paid</p>
      <p className="text-xs text-muted-foreground">
        Payouts are ready: Café Lumière pays you through Stripe, to your bank.
      </p>
    </div>
    <div className="space-y-3 rounded-2xl border border-border p-4">
      <p className="text-[16px] font-semibold tracking-tight">Café clips</p>
      <p className="text-[13px] text-muted-foreground">
        You earn $2.00 per 1,000 views, once a post has 1,000 views, up to $100.00 a post. Views count for 30 days after
        you submit.
      </p>
      <div className="grid grid-cols-3 gap-2">
        <Metric label="Earning" value="$0.00" />
        <Metric label="Payable" value="$82.40" />
        <Metric label="Paid" value="$0.00" />
      </div>
      <div className={ROW}>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-medium">
            <Logo id="tiktok" />
            Approved
          </p>
          <p className="truncate text-xs text-muted-foreground">Views counted for 30 days</p>
        </div>
        <span className="text-sm tabular-nums">41,200 views</span>
        <span className="text-sm font-semibold tabular-nums">$82.40</span>
      </div>
    </div>
  </div>
)

// What the repository holds, as its folders are laid out.
const Files = [
  ["worker/index.ts", "The whole server: sign-in, and every call to Superclerk"],
  ["src/campaigns/", "The brand's screens: campaigns, posts, creators, payouts"],
  ["src/creator/", "The creator's page and the join page"],
  ["src/components/", "Buttons, fields, dialogs and this page"],
  ["test/", "The server's tests"],
  ["wrangler.jsonc", "One Cloudflare Worker, with no database"],
]

export const FilesScreen = () => (
  <div className="space-y-1.5 font-mono text-xs">
    <p className="flex items-center gap-2 pb-1 font-sans text-sm font-medium">
      <Mark className="size-4" />
      earnclerk
    </p>
    {Files.map(([path, about]) => (
      <div key={path} className="flex flex-col gap-0.5 rounded-lg bg-muted/50 px-3 py-2 sm:flex-row sm:gap-3">
        <span className="shrink-0 sm:w-36">{path}</span>
        <span className="font-sans text-muted-foreground">{about}</span>
      </div>
    ))}
  </div>
)
