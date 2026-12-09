import { ArrowSquareOut, ArrowsClockwise, Check, Copy, Plus, X } from "@phosphor-icons/react"
import type { CampaignParticipant, CreatorCampaign } from "@superclerk/sdk"
import { useMutation } from "@tanstack/react-query"
import { useState } from "react"

import { superclerk } from "@/api"
import { FormDialog } from "@/components/form-dialog"
import { Button, Empty, Field, List, Logo, Problem, ROW, TextInput } from "@/components/ui"
import { dollars } from "@/lib/format"
import type { CampaignData } from "./tabs"

const creatorLink = (token: string) => `${location.origin}/c/${token}`

const Standing = { suspended: "Suspended", removed: "Removed" }

// Someone who joined by an open link typed an email they haven't confirmed yet.
const email = (creator: CampaignParticipant) =>
  creator.email ?? (creator.unverifiedEmail === null ? "No email" : `${creator.unverifiedEmail}, not confirmed`)

// What the copy button shows, and what it announces once it has news.
const Copying = {
  idle: { Icon: Copy, tone: "", news: "" },
  copied: { Icon: Check, tone: "text-emerald-600", news: "Copied" },
  failed: { Icon: X, tone: "text-destructive", news: "Copy failed" },
}

/** A link and a button that copies it. A refused clipboard says so, so it never passes for a copy. */
function LinkRow({ label, link }: { label: string; link: string }) {
  const [state, setState] = useState<keyof typeof Copying>("idle")
  const { Icon, tone, news } = Copying[state]
  const text = news || `Copy ${label.toLowerCase()}`
  async function copy() {
    try {
      // A page served over plain HTTP to another computer's address has no clipboard at all.
      await navigator.clipboard.writeText(link)
      setState("copied")
      setTimeout(() => setState("idle"), 1500)
    } catch {
      setState("failed")
    }
  }
  return (
    <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <code className="min-w-0 flex-1 truncate">{link}</code>
      <button
        type="button"
        title={text}
        aria-label={text}
        onClick={copy}
        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
      >
        <Icon weight="bold" className={`size-3.5 ${tone}`} />
      </button>
      <span aria-live="polite" className="sr-only">
        {news}
      </span>
    </div>
  )
}

/** Adds a creator, then shows their personal link once: only this answer carries their token. */
function AddCreatorDialog({ campaign, onClose }: { campaign: CreatorCampaign; onClose: () => void }) {
  const add = useMutation({
    mutationFn: ({ name, email }: Record<string, string>) =>
      superclerk.campaignParticipants.create({ campaignID: campaign.id, name, email: email || null }),
  })
  const added = add.data
  if (added?.token)
    return (
      <FormDialog
        title={`${added.name}'s link`}
        description="Send it to them: it is how they connect, submit posts and see what they earn. It shows only now."
        action="Done"
        mutation={add}
        onSubmit={onClose}
        onClose={onClose}
      >
        <LinkRow label="Personal link" link={creatorLink(added.token)} />
      </FormDialog>
    )
  if (added)
    return (
      <FormDialog
        title={`${added.name} is in`}
        description="They already work with you: their own link now shows this campaign too."
        action="Done"
        mutation={add}
        onSubmit={onClose}
        onClose={onClose}
      />
    )
  return (
    <FormDialog
      title="Add a creator"
      description="New creators get a personal link, with no account or password. One you already work with keeps theirs."
      action="Add creator"
      mutation={add}
      onSubmit={add.mutate}
      onClose={onClose}
    >
      <Field label="Name">
        <TextInput name="name" required maxLength={200} placeholder="Maya" />
      </Field>
      <Field label="Email" optional>
        <TextInput name="email" type="email" maxLength={320} placeholder="maya@example.com" />
      </Field>
    </FormDialog>
  )
}

/** Gives a creator who lost their link a new one; their old link stops working at once. */
function NewLinkDialog({ creator, onClose }: { creator: CampaignParticipant; onClose: () => void }) {
  const rotate = useMutation({ mutationFn: () => superclerk.creators.token.rotate(creator.creatorID) })
  if (rotate.data)
    return (
      <FormDialog
        title={`${creator.name}'s new link`}
        description="Send it to them. Their old link no longer opens their page, and this one shows only now."
        action="Done"
        mutation={rotate}
        onSubmit={onClose}
        onClose={onClose}
      >
        <LinkRow label="Personal link" link={creatorLink(rotate.data.token)} />
      </FormDialog>
    )
  return (
    <FormDialog
      title={`Give ${creator.name} a new link?`}
      description="For a link they lost, or one someone else has. Their old link stops working at once, in every campaign they are in."
      action="Make a new link"
      variant="danger"
      mutation={rotate}
      onSubmit={() => rotate.mutate()}
      onClose={onClose}
    />
  )
}

/** Replaces the campaign's open link, for one shared further than meant. Creators who joined stay in. */
function NewOpenLinkDialog({ campaign, onClose }: { campaign: CreatorCampaign; onClose: () => void }) {
  const rotate = useMutation({
    mutationFn: () => superclerk.creatorCampaigns.invite.rotate(campaign.id),
    onSuccess: onClose,
  })
  return (
    <FormDialog
      title="Make a new open link?"
      description="Both links stop working at once, here and on Superclerk. Creators who already joined stay in."
      action="Make a new open link"
      variant="danger"
      mutation={rotate}
      onSubmit={() => rotate.mutate()}
      onClose={onClose}
    />
  )
}

/** Takes a creator out of this campaign for good. */
function RemoveDialog({ creator, onClose }: { creator: CampaignParticipant; onClose: () => void }) {
  const remove = useMutation({
    mutationFn: () => superclerk.campaignParticipants.remove(creator.id),
    onSuccess: onClose,
  })
  return (
    <FormDialog
      title={`Remove ${creator.name}?`}
      description="They can't submit to this campaign again. Their posts you haven't decided are rejected, and what those earned goes back to the budget. What you already owe them stays owed."
      action="Remove"
      variant="danger"
      mutation={remove}
      onSubmit={() => remove.mutate()}
      onClose={onClose}
    />
  )
}

export function CreatorsTab({ campaign, creators }: CampaignData) {
  const [adding, setAdding] = useState(false)
  const [rotating, setRotating] = useState(false)
  const [relinking, setRelinking] = useState<CampaignParticipant>()
  const [removing, setRemoving] = useState<CampaignParticipant>()
  const move = useMutation({
    mutationFn: ({ id, to }: { id: string; to: "suspend" | "reinstate" }) => superclerk.campaignParticipants[to](id),
  })
  // Their page on Superclerk, signed in by a link that lasts an hour.
  const openPage = useMutation({
    mutationFn: async (creator: CampaignParticipant) => {
      // Opened while the click still counts: browsers block a tab a page opens once a call has answered.
      const tab = window.open("", "_blank")
      if (!tab) throw new Error("The browser blocked the new tab. Allow pop-ups for this site and try again.")
      tab.opener = null
      try {
        tab.location.href = (await superclerk.creators.loginLinks.create(creator.creatorID)).url
      } catch (error) {
        tab.close()
        throw error
      }
    },
  })
  const open = campaign.status !== "closed"
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1 space-y-1.5">
          <LinkRow label="Open link" link={`${location.origin}/join/${campaign.inviteCode}`} />
          <LinkRow label="Superclerk's join page" link={campaign.inviteURL} />
        </div>
        {open && (
          <Button onClick={() => setAdding(true)}>
            <Plus weight="bold" className="size-3.5" />
            Add creator
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Anyone with either link may join while the campaign is active: the first gives them a page here, the second
          one on Superclerk.
        </p>
        {open && (
          <Button variant="ghost" size="sm" onClick={() => setRotating(true)}>
            <ArrowsClockwise className="size-3.5" />
            New open link
          </Button>
        )}
      </div>
      <Problem error={move.error ?? openPage.error} />
      <List items={creators} empty={<Empty title="No creators yet">Add one, or share the open link.</Empty>}>
        {(creator) => (
          <li key={creator.id} className={ROW}>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-sm font-medium">
                <span className="truncate">{creator.name}</span>
                {creator.status !== "active" && (
                  <span className="shrink-0 rounded-full border border-border/70 px-1.5 py-0.5 text-[10px] leading-none font-normal text-muted-foreground">
                    {Standing[creator.status]}
                  </span>
                )}
              </p>
              <p className="truncate text-xs text-muted-foreground">{email(creator)}</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              {creator.accounts.length === 0 ? (
                <span className="text-muted-foreground">Not connected</span>
              ) : (
                creator.accounts.map((account) => (
                  <span key={`${account.platform}:${account.label}`} className="flex items-center gap-1">
                    <Logo id={account.platform} />
                    {account.label}
                  </span>
                ))
              )}
            </div>
            <span className="w-28 text-right text-xs text-muted-foreground">
              {dollars(creator.accruingCents + creator.heldCents)} pending
            </span>
            <span className="w-24 text-right text-sm tabular-nums">{dollars(creator.payableCents)}</span>
            {/* As wide as the most it holds, so every row's amounts line up. */}
            <div className="flex flex-wrap justify-end gap-1 sm:w-[25rem]">
              <Button variant="ghost" size="sm" disabled={openPage.isPending} onClick={() => openPage.mutate(creator)}>
                <ArrowSquareOut className="size-3.5" />
                Open their page
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setRelinking(creator)} title="Give them a new link">
                <ArrowsClockwise className="size-3.5" />
                New link
              </Button>
              {creator.status === "active" && open && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={move.isPending}
                  onClick={() => move.mutate({ id: creator.id, to: "suspend" })}
                >
                  Suspend
                </Button>
              )}
              {creator.status === "suspended" && open && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={move.isPending}
                  onClick={() => move.mutate({ id: creator.id, to: "reinstate" })}
                >
                  Reinstate
                </Button>
              )}
              {creator.status !== "removed" && (
                <Button variant="ghost" size="sm" onClick={() => setRemoving(creator)}>
                  Remove
                </Button>
              )}
            </div>
          </li>
        )}
      </List>
      {adding && <AddCreatorDialog campaign={campaign} onClose={() => setAdding(false)} />}
      {rotating && <NewOpenLinkDialog campaign={campaign} onClose={() => setRotating(false)} />}
      {relinking && <NewLinkDialog creator={relinking} onClose={() => setRelinking(undefined)} />}
      {removing && <RemoveDialog creator={removing} onClose={() => setRemoving(undefined)} />}
    </div>
  )
}
