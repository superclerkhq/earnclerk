import { ArrowSquareOut, CheckCircle } from "@phosphor-icons/react"
import type {
  CreatorPayoutAccount,
  CreatorPayoutAccountCreate,
  CreatorSubmission,
  JoinedCampaign,
  Superclerk,
} from "@superclerk/sdk"
import { APIError } from "@superclerk/sdk"
import { useMutation, useQuery } from "@tanstack/react-query"
import { useParams, useSearch } from "@tanstack/react-router"

import { all, creatorClient } from "@/api"
import {
  Button,
  Empty,
  FIELD,
  fields,
  List,
  Loading,
  Logo,
  Mark,
  Metric,
  PlatformList,
  Problem,
  ROW,
  StripeMark,
  TextInput,
} from "@/components/ui"
import { count, day, dollars } from "@/lib/format"
import { platform, type Platform } from "@/lib/platforms"

const Status: Record<CreatorSubmission["status"], string> = {
  tracking: "Counting views",
  in_review: "Waiting for the brand",
  approved: "Approved",
  rejected: "Rejected",
}

const Flag = {
  post_deleted: "The post is gone from the platform, so its views stopped counting.",
  under_review: "The brand will look at these views before deciding.",
}

const RejectReason: Record<NonNullable<CreatorSubmission["reviewReason"]>, string> = {
  off_brief: "It didn't follow the brief.",
  missing_required_element: "It missed something the brief asked for.",
  outside_campaign_dates: "It was posted outside the campaign's dates.",
  duplicate: "It was already submitted.",
  deleted_or_private: "It is deleted or private.",
  fake_views: "Its views didn't look real.",
  creator_removed: "You were removed from the campaign.",
  other: "The brand rejected it.",
}

// Why the post box is closed when the brand closed it to this creator alone.
const Standing = {
  suspended: "The brand paused your posts to this campaign for now.",
  removed: "The brand removed you from this campaign.",
}

const isOpen = (campaign: JoinedCampaign) =>
  campaign.participantStatus === "active" &&
  campaign.status === "active" &&
  (campaign.endsAt === null || new Date(campaign.endsAt) > new Date())

/** One campaign the creator is in: its pay and brief, what it owes them, a post box and their posts to it. */
function CampaignCard({
  client,
  campaign,
  submissions,
}: {
  client: Superclerk
  campaign: JoinedCampaign
  submissions: CreatorSubmission[]
}) {
  const submit = useMutation({
    mutationFn: (url: string) => client.creator.submissions.create({ campaignID: campaign.id, url }),
  })
  const open = isOpen(campaign)
  return (
    <section className="space-y-4 rounded-2xl border border-border p-5">
      <div className="space-y-2 text-[13px] text-muted-foreground">
        <h2 className="text-[20px] font-semibold tracking-tight text-foreground">{campaign.name}</h2>
        <p>
          You earn {dollars(campaign.per1kViewsCents)} per 1,000 views
          {campaign.perPostCents > 0 && ` and ${dollars(campaign.perPostCents)} per approved post`}
          {campaign.minViews > 0 && `, once a post has ${count(campaign.minViews)} views`}
          {campaign.maxPerPostCents !== null && `, up to ${dollars(campaign.maxPerPostCents)} a post`}. Views count for{" "}
          {campaign.trackingDays} days after you submit.
        </p>
        <p>
          Post on <PlatformList ids={campaign.platforms} />
        </p>
        {campaign.brief && (
          <p className="rounded-xl bg-surface-soft px-4 py-3 text-[13.5px] whitespace-pre-wrap text-foreground">
            {campaign.brief}
          </p>
        )}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Metric label="Earning" value={dollars(campaign.accruingCents + campaign.heldCents)} detail="Not yet payable" />
        <Metric label="Payable" value={dollars(campaign.payableCents)} />
        <Metric
          label="Paid"
          value={dollars(campaign.paidCents)}
          detail={campaign.settlingCents > 0 ? `${dollars(campaign.settlingCents)} on its way` : undefined}
        />
      </div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          const form = event.currentTarget
          submit.mutate(fields(event).url, { onSuccess: () => form.reset() })
        }}
      >
        <TextInput
          name="url"
          required
          disabled={!open}
          placeholder="https://www.tiktok.com/@you/video/…"
          className="flex-1"
        />
        <Button type="submit" pending={submit.isPending} disabled={!open}>
          Submit
        </Button>
      </form>
      {!open && (
        <p className="text-xs text-muted-foreground">
          {campaign.participantStatus === "active"
            ? "This campaign isn't taking posts right now."
            : Standing[campaign.participantStatus]}
        </p>
      )}
      <Problem error={submit.error} />
      <List
        items={submissions}
        empty={<Empty title="No posts yet">Post on your account, then paste its link above.</Empty>}
      >
        {(submission) => (
          <li key={submission.id} className={ROW}>
            <div className="min-w-0 flex-1">
              <a
                href={submission.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-sm font-medium hover:underline"
              >
                <Logo id={submission.platform} />
                {Status[submission.status]}
                <ArrowSquareOut className="size-3 shrink-0 text-muted-foreground" />
              </a>
              <p className="text-xs text-muted-foreground">
                {submission.reviewReason
                  ? [RejectReason[submission.reviewReason], submission.reviewNote].filter(Boolean).join(" ")
                  : submission.flag
                    ? Flag[submission.flag]
                    : `Views count until ${day(submission.trackingEndsAt)}`}
              </p>
            </div>
            <span className="text-sm tabular-nums">
              {submission.views === null ? "Views not counted yet" : `${count(submission.views)} views`}
            </span>
            <span className="w-20 text-right text-sm font-semibold tabular-nums">
              {dollars(submission.earnedCents)}
            </span>
          </li>
        )}
      </List>
    </section>
  )
}

// Where Superclerk pays creators through Stripe, by name; the API refuses any other country.
const region = new Intl.DisplayNames(["en"], { type: "region" })
const PayoutCountries = (
  [
    "US",
    "CA",
    "GB",
    "CH",
    "AT",
    "BE",
    "BG",
    "HR",
    "CY",
    "CZ",
    "DK",
    "EE",
    "FI",
    "FR",
    "DE",
    "GR",
    "HU",
    "IE",
    "IT",
    "LV",
    "LT",
    "LU",
    "MT",
    "NL",
    "PL",
    "PT",
    "RO",
    "SK",
    "SI",
    "ES",
    "SE",
    "LI",
    "NO",
  ] satisfies CreatorPayoutAccountCreate["country"][]
).sort((a, b) => region.of(a)!.localeCompare(region.of(b)!))

// What each payout status tells the creator, and the button that moves it on.
const Payout: Record<CreatorPayoutAccount["status"], { note: (brand: string) => string; action: string }> = {
  not_started: {
    note: (brand) => `Set up payouts once and ${brand} can pay you through Stripe, to your bank.`,
    action: "Set up payouts",
  },
  pending: { note: () => "Stripe is checking your details. You can be paid once it's done.", action: "Open Stripe" },
  ready: {
    note: (brand) => `Payouts are ready: ${brand} pays you through Stripe, to your bank.`,
    action: "Change payout details",
  },
  restricted: { note: () => "Stripe needs more from you before you can be paid.", action: "Finish with Stripe" },
}

/**
 * How the creator gets paid: their payout account at Stripe, set up and changed on Stripe's own pages. Superclerk opens
 * it only from a page link it emailed the creator, so this page offers that email instead.
 */
function GetPaid({
  client,
  token,
  brand,
  email,
}: {
  client: Superclerk
  token: string
  brand: string
  email: string | null
}) {
  const account = useQuery({
    queryKey: ["creator", token, "payout-account"],
    queryFn: () => client.creator.payoutAccount.get(),
  })
  const open = useMutation({
    mutationFn: async (country: string | undefined) => {
      if (country)
        await client.creator.payoutAccount.create({ country: country as CreatorPayoutAccountCreate["country"] })
      const link = await client.creator.payoutLinks.create({ returnURL: `${location.origin}/c/${token}` })
      // Off to Stripe, which sends the browser back here.
      location.assign(link.url)
    },
  })
  if (!account.data) return <Loading query={account} />
  const { status } = account.data
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-medium">Getting paid</h2>
      <p className="text-xs text-muted-foreground">{Payout[status].note(brand)}</p>
      <form className="flex flex-wrap gap-2" onSubmit={(event) => open.mutate(fields(event).country)}>
        {status === "not_started" && (
          <select
            name="country"
            required
            defaultValue=""
            aria-label="Your bank's country"
            className={`${FIELD} w-auto`}
          >
            <option value="" disabled>
              Your bank's country
            </option>
            {PayoutCountries.map((code) => (
              <option key={code} value={code}>
                {region.of(code)}
              </option>
            ))}
          </select>
        )}
        <Button type="submit" variant={status === "ready" ? "secondary" : "primary"} pending={open.isPending}>
          <StripeMark />
          {Payout[status].action}
        </Button>
      </form>
      {open.error instanceof APIError && open.error.code === "email_proof_required" ? (
        <EmailProof client={client} brand={brand} email={email} />
      ) : (
        <Problem error={open.error} />
      )}
    </section>
  )
}

function EmailProof({ client, brand, email }: { client: Superclerk; brand: string; email: string | null }) {
  const send = useMutation({ mutationFn: (address: string) => client.creator.recovery.create({ email: address }) })
  if (email === null)
    return (
      <p className="text-xs text-muted-foreground">
        To keep your pay safe, Stripe opens only from a link Superclerk emails you. Ask {brand} to add your email.
      </p>
    )
  return (
    <p className="text-xs text-muted-foreground">
      {send.isSuccess
        ? `Sent to ${email}. Open the link in it to set up payouts on Superclerk's page.`
        : "To keep your pay safe, Stripe opens only from a link Superclerk emails you."}{" "}
      {!send.isSuccess && (
        <button
          type="button"
          className="font-medium text-foreground underline underline-offset-2"
          disabled={send.isPending}
          onClick={() => send.mutate(email)}
        >
          Email me the link
        </button>
      )}
    </p>
  )
}

/**
 * A creator's own page: every campaign of the brand they are in, their accounts, their posts and what they are owed.
 * Their link is their sign-in.
 */
export default function CreatorPage() {
  const { token } = useParams({ from: "/c/$token" })
  const { connect_status, connect_error } = useSearch({ from: "/c/$token" })
  const client = creatorClient(token)
  const page = useQuery({
    queryKey: ["creator", token],
    // Whatever the refusal says, a link that opens no page is the one thing a creator can act on.
    queryFn: () =>
      client.creator.get().catch(() => {
        throw new Error("This link doesn't open a creator page. Ask the brand for yours again.")
      }),
  })
  const submissions = useQuery({
    queryKey: ["creator", token, "submissions"],
    queryFn: () => all(client.creator.submissions.list()),
  })
  const connect = useMutation({
    mutationFn: async (id: Platform) => {
      const link = await client.creator.connectLinks.create({
        platform: id,
        returnURL: `${location.origin}/c/${token}`,
      })
      // Off to the platform, which sends the browser back here.
      location.assign(link.url)
    },
  })
  // A creator pastes an open link or only its code, the link's last part.
  const join = useMutation({
    mutationFn: (invite: string) =>
      client.creator.join({ inviteCode: invite.split("/").filter(Boolean).at(-1) ?? invite }),
  })
  if (!page.data) return <Loading query={page} />
  if (!submissions.data) return <Loading query={submissions} />
  const { brand, campaigns } = page.data
  const connected = new Map(page.data.accounts.map((account) => [account.platform, account.label]))
  // Accounts connect once, for every campaign; a platform no open campaign takes isn't offered.
  const platforms = [...new Set(campaigns.flatMap((campaign) => campaign.platforms))]
  const offered = new Set(campaigns.filter(isOpen).flatMap((campaign) => campaign.platforms))
  return (
    <div className="app-viewport overflow-y-auto">
      <main className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-10">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {brand.logoURL ? <img src={brand.logoURL} alt="" className="size-6 rounded" /> : <Mark className="size-5" />}
          {brand.name}
        </div>
        <h1 className="text-[26px] font-semibold tracking-tight">Hi {page.data.name}</h1>

        <section className="space-y-2">
          <h2 className="text-sm font-medium">Your accounts</h2>
          <p className="text-xs text-muted-foreground">
            Connecting lets {brand.name} read your posts' views, for every campaign you are in. Nothing is ever posted
            or sent from your account.
          </p>
          {connect_status === "success" && (
            <p className="flex items-center gap-1.5 text-xs text-emerald-600">
              <CheckCircle weight="fill" className="size-3.5" /> Connected. It shows here in a moment.
            </p>
          )}
          {connect_status === "error" && (
            <p className="text-xs text-destructive">Connecting didn't finish ({connect_error}). Try again.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {platforms.map((id) =>
              connected.has(id) ? (
                <span key={id} className="flex items-center gap-2 rounded-full bg-surface-soft px-3 py-1.5 text-[13px]">
                  <Logo id={id} />
                  {connected.get(id)}
                </span>
              ) : (
                <Button
                  key={id}
                  variant="secondary"
                  disabled={!offered.has(id) || connect.isPending}
                  onClick={() => connect.mutate(id)}
                >
                  <Logo id={id} alt="" />
                  Connect {platform(id).name}
                </Button>
              ),
            )}
          </div>
          <Problem error={connect.error} />
        </section>

        <GetPaid client={client} token={token} brand={brand.name} email={page.data.email} />

        {campaigns.map((campaign) => (
          <CampaignCard
            key={campaign.id}
            client={client}
            campaign={campaign}
            submissions={submissions.data.filter((submission) => submission.campaignID === campaign.id)}
          />
        ))}

        <section className="space-y-2">
          <h2 className="text-sm font-medium">Join another campaign</h2>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              const form = event.currentTarget
              join.mutate(fields(event).invite, { onSuccess: () => form.reset() })
            }}
          >
            <TextInput name="invite" required placeholder="Its invite link or code" className="flex-1" />
            <Button type="submit" variant="secondary" pending={join.isPending}>
              Join
            </Button>
          </form>
          <Problem error={join.error} />
        </section>
      </main>
    </div>
  )
}
