import { DownloadSimple, HandCoins } from "@phosphor-icons/react"
import type { CampaignParticipant, CampaignPayoutBatch, CreatorCampaign, PayoutSchedule } from "@superclerk/sdk"
import { useMutation, useQuery } from "@tanstack/react-query"
import { useState, type ReactNode } from "react"

import { all, superclerk } from "@/api"
import { FormDialog } from "@/components/form-dialog"
import {
  Button,
  buttonClass,
  Chip,
  Empty,
  Field,
  List,
  Loading,
  Problem,
  ROW,
  StripeMark,
  TextInput,
} from "@/components/ui"
import { centsOf, count, day, dollars } from "@/lib/format"
import type { CampaignData } from "./tabs"

/** Cents as a plain dollar amount, as a field or a payouts tool takes it: 12.50. */
const plain = (cents: number) => (cents / 100).toFixed(2)

// Creators type their own names: a cell a spreadsheet would run as a formula starts with ', as OWASP advises.
const csvCell = (value: string) => {
  const cell = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell
}

/** Who is owed what now, as a file a payouts tool takes. */
function downloadCSV(name: string, creators: CampaignParticipant[]) {
  const rows = [
    ["name", "email", "payable_usd"],
    ...creators.map((creator) => [creator.name, creator.email ?? "", plain(creator.payableCents)]),
  ]
  const link = document.createElement("a")
  link.href = URL.createObjectURL(
    new Blob([rows.map((row) => row.map(csvCell).join(",")).join("\n")], { type: "text/csv" }),
  )
  link.download = `${name} payouts.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

/** Records a payment the brand made itself; Superclerk refuses more than is payable. */
function MarkPaidDialog({ creator, onClose }: { creator: CampaignParticipant; onClose: () => void }) {
  const pay = useMutation({
    mutationFn: async ({ amount, reference }: Record<string, string>) =>
      superclerk.campaignLedgerEntries.create({
        participantID: creator.id,
        kind: "payout",
        amountCents: centsOf(amount),
        reference,
        note: null,
      }),
    onSuccess: onClose,
  })
  return (
    <FormDialog
      title={`Mark ${creator.name} paid`}
      description="Pay them first, by PayPal, Wise or bank, then record it here with your payout's reference."
      action="Record payout"
      mutation={pay}
      onSubmit={pay.mutate}
      onClose={onClose}
    >
      <Field label="Amount ($)" hint={`Payable now: ${dollars(creator.payableCents)}`}>
        <TextInput name="amount" inputMode="decimal" required defaultValue={plain(creator.payableCents)} />
      </Field>
      <Field label="Reference">
        <TextInput name="reference" required maxLength={200} placeholder="PayPal transaction ID" />
      </Field>
    </FormDialog>
  )
}

/** Pays every ready creator through Superclerk: off to Stripe's page, which brings the brand back here. */
function PayDialog({ campaign, onClose }: { campaign: CreatorCampaign; onClose: () => void }) {
  const pay = useMutation({
    mutationFn: async () => {
      const batch = await superclerk.campaignPayoutBatches.create({
        campaignIDs: [campaign.id],
        returnURL: location.href,
      })
      // A batch made here always has a checkout: only a scheduled one, charged to the saved card, has none.
      location.assign(batch.url!)
    },
  })
  return (
    <FormDialog
      title="Pay creators through Superclerk"
      description="One card payment pays every creator owed $20 or more who set up payouts, plus Superclerk's fee: 4% a creator, at least $0.50. Stripe pays them 7 days later. Anyone else stays here for you to pay."
      action="Continue to payment"
      mutation={pay}
      onSubmit={() => pay.mutate()}
      onClose={onClose}
    >
      <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <StripeMark />
        Card payment and payouts by Stripe
      </p>
    </FormDialog>
  )
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title} className="space-y-2.5 pt-3">
    <h2 className="px-1 text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>
    {children}
  </section>
)

const BatchStatus: Record<CampaignPayoutBatch["status"], string> = {
  // Superclerk looks at the checkout every few minutes, so a batch just paid waits here a moment.
  awaiting_payment: "Waiting for your payment: once you pay, it shows here within minutes",
  expired: "Not paid in time: creators' money is payable again",
  paid: "Paid: Stripe pays creators 7 days later",
  completed: "Creators paid",
  partially_failed: "Some creators couldn't be paid: their share was refunded to you",
  reversed: "Payment refunded or disputed: creators' money is payable again",
}

/** Every payment through Superclerk that paid this campaign's creators, newest first. */
function Batches({ campaign }: { campaign: CreatorCampaign }) {
  const batches = useQuery({
    queryKey: ["campaigns", campaign.id, "batches"],
    queryFn: () => all(superclerk.campaignPayoutBatches.list({ campaignID: campaign.id })),
  })
  if (!batches.data) return <Loading query={batches} />
  return (
    <List
      items={batches.data}
      empty={<p className="px-1 text-xs text-muted-foreground">No payments through Superclerk yet.</p>}
    >
      {(batch) => (
        <li key={batch.id} className={ROW}>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{day(batch.createdAt)}</p>
            <p className="truncate text-xs text-muted-foreground">
              {BatchStatus[batch.status]} · {count(batch.items.length)}{" "}
              {batch.items.length === 1 ? "creator" : "creators"}
              {batch.skipped.length > 0 && `, ${count(batch.skipped.length)} left for later`}
            </p>
          </div>
          {batch.status === "awaiting_payment" && batch.url && (
            <a href={batch.url} className={buttonClass("secondary", "sm")}>
              Pay now
            </a>
          )}
          <span className="text-sm font-semibold tabular-nums">{dollars(batch.totalCents)}</span>
        </li>
      )}
    </List>
  )
}

const Intervals: { interval: PayoutSchedule["interval"]; label: string }[] = [
  { interval: "daily", label: "Daily" },
  { interval: "weekly", label: "Weekly, on Mondays" },
  { interval: null, label: "Off" },
]

/** Pays every campaign's ready creators on a schedule, with the card the brand's last payment saved. */
function Schedule() {
  const schedule = useQuery({ queryKey: ["payout-schedule"], queryFn: () => superclerk.payoutSchedule.get() })
  const update = useMutation({
    mutationFn: (interval: PayoutSchedule["interval"]) => superclerk.payoutSchedule.update({ interval }),
  })
  if (!schedule.data) return <Loading query={schedule} />
  const { interval, nextRunAt, card } = schedule.data
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {Intervals.map((item) => (
          <Chip key={item.label} active={interval === item.interval} onClick={() => update.mutate(item.interval)}>
            {item.label}
          </Chip>
        ))}
      </div>
      <p className="px-1 text-xs text-muted-foreground">
        Pays each creator owed $20 or more who set up payouts, in every campaign, with{" "}
        {card ? (
          <>
            your <span className="capitalize">{card.brand}</span> card ending {card.last4}
          </>
        ) : (
          "the card your first payment through Superclerk saves"
        )}
        .{nextRunAt && ` Next on ${day(nextRunAt)}.`}
      </p>
      <Problem error={update.error} />
    </>
  )
}

export function PayoutsTab({ campaign, stats, creators }: CampaignData) {
  const [paying, setPaying] = useState<CampaignParticipant>()
  const [payingAll, setPayingAll] = useState(false)
  const owed = creators.filter((creator) => creator.payableCents > 0)
  // Who is owed now, or has money on its way through Superclerk.
  const shown = creators.filter((creator) => creator.payableCents > 0 || creator.settlingCents > 0)
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 text-sm">
        <p>
          <span className="font-semibold tabular-nums">{dollars(stats.balances.payableCents)}</span>{" "}
          <span className="text-muted-foreground">
            payable now{campaign.holdDays > 0 && `, past each post's ${campaign.holdDays}-day hold`}
          </span>
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" disabled={owed.length === 0} onClick={() => downloadCSV(campaign.name, owed)}>
            <DownloadSimple weight="bold" className="size-3.5" />
            Export CSV
          </Button>
          <Button disabled={owed.length === 0} onClick={() => setPayingAll(true)}>
            <HandCoins weight="bold" className="size-3.5" />
            Pay through Superclerk
          </Button>
        </div>
      </div>
      <List
        items={shown}
        empty={<Empty title="Nobody is owed yet">Approved posts are payable once their hold ends.</Empty>}
      >
        {(creator) => (
          <li key={creator.id} className={ROW}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{creator.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {[
                  `${dollars(creator.paidCents)} paid so far`,
                  creator.settlingCents > 0 && `${dollars(creator.settlingCents)} on its way`,
                  creator.email,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <span className="text-sm font-semibold tabular-nums">{dollars(creator.payableCents)}</span>
            <Button
              size="sm"
              variant="secondary"
              disabled={creator.payableCents === 0}
              onClick={() => setPaying(creator)}
            >
              Mark paid
            </Button>
          </li>
        )}
      </List>
      <Section title="Paid through Superclerk">
        <Batches campaign={campaign} />
      </Section>
      <Section title="Automatic payouts">
        <Schedule />
      </Section>
      {paying && <MarkPaidDialog creator={paying} onClose={() => setPaying(undefined)} />}
      {payingAll && <PayDialog campaign={campaign} onClose={() => setPayingAll(false)} />}
    </div>
  )
}
