import { useMutation } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"

import { superclerk } from "@/api"
import { FormDialog } from "@/components/form-dialog"
import { Chip, Field, FIELD, Logo, TextInput } from "@/components/ui"
import { centsOf } from "@/lib/format"
import { Platforms, type Platform } from "@/lib/platforms"

/** Today where the brand is, as a date input writes it: 2026-11-30. */
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10)

/** A new campaign, as a draft: what a post must be, where, and what it earns. */
export function NewCampaignDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const [platforms, setPlatforms] = useState<Platform[]>(["tiktok"])
  const create = useMutation({
    mutationFn: async (values: Record<string, string>) => {
      if (platforms.length === 0) throw new Error("Choose at least one platform.")
      return superclerk.creatorCampaigns.create({
        name: values.name,
        platforms,
        brief: values.brief,
        per1kViewsCents: centsOf(values.perThousand),
        perPostCents: centsOf(values.perPost),
        minViews: Number(values.minViews),
        maxPerPostCents: values.cap ? centsOf(values.cap) : null,
        budgetCents: centsOf(values.budget),
        trackingDays: Number(values.trackingDays),
        holdDays: Number(values.holdDays),
        startsAt: new Date(`${values.startsAt}T00:00:00`).toISOString(),
        endsAt: null,
      })
    },
    onSuccess: (campaign) => {
      onClose()
      void navigate({ to: "/", search: { campaign: campaign.id } })
    },
  })
  const toggle = (id: Platform) =>
    setPlatforms((chosen) => (chosen.includes(id) ? chosen.filter((item) => item !== id) : [...chosen, id]))
  return (
    <FormDialog
      title="New campaign"
      description="It starts as a draft. Pay and platforms can't change once you activate it."
      action="Create draft"
      mutation={create}
      onSubmit={create.mutate}
      onClose={onClose}
    >
      <Field label="Name">
        <TextInput name="name" required maxLength={200} placeholder="Café clips" />
      </Field>
      {/* Not a <label>: a click anywhere on one would press its first toggle. */}
      <fieldset>
        <legend className="mb-1.5 text-xs font-medium">Platforms</legend>
        <div className="flex flex-wrap gap-2">
          {Platforms.map((item) => (
            <Chip key={item.id} active={platforms.includes(item.id)} onClick={() => toggle(item.id)}>
              <Logo id={item.id} alt="" />
              {item.name}
            </Chip>
          ))}
        </div>
      </fieldset>
      <Field label="What a post must do" hint="Creators see this as you write it.">
        <textarea
          name="brief"
          maxLength={10_000}
          rows={4}
          className={FIELD}
          placeholder="A 15-second video at our café, tagging @ourcafe."
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Per 1,000 views ($)">
          <TextInput name="perThousand" inputMode="decimal" defaultValue="2" />
        </Field>
        <Field label="Per approved post ($)">
          <TextInput name="perPost" inputMode="decimal" defaultValue="0" />
        </Field>
        <Field label="Views before it earns">
          <TextInput name="minViews" inputMode="numeric" defaultValue="1000" />
        </Field>
        <Field label="Most one post earns ($)" optional>
          <TextInput name="cap" inputMode="decimal" placeholder="No cap" />
        </Field>
        <Field label="Budget ($)">
          <TextInput name="budget" inputMode="decimal" required placeholder="500" />
        </Field>
        <Field label="Starts" hint="Posts published before this are refused.">
          <TextInput name="startsAt" type="date" required defaultValue={today()} />
        </Field>
        <Field label="Read each post for (days)">
          <TextInput name="trackingDays" inputMode="numeric" defaultValue="30" />
        </Field>
        <Field label="Hold before payable (days)">
          <TextInput name="holdDays" inputMode="numeric" defaultValue="10" />
        </Field>
      </div>
    </FormDialog>
  )
}
