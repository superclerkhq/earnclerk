import { ArrowSquareOut, Checks } from "@phosphor-icons/react"
import type { CampaignSubmission, CampaignSubmissionReject } from "@superclerk/sdk"
import { useMutation } from "@tanstack/react-query"
import { useState } from "react"

import { superclerk } from "@/api"
import { FormDialog } from "@/components/form-dialog"
import { Button, Chip, Empty, Field, FIELD, List, Logo, Problem, ROW, TextInput } from "@/components/ui"
import { count, dollars } from "@/lib/format"
import type { CampaignData } from "./tabs"

const Reason: Record<CampaignSubmission["reasons"][number], string> = {
  late_jump: "Most views came late, in one jump",
  view_follower_gap: "Views far above the account's followers",
  low_engagement: "Almost no likes, comments or shares",
  cap_seeking: "Views stopped just under the cap",
}

type RejectReason = NonNullable<CampaignSubmission["reviewReason"]>

const RejectReason: Record<RejectReason, string> = {
  off_brief: "Didn't follow the brief",
  missing_required_element: "Missed something the brief asks for",
  outside_campaign_dates: "Posted outside the campaign's dates",
  duplicate: "Already submitted",
  deleted_or_private: "Deleted or private",
  fake_views: "Views don't look real",
  creator_removed: "Creator removed",
  other: "Other",
}

const Status: Record<CampaignSubmission["status"], string> = {
  tracking: "Tracking",
  in_review: "To review",
  approved: "Approved",
  rejected: "Rejected",
}

// Below 40 the creator sees the post as under review.
const scoreTone = (score: number) =>
  score >= 70 ? "text-emerald-600" : score >= 40 ? "text-amber-600" : "text-destructive"

const undecided = (post: CampaignSubmission) => post.status === "tracking" || post.status === "in_review"

/** A tiny line of the post's views over its readings: a real audience climbs early, then flattens. */
function Curve({ readings }: { readings: CampaignSubmission["readings"] }) {
  const top = Math.max(...readings.map((reading) => reading.views), 1)
  const points = readings.map(
    (reading, index) => `${(index / (readings.length - 1)) * 80},${24 - (reading.views / top) * 22}`,
  )
  return (
    <svg viewBox="0 0 80 26" className="h-6 w-20 shrink-0 text-brand" aria-hidden>
      <polyline points={points.join(" ")} fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function RejectDialog({ post, onClose }: { post: CampaignSubmission; onClose: () => void }) {
  const reject = useMutation({
    mutationFn: ({ reasonCode, note }: Record<string, string>) =>
      superclerk.campaignSubmissions.reject(post.id, {
        reasonCode: reasonCode as CampaignSubmissionReject["reasonCode"],
        note: note || null,
      }),
    onSuccess: onClose,
  })
  return (
    <FormDialog
      title="Reject this post?"
      description="It earns nothing, and stops being read. The creator sees your reason and note."
      action="Reject"
      variant="danger"
      mutation={reject}
      onSubmit={reject.mutate}
      onClose={onClose}
    >
      <Field label="Reason">
        <select name="reasonCode" required defaultValue="" className={FIELD}>
          <option value="" disabled>
            Choose a reason
          </option>
          {/* Superclerk itself rejects a removed creator's posts as creator_removed: it isn't one to choose. */}
          {Object.entries(RejectReason)
            .filter(([code]) => code !== "creator_removed")
            .map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
        </select>
      </Field>
      <Field label="Note for the creator" optional>
        <TextInput name="note" maxLength={2000} placeholder="The café isn't tagged" />
      </Field>
    </FormDialog>
  )
}

/** The review queue: each post's views, how real they look, what it earned, and the decision. */
export function PostsTab({ posts, creators }: CampaignData) {
  const [onlyReview, setOnlyReview] = useState(false)
  const [rejecting, setRejecting] = useState<CampaignSubmission>()
  const approve = useMutation({
    mutationFn: (post: CampaignSubmission) => superclerk.campaignSubmissions.approve(post.id, { note: null }),
  })
  // Approves up to 100 posts a call. Each answers on its own, so one already decided fails alone: those come back.
  const approveAll = useMutation({
    mutationFn: async (chosen: CampaignSubmission[]) => {
      const failed: { post: CampaignSubmission; message: string }[] = []
      for (let start = 0; start < chosen.length; start += 100) {
        const batch = chosen.slice(start, start + 100)
        const { items } = await superclerk.campaignSubmissions.review({
          decision: "approve",
          submissionIDs: batch.map((post) => post.id),
          note: null,
        })
        // One outcome per post, in the order sent.
        items.forEach((item, index) => item.error && failed.push({ post: batch[index], message: item.error.message }))
      }
      return failed
    },
  })
  const names = new Map(creators.map((creator) => [creator.id, creator.name]))
  // A creator who joined since the list was read shows by name at its next reading.
  const name = (post: CampaignSubmission) => names.get(post.participantID) ?? "Creator"
  const shown = onlyReview ? posts.filter((post) => post.status === "in_review") : posts
  const deciding = shown.filter(undecided)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Chip active={!onlyReview} onClick={() => setOnlyReview(false)}>
          All
        </Chip>
        <Chip active={onlyReview} onClick={() => setOnlyReview(true)}>
          To review
        </Chip>
        {deciding.length > 0 && (
          <Button
            variant="success"
            className="ml-auto"
            pending={approveAll.isPending}
            onClick={() => approveAll.mutate(deciding)}
          >
            <Checks weight="bold" className="size-3.5" />
            Approve {deciding.length} shown
          </Button>
        )}
      </div>
      <Problem error={approve.error ?? approveAll.error} />
      {approveAll.data && approveAll.data.length > 0 && (
        <ul role="alert" className="space-y-0.5 text-xs text-destructive">
          {approveAll.data.map(({ post, message }) => (
            <li key={post.id}>
              {name(post)}'s post{post.views !== null && ` with ${count(post.views)} views`} wasn't approved: {message}
            </li>
          ))}
        </ul>
      )}
      <List
        items={shown}
        empty={
          <Empty title={onlyReview ? "Nothing to review" : "No posts yet"}>
            Creators submit posts from their page. Each one is read from the platform as it comes in.
          </Empty>
        }
      >
        {(post) => (
          <li key={post.id} className={ROW}>
            <div className="min-w-0 flex-1">
              <a
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-sm font-medium hover:underline"
              >
                <Logo id={post.platform} />
                <span className="truncate">{name(post)}</span>
                <ArrowSquareOut className="size-3 shrink-0 text-muted-foreground" />
              </a>
              <p className="text-xs text-muted-foreground">
                {[
                  Status[post.status],
                  post.reviewReason && RejectReason[post.reviewReason],
                  post.reviewNote,
                  post.deletedAt && "Deleted on the platform",
                  ...post.reasons.map((reason) => Reason[reason]),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            {post.readings.length > 1 && <Curve readings={post.readings} />}
            <span className="w-20 text-right text-sm tabular-nums">
              {post.views === null ? "Not counted" : count(post.views)}
            </span>
            <span
              title={post.reasons.map((reason) => Reason[reason]).join("\n") || "Looks like a real audience"}
              className={`text-sm font-semibold tabular-nums ${scoreTone(post.score)}`}
            >
              {post.score}
            </span>
            <span className="w-20 text-right text-sm tabular-nums">{dollars(post.earnedCents)}</span>
            {undecided(post) && (
              <div className="flex gap-1.5">
                <Button variant="success" size="sm" disabled={approve.isPending} onClick={() => approve.mutate(post)}>
                  Approve
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setRejecting(post)}>
                  Reject
                </Button>
              </div>
            )}
          </li>
        )}
      </List>
      {rejecting && <RejectDialog post={rejecting} onClose={() => setRejecting(undefined)} />}
    </div>
  )
}
