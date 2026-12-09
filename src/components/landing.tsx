import { ArrowRight, Eye, GithubLogo, HandCoins, ShieldCheck } from "@phosphor-icons/react"
import type { ReactNode } from "react"

import {
  CreateScreen,
  CreatorScreen,
  FilesScreen,
  InviteScreen,
  PayScreen,
  PostScreen,
  ReadingsScreen,
  ReviewScreen,
  Screen,
} from "@/components/landing-screens"
import { Button, buttonClass, PlatformList, Wordmark } from "@/components/ui"

const GITHUB = "https://github.com/superclerkhq/earnclerk"
const DEPLOY = `https://deploy.workers.cloudflare.com/?url=${GITHUB}`
const DOCS = "https://docs.superclerk.com/creator-campaigns"

const Point = ({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) => (
  <div className="rounded-2xl bg-surface-soft px-5 py-4">
    <p className="flex items-center gap-2 text-sm font-medium">
      <span className="text-brand">{icon}</span>
      {title}
    </p>
    <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">{children}</p>
  </div>
)

function Section({ id, title, lead, children }: { id: string; title: string; lead: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-8">
      <h2 id={`${id}-title`} className="text-[26px] leading-tight font-semibold tracking-tight sm:text-[32px]">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted-foreground">{lead}</p>
      <div className="mt-8">{children}</div>
    </section>
  )
}

/** A titled tile of plain text: a case, an answer, a way to pay. */
const Tile = ({ title, children }: { title: string; children: ReactNode }) => (
  <li className="rounded-2xl bg-surface-soft p-5">
    <h3 className="text-[15px] font-semibold tracking-tight">{title}</h3>
    <div className="mt-1.5 text-[13.5px] leading-6 text-muted-foreground">{children}</div>
  </li>
)

/** One step of how it works, over the piece of the app that does it. */
const Step = ({
  number,
  title,
  children,
  screen,
}: {
  number: number
  title: string
  children: ReactNode
  screen: ReactNode
}) => (
  <li className="flex flex-col overflow-hidden rounded-2xl bg-surface-soft px-5 pt-5">
    <p className="text-[13px] font-medium text-brand tabular-nums">{number}</p>
    <h3 className="mt-0.5 text-[17px] font-semibold tracking-tight">{title}</h3>
    <p className="mt-1.5 text-[13.5px] leading-6 text-muted-foreground">{children}</p>
    <div className="mt-auto pt-6">
      <Screen>{screen}</Screen>
    </div>
  </li>
)

/** A moment in one post's life: when, what happened, and the money it moved. On a phone the words go under. */
const Moment = ({ when, money, children }: { when: string; money?: string; children: ReactNode }) => (
  <li className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 rounded-xl bg-surface-soft px-4 py-3 text-[13.5px] leading-6 sm:grid-cols-[8rem_1fr_8rem]">
    <span className="text-muted-foreground">{when}</span>
    <span className="order-last col-span-2 sm:order-none sm:col-span-1">{children}</span>
    <span className="text-right font-medium tabular-nums">{money}</span>
  </li>
)

const UseCase = ({ title, setup, children }: { title: string; setup: string; children: ReactNode }) => (
  <li className="flex flex-col rounded-2xl bg-surface-soft p-5">
    <h3 className="text-[16px] font-semibold tracking-tight">{title}</h3>
    <p className="mt-1.5 text-[13.5px] leading-6 text-muted-foreground">{children}</p>
    <p className="mt-auto pt-4">
      <span className="block rounded-xl bg-background px-3.5 py-2.5 text-[12.5px] leading-5">{setup}</span>
    </p>
  </li>
)

const Bullets = ({ items }: { items: ReactNode[] }) => (
  <ul className="space-y-2.5 text-[14px] leading-6">
    {items.map((item, index) => (
      <li key={index} className="flex gap-3">
        <span aria-hidden className="mt-[9px] size-1.5 shrink-0 rounded-full bg-brand" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
)

const Code = ({ children }: { children: string }) => (
  <code className="rounded bg-foreground/[0.06] px-1 py-0.5 font-mono text-[12.5px] whitespace-nowrap">{children}</code>
)

const SignIn = () => (
  <form method="post" action="/oauth/signin">
    <Button type="submit" size="lg">
      Sign in with Superclerk
      <ArrowRight weight="bold" className="size-4" />
    </Button>
  </form>
)

/** A request's way from a browser to Superclerk, through this copy of Earnclerk. */
const Route = ({ who, from, through, to }: { who: string; from: string; through: string; to: string }) => (
  <li className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-surface-soft px-4 py-3 text-[13.5px]">
    <span className="font-medium">{who}</span>
    <span className="text-muted-foreground">{from}</span>
    <ArrowRight className="size-3.5 text-muted-foreground" />
    <span className="text-muted-foreground">{through}</span>
    <ArrowRight className="size-3.5 text-muted-foreground" />
    <Code>{to}</Code>
  </li>
)

const Nav = [
  { href: "#how", label: "How it works" },
  { href: "#use-cases", label: "Use cases" },
  { href: "#creators", label: "Creators" },
  { href: "#open-source", label: "Open source" },
  { href: "#deploy", label: "Deploy" },
]

// Where a creator's money sits, in the order it moves.
const Balances = [
  ["Earning", "Views are counting and the post isn't approved yet."],
  ["Held", "Approved, waiting out the campaign's hold."],
  ["Payable", "Yours to pay, through Superclerk or your own way."],
  ["On its way", "Paid through Superclerk. Stripe sends it 7 days later."],
  ["Paid", "In the creator's bank, or marked paid by you."],
]

const DeploySteps = [
  <>Click Deploy to Cloudflare and sign in to Cloudflare.</>,
  <>Connect GitHub or GitLab. Cloudflare copies this repository into your account.</>,
  <>
    Paste any long random string as <Code>SESSION_SECRET</Code>; <Code>openssl rand -base64 32</Code> makes one. Leave{" "}
    <Code>SUPERCLERK_URL</Code> as it is.
  </>,
  <>Deploy, open your Worker's address, and sign in with Superclerk.</>,
]

/** What a brand sees before signing in: what the app does, how, for whom, and how to run a copy of their own. */
export function Landing({ problem }: { problem?: string }) {
  return (
    <div className="app-viewport overflow-y-auto">
      <main className="mx-auto flex max-w-5xl flex-col gap-24 px-5 pt-10 pb-16 sm:gap-28 sm:pt-14">
        <div className="flex flex-col gap-14 sm:gap-20">
          <nav className="flex items-center justify-between gap-4">
            <Wordmark />
            <div className="flex items-center gap-1 text-[13px] text-muted-foreground">
              {Nav.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="hidden rounded-md px-2.5 py-1.5 hover:text-foreground md:block"
                >
                  {item.label}
                </a>
              ))}
              <a href={GITHUB} target="_blank" rel="noreferrer" className={buttonClass("ghost", "md")}>
                <GithubLogo weight="bold" className="size-4" />
                GitHub
              </a>
            </div>
          </nav>
          <div className="max-w-3xl">
            <h1 className="text-[34px] leading-tight font-semibold tracking-tight sm:text-[44px]">
              Pay creators for real views.
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted-foreground">
              Creators post about you on their own accounts. Earnclerk reads each post's views from the platform for 30
              days, flags views that look bought, and keeps what every creator is owed. You approve, and pay them your
              way.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <SignIn />
              <a href={GITHUB} target="_blank" rel="noreferrer" className={buttonClass("ghost", "lg")}>
                <GithubLogo weight="bold" className="size-4" />
                Open source
              </a>
            </div>
            {problem && <p className="mt-4 text-[13px] text-destructive">{problem}</p>}
            <p className="mt-5 text-[13px] text-muted-foreground">
              Free and open source, MIT license. Deploy your own copy on Cloudflare's free plan.
            </p>
          </div>
          <div className="space-y-6">
            <p className="text-[13px] text-muted-foreground">
              <PlatformList />
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <Point icon={<Eye weight="bold" className="size-4" />} title="Views from the source">
                Creators connect read-only. Views come from TikTok, Instagram, X, Threads and YouTube, never from a
                screenshot.
              </Point>
              <Point icon={<ShieldCheck weight="bold" className="size-4" />} title="Fraud flagged, not decided">
                Late jumps, views far above followers and silent audiences lower a post's score. You decide.
              </Point>
              <Point icon={<HandCoins weight="bold" className="size-4" />} title="Pay your way">
                Per 1,000 views, per post, or both, within your budget. Pay them all in one card payment through
                Superclerk, or your own way and record it.
              </Point>
            </div>
          </div>
        </div>

        <Section
          id="how"
          title="How it works"
          lead="Six steps, from a draft to creators paid. Superclerk reads views on its own schedule, so a campaign keeps running while nobody has Earnclerk open."
        >
          <ol className="grid gap-3 md:grid-cols-2">
            <Step number={1} title="Create a campaign" screen={<CreateScreen />}>
              Say what a post must do, on which platforms, and what it earns: per 1,000 views, per approved post, or
              both, with a cap per post and a budget. It starts as a draft; pay and platforms lock once you activate it.
            </Step>
            <Step number={2} title="Invite creators" screen={<InviteScreen />}>
              Add a creator by name for a personal link, or share the campaign's open link. Creators get no account and
              no password: their link is their page.
            </Step>
            <Step number={3} title="Creators connect and post" screen={<PostScreen />}>
              They connect their account through a link that only reads it, post as they always do, and paste the post's
              link. Nothing is ever posted or sent from their account.
            </Step>
            <Step number={4} title="Superclerk reads the views" screen={<ReadingsScreen />}>
              As the post comes in, an hour, six hours and a day later, then daily for the campaign's window. Each
              reading earns what its new views add, within the cap and the budget.
            </Step>
            <Step number={5} title="You review" screen={<ReviewScreen />}>
              Every post gets a 0–100 score with plain reasons. No reason rejects a post: you approve or reject, one at
              a time or every post shown at once, and the creator sees the reason you pick.
            </Step>
            <Step number={6} title="You pay" screen={<PayScreen />}>
              Approved money is payable once its hold ends. Pay everyone ready in one card payment through Superclerk,
              now or daily or weekly, or pay by PayPal, Wise or bank and mark them paid.
            </Step>
          </ol>
        </Section>

        <Section
          id="example"
          title="One post, from start to paid"
          lead="Café Lumière runs Café clips: $2 per 1,000 views once a post has 1,000, at most $100 a post, a $500 budget, each post read for 30 days and held 10 days once approved."
        >
          <ol className="grid gap-1.5">
            <Moment when="Day 0">
              Café Lumière activates the campaign and adds Maya. She opens her link, connects TikTok, posts a 15-second
              video at the café and pastes its link.
            </Moment>
            <Moment when="Day 0" money="$0.00">
              First reading: 600 views. Under 1,000, so nothing yet.
            </Moment>
            <Moment when="1 hour later" money="$4.80">
              2,400 views.
            </Moment>
            <Moment when="6 hours later" money="$19.60">
              9,800 views.
            </Moment>
            <Moment when="1 day later" money="$42.00">
              21,000 views. From here it's read once a day.
            </Moment>
            <Moment when="Day 7" money="$77.00">
              38,500 views.
            </Moment>
            <Moment when="Day 30" money="$82.40">
              Last reading: 41,200 views. Its 30 days are over, so it waits for you to review it.
            </Moment>
            <Moment when="Day 31" money="$82.40 owed">
              You approve it. Score 100: nothing looks bought. The money is held for 10 days.
            </Moment>
            <Moment when="Day 41" money="$85.70 charged">
              It's payable. You pay through Superclerk: $82.40 plus Superclerk's 4% fee, $3.30, in one card payment.
            </Moment>
            <Moment when="Day 48" money="$82.40 paid">
              Stripe pays Maya, to her bank. Her page shows it paid.
            </Moment>
          </ol>
          <h3 className="mt-10 text-[17px] font-semibold tracking-tight">And a post with bought views</h3>
          <ol className="mt-4 grid gap-1.5">
            <Moment when="Day 0" money="$2.20">
              Jordan, with 900 followers, submits a post at 1,100 views.
            </Moment>
            <Moment when="Day 3" money="$100.00">
              The next reading jumps to 64,000 views with 40 likes. It hits the $100 cap, and its score falls to 10:
              most views came late in one jump, far above the account's followers, with almost no likes, comments or
              shares.
            </Moment>
            <Moment when="Day 3" money="$100.00 back">
              Jordan's page says the brand will look at these views. You reject it as "Views don't look real". It stops
              being read, and the $100 goes back to your budget.
            </Moment>
          </ol>
        </Section>

        <Section
          id="use-cases"
          title="Use cases"
          lead="One kind of campaign, set up four ways. Every number below is a field on the New campaign form."
        >
          <ul className="grid gap-3 md:grid-cols-2">
            <UseCase
              title="A café, a gym or a salon"
              setup="TikTok and Instagram · $2 per 1,000 views from 1,000 views · up to $100 a post · $500 budget"
            >
              Local food and lifestyle creators post about a visit. Add the ones you know by name: each gets a personal
              link to a page that shows only your campaigns.
            </UseCase>
            <UseCase
              title="An app's clipping campaign"
              setup="TikTok, Instagram and YouTube · $1 per 1,000 views from 5,000 views · up to $250 a post · $3,000 budget"
            >
              Share the open link in your Discord or your own posts. Clippers join with a name and an email, cut clips
              of your videos and submit them. The cap keeps one viral clip from taking the budget, and the score flags
              views that look bought.
            </UseCase>
            <UseCase
              title="A product launch with UGC creators"
              setup="$50 per approved post + $1 per 1,000 views · up to $300 a post · held 14 days"
            >
              Pay a flat fee for each post you approve, plus its reach. Check every post against the brief before it's
              owed: an off-brief post is rejected with the reason the creator sees.
            </UseCase>
            <UseCase
              title="A new song"
              setup="TikTok, Instagram and YouTube · $1.50 per 1,000 views from 2,000 views · up to $150 a post"
            >
              Creators use your song in their own videos. Every post is read from the platform, so you pay for the views
              it counted, not for screenshots.
            </UseCase>
          </ul>
        </Section>

        <Section
          id="questions"
          title="What happens when…"
          lead="The cases that come up once a campaign is running, and what happens in each."
        >
          <ul className="grid gap-3 md:grid-cols-2">
            <Tile title="A creator buys views">
              Every post is scored 0–100 from its readings: most views arriving late in one jump, views far above the
              account's followers, an audience that never likes or comments, views stopping just under the cap. You see
              the reasons; reject it and what it earned goes back to the budget.
            </Tile>
            <Tile title="A post is deleted after you approve it">
              It stops being read. Money still in its hold goes back to the budget; money past its hold stays owed.
            </Tile>
            <Tile title="Views go down">Nothing is taken back. A reading only ever adds what new views earn.</Tile>
            <Tile title="The budget runs out">
              Posts earn up to what's left, then the campaign takes no new posts. Everything earned stays owed.
            </Tile>
            <Tile title="The same post comes in twice">
              It's refused: a post earns once, in one campaign. So is a post published before the campaign started.
            </Tile>
            <Tile title="A creator loses their link">
              Give them a new one from the Creators tab. The old link stops working at once, in every campaign.
            </Tile>
            <Tile title="The open link spreads further than you meant">
              Make a new open link. The old ones stop working at once; creators who already joined stay in.
            </Tile>
            <Tile title="A creator breaks the rules">
              Suspend them to stop their posts for a while, or remove them for good. Removing rejects their undecided
              posts and gives what those earned back to the budget. What you already owe stays owed.
            </Tile>
            <Tile title="A creator lives where Stripe can't pay">
              Pay them by PayPal, Wise or bank, then mark them paid with your reference. Superclerk won't record more
              than they're owed.
            </Tile>
            <Tile title="Your card payment is refunded or disputed">
              Stripe pays creators 7 days after your payment. If it's refunded or disputed before then, nobody is paid
              and their money is payable again.
            </Tile>
            <Tile title="A creator is owed less than $20">
              Paying through Superclerk leaves them for a later payment. You can still pay them yourself and mark it.
            </Tile>
            <Tile title="You pause or close the campaign">
              Pausing stops new joins and posts until you resume. Closing also stops reading views, for good. Either
              way, what creators are owed stays owed.
            </Tile>
          </ul>
        </Section>

        <Section
          id="creators"
          title="What creators get"
          lead="A page of their own, opened by their link. It's how they connect, post, see what they earn and get paid."
        >
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
            <Bullets
              items={[
                "No account and no password. Their link is their page; keep it, and they can always come back.",
                "Each account connects once, through a link that only reads it. Nothing is posted or sent from it.",
                "Every campaign of yours they're in, on one page: its pay, its brief, and each post's views and earnings.",
                "Earning, payable and paid for each campaign, and the reason for any post you reject.",
                "Payouts set up once on Stripe's own pages, to a bank in the US, Canada, the UK, Switzerland or the EEA except Iceland.",
                "Another of your campaigns joined with its link or code.",
              ]}
            />
            <div className="overflow-hidden rounded-2xl bg-surface-soft px-5 pt-5">
              <Screen>
                <CreatorScreen />
              </Screen>
            </div>
          </div>
        </Section>

        <Section
          id="paying"
          title="Paying creators"
          lead="Pay through Superclerk in one card payment, or your own way. Earnclerk keeps the books either way."
        >
          <ul className="grid gap-3 md:grid-cols-2">
            <Tile title="Through Superclerk">
              <Bullets
                items={[
                  "One card payment pays every creator owed $20 or more who set up payouts.",
                  "Superclerk's fee is 4% a creator, at least $0.50, on top.",
                  "Stripe pays creators 7 days later, to their bank.",
                  "Turn on daily or weekly payouts, and the card your first payment saved pays on its own.",
                ]}
              />
            </Tile>
            <Tile title="Your own way">
              <Bullets
                items={[
                  "PayPal, Wise, a bank transfer: pay them however you like.",
                  "Mark them paid with your payout's reference.",
                  "Export who is owed as a CSV, ready for a payouts tool.",
                  "Anyone Stripe can't pay is paid this way.",
                ]}
              />
            </Tile>
          </ul>
          <ol className="mt-3 grid gap-1.5 sm:grid-cols-5">
            {Balances.map(([name, about]) => (
              <li key={name} className="rounded-xl bg-surface-soft px-4 py-3">
                <p className="text-[13.5px] font-medium">{name}</p>
                <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{about}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section
          id="open-source"
          title="Open source"
          lead="Earnclerk is MIT-licensed. Read it, fork it, change how it looks, add pages, or run it under your own name."
        >
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
            <Bullets
              items={[
                "No database to run: campaigns, creators, posts and payments live in your Superclerk workspace.",
                "No developer app to register with TikTok, Instagram, X, Threads or YouTube: Superclerk connects creators.",
                <>
                  The whole server is one file, <Code>worker/index.ts</Code>, built on Hono.
                </>,
                "The pages are React with Vite, TanStack Router and Query, and Tailwind.",
                <>
                  Every call goes through the typed <Code>@superclerk/sdk</Code> from npm.
                </>,
              ]}
            />
            <div className="overflow-hidden rounded-2xl bg-surface-soft px-5 pt-5">
              <Screen>
                <FilesScreen />
              </Screen>
            </div>
          </div>
          <h3 className="mt-12 text-[17px] font-semibold tracking-tight">Build more on the same API</h3>
          <p className="mt-1.5 max-w-2xl text-[14px] leading-6 text-muted-foreground">
            Earnclerk uses part of Superclerk's Creator Campaigns API. A fork can use the rest.
          </p>
          <ul className="mt-5 grid gap-3 md:grid-cols-3">
            <Tile title="More ways to pay">
              Rates per platform, bonuses as a post's views pass milestones, a pool split across approved posts when the
              campaign closes, and retainers for ambassadors.
            </Tile>
            <Tile title="Events and webhooks">
              An event for every change, from a post coming in to a payout landing, sent to your webhook or listed for
              30 days.
            </Tile>
            <Tile title="Test mode">
              Test keys with a workspace of their own: set a post's views, move a clock forward, and pay with simulated
              payouts.
            </Tile>
            <Tile title="Hosted pages">
              Superclerk hosts the join page, each creator's page, and a read-only campaign page for clients. Any site
              may show them in a frame.
            </Tile>
            <Tile title="AI agents">
              Superclerk's MCP server gives an agent the same operations as tools: list campaigns, review posts, pay
              creators.
            </Tile>
            <Tile title="One SDK">
              <Code>npm install @superclerk/sdk</Code>: every call typed, from creating a campaign to paying its
              creators.
            </Tile>
          </ul>
          <a href={DOCS} target="_blank" rel="noreferrer" className={`mt-5 ${buttonClass("secondary", "lg")}`}>
            Read the Creator Campaigns guide
            <ArrowRight weight="bold" className="size-4" />
          </a>
        </Section>

        <Section
          id="deploy"
          title="Deploy your own"
          lead="About two minutes, and Cloudflare's free plan covers it. Your copy, your address, your Superclerk workspace."
        >
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
            <div className="space-y-6">
              <ol className="grid gap-1.5">
                {DeploySteps.map((step, index) => (
                  <li key={index} className="flex gap-3 rounded-xl bg-surface-soft px-4 py-3 text-[13.5px] leading-6">
                    <span className="font-medium text-brand tabular-nums">{index + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-3">
                <a href={DEPLOY} target="_blank" rel="noreferrer" className={buttonClass("primary", "lg")}>
                  Deploy to Cloudflare
                  <ArrowRight weight="bold" className="size-4" />
                </a>
                <a href={GITHUB} target="_blank" rel="noreferrer" className={buttonClass("ghost", "lg")}>
                  <GithubLogo weight="bold" className="size-4" />
                  View on GitHub
                </a>
              </div>
              <p className="text-[13px] leading-6 text-muted-foreground">
                There's no client secret and no developer console: your copy's own address is its sign-in ID, and
                Superclerk reads <Code>/oauth/client.json</Code> from it.
              </p>
            </div>
            <div className="rounded-2xl bg-surface-soft p-5">
              <p className="text-[15px] font-semibold tracking-tight">Or run it on your computer</p>
              <pre className="mt-3 rounded-xl whitespace-pre-wrap bg-background px-4 py-3.5 font-mono text-[12.5px] leading-6">
                {`bun install
echo "SESSION_SECRET=$(openssl rand -base64 32)" > .dev.vars
bun run dev`}
              </pre>
              <p className="mt-3 text-[13px] leading-6 text-muted-foreground">
                <Code>bun test</Code> runs the tests and <Code>bun run typecheck</Code> checks the types.
              </p>
            </div>
          </div>
        </Section>

        <Section
          id="security"
          title="Sign-in and your data"
          lead="Your copy of Earnclerk keeps no data of its own. It signs you in and passes each call to Superclerk."
        >
          <ul className="grid gap-1.5">
            <Route
              who="Brand"
              from="Your browser"
              through="your Earnclerk, which adds your key"
              to="api.superclerk.com"
            />
            <Route
              who="Creator"
              from="Their browser"
              through="your Earnclerk, which passes their link's token"
              to="api.superclerk.com/v1/creator"
            />
          </ul>
          <div className="mt-8">
            <Bullets
              items={[
                "Brands sign in with Superclerk through OAuth with PKCE, asking only to run creator campaigns.",
                <>
                  The key is sealed with your <Code>SESSION_SECRET</Code> into a cookie page scripts can't read. Signing
                  out revokes it.
                </>,
                "A creator's token reaches only their own page. It shows once, when they're added or join, and you can replace it at any time.",
                "Views come from each platform through Superclerk's own connection. Instagram creators need a professional account: creator or business.",
                "Amounts are in US dollars.",
              ]}
            />
          </div>
        </Section>

        <section aria-labelledby="start-title" className="rounded-2xl bg-surface-soft px-6 py-10 sm:px-10">
          <h2 id="start-title" className="text-[26px] leading-tight font-semibold tracking-tight sm:text-[32px]">
            Start paying for real views.
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted-foreground">
            Sign in with your Superclerk workspace, or deploy your own copy first.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <SignIn />
            <a href={DEPLOY} target="_blank" rel="noreferrer" className={buttonClass("secondary", "lg")}>
              Deploy to Cloudflare
            </a>
          </div>
        </section>

        <footer className="-mt-12 flex flex-wrap items-center justify-between gap-4 text-[13px] text-muted-foreground">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Wordmark />
            MIT license · Built on the Superclerk API
          </span>
          <span className="flex gap-4">
            <a href={GITHUB} target="_blank" rel="noreferrer" className="hover:text-foreground">
              GitHub
            </a>
            <a href={DOCS} target="_blank" rel="noreferrer" className="hover:text-foreground">
              Docs
            </a>
          </span>
        </footer>
      </main>
    </div>
  )
}
