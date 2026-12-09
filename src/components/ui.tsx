import { CircleNotch } from "@phosphor-icons/react"
import type { CreatorCampaign } from "@superclerk/sdk"
import type { UseQueryResult } from "@tanstack/react-query"
import { clsx } from "clsx"
import type { ButtonHTMLAttributes, FormEvent, InputHTMLAttributes, ReactNode } from "react"

import { platform, Platforms, type Platform } from "@/lib/platforms"

// Raised buttons press with their own shadows; flat ones sink into a small well.
const Variants = {
  primary:
    "bg-gradient-to-b from-brand to-brand-deep text-brand-foreground shadow-(--shadow-btn-primary) hover:brightness-[1.08] press:brightness-[0.97] press:shadow-(--shadow-btn-primary-active)",
  secondary:
    "bg-gradient-to-b from-background to-muted text-foreground shadow-(--shadow-btn-secondary) hover:brightness-[0.98] press:shadow-(--shadow-btn-secondary-active)",
  ghost: "text-muted-foreground hover:bg-foreground/5 hover:text-foreground press:shadow-(--shadow-press)",
  danger: "bg-destructive/10 text-destructive hover:bg-destructive/15 press:shadow-(--shadow-press)",
  success:
    "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 press:shadow-(--shadow-press) dark:text-emerald-400",
}
const Sizes = { sm: "h-7 gap-1.5 px-2.5 text-xs", md: "h-8 gap-1.5 px-3 text-xs", lg: "h-9 gap-2 px-4 text-sm" }

/** A button's look, for a link that has to read as one. */
export const buttonClass = (variant: keyof typeof Variants = "primary", size: keyof typeof Sizes = "md") =>
  clsx(
    "inline-flex cursor-pointer items-center rounded-md font-medium transition-[color,background-color,box-shadow,filter] duration-240 ease-out press:duration-0",
    "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
    Variants[variant],
    Sizes[size],
  )

/** A button; while its action is pending it spins and takes no more presses. */
export function Button({
  variant,
  size,
  pending = false,
  disabled,
  className,
  children,
  ...props
}: {
  variant?: keyof typeof Variants
  size?: keyof typeof Sizes
  pending?: boolean
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={clsx(buttonClass(variant, size), className)} disabled={disabled || pending} {...props}>
      {pending && <CircleNotch weight="bold" className="size-3.5 animate-spin" />}
      {children}
    </button>
  )
}

/** The pill a filter or a tab is drawn as: solid while it is the one chosen. */
export const chipClass = (active: boolean) =>
  clsx(
    "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[12.5px] transition-colors",
    active ? "bg-foreground text-background" : "bg-foreground/5 hover:bg-foreground/10",
  )

export const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) => (
  <button type="button" aria-pressed={active} onClick={onClick} className={chipClass(active)}>
    {children}
  </button>
)

/** Earnclerk's mark, an eye on a leaf, in the text colour: the path public/favicon.svg draws. */
export const Mark = ({ className }: { className: string }) => (
  <svg viewBox="0 0 32 32" fill="currentColor" fillRule="evenodd" aria-hidden className={className}>
    <path d="M16 2.5H26.5a3 3 0 0 1 3 3V16A13.5 13.5 0 0 1 16 29.5H5.5a3 3 0 0 1-3-3V16A13.5 13.5 0 0 1 16 2.5Z M16 9.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13Z M17.6 11.8a2.6 2.6 0 1 0 0 5.2a2.6 2.6 0 1 0 0-5.2Z" />
  </svg>
)

export const Wordmark = () => (
  <span className="flex items-center gap-2 font-display text-[18px] leading-none font-semibold tracking-[-0.015em]">
    <Mark className="size-5 text-brand" />
    Earnclerk
  </span>
)

/**
 * A platform's logo, which names the platform unless `alt=""` says the text beside it does. It sits on a white tile,
 * which keeps the black logos visible on the dark theme.
 */
export const Logo = ({ id, alt = platform(id).name }: { id: Platform; alt?: string }) => (
  <img src={platform(id).logo} alt={alt} className="size-4 shrink-0 rounded bg-white p-px" />
)

/** Stripe's mark, on a step that goes to Stripe's own page: payouts are set up and paid there. */
export const StripeMark = () => <img src="/logos/stripe.svg" alt="" className="size-4 shrink-0 rounded bg-white p-px" />

/** Platforms by logo and name, in a row: by default, every one Earnclerk reads. */
export const PlatformList = ({ ids = Platforms.map((item) => item.id) }: { ids?: readonly Platform[] }) => (
  <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
    {ids.map((id) => (
      <span key={id} className="inline-flex items-center gap-1.5">
        <Logo id={id} alt="" />
        {platform(id).name}
      </span>
    ))}
  </span>
)

const Tone: Record<CreatorCampaign["status"], string> = {
  draft: "bg-muted-foreground/40",
  active: "bg-emerald-500",
  paused: "bg-amber-500",
  closed: "bg-muted-foreground/20",
}

// Decorative: the list and the campaign's page write the status out beside it.
export const StatusDot = ({ status }: { status: CreatorCampaign["status"] }) => (
  <span aria-hidden className={`size-2 shrink-0 rounded-full ${Tone[status]}`} />
)

/** A query with nothing to show yet: a spinner while it loads, or why it failed and a way to try again. */
export const Loading = ({ query }: { query: UseQueryResult }) => (
  <div className="flex flex-col items-center gap-2 py-16 text-xs text-muted-foreground">
    {query.isError ? (
      <>
        <p className="text-destructive">{query.error.message}</p>
        <button onClick={() => query.refetch()} className="cursor-pointer hover:text-foreground">
          Try again
        </button>
      </>
    ) : (
      <CircleNotch weight="bold" className="size-4 animate-spin" />
    )}
  </div>
)

/** Why the last try failed, by the form or the buttons that made it. */
export const Problem = ({ error }: { error: Error | null }) =>
  error && (
    <p role="alert" className="text-xs text-destructive">
      {error.message}
    </p>
  )

export const Empty = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
    <p className="text-sm font-medium">{title}</p>
    <p className="max-w-sm text-xs text-muted-foreground">{children}</p>
  </div>
)

/** The soft tile each item of a list sits on. */
export const ROW = "flex flex-wrap items-center gap-3 rounded-xl bg-surface-soft px-4 py-3"

/** Items as a list of rows, or what to do while there are none. */
export const List = <T,>({
  items,
  empty,
  children,
}: {
  items: T[]
  empty: ReactNode
  children: (item: T) => ReactNode
}) => (items.length === 0 ? empty : <ul className="grid gap-1.5">{items.map(children)}</ul>)

/** The look of every text field, a textarea's too. */
export const FIELD = clsx(
  "w-full rounded-md border border-border/80 bg-background px-3 py-2 text-sm placeholder:text-muted-foreground",
  "outline-1 -outline-offset-1 outline-transparent transition-[border-color] hover:border-foreground/20 focus-visible:border-ring focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-60",
  // Chrome paints autofilled fields its own colours.
  "autofill:shadow-[inset_0_0_0_1000px_var(--background)] autofill:[-webkit-text-fill-color:var(--foreground)]",
)

export const TextInput = ({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) => (
  <input className={clsx(FIELD, className)} {...props} />
)

export function Field({
  label,
  hint,
  optional = false,
  children,
}: {
  label: string
  hint?: string
  optional?: boolean
  children: ReactNode
}) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center gap-1.5 text-xs font-medium">
        {label}
        {optional && (
          <span className="rounded-full border border-border/70 px-1.5 py-0.5 text-[10px] leading-none text-muted-foreground">
            Optional
          </span>
        )}
      </span>
      {children}
      {hint && <span className="block text-xs leading-5 text-muted-foreground">{hint}</span>}
    </label>
  )
}

/** A submitted form's fields by name, trimmed. The browser stays on the page. */
export function fields(event: FormEvent<HTMLFormElement>) {
  event.preventDefault()
  return Object.fromEntries([...new FormData(event.currentTarget)].map(([name, value]) => [name, String(value).trim()]))
}

export const Metric = ({ label, value, detail }: { label: string; value: string; detail?: string }) => (
  <div className="rounded-2xl bg-surface-soft px-4 py-3.5">
    <p className="truncate text-xs text-muted-foreground">{label}</p>
    <p className="mt-2 truncate text-xl font-semibold tabular-nums">{value}</p>
    {detail && <p className="mt-0.5 truncate text-xs text-muted-foreground">{detail}</p>}
  </div>
)

/** A page of the brand's app: its title row, then its content scrolling under it. */
export function Page({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  description: ReactNode
  actions: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <header className="shrink-0 px-5 pt-8 pb-6 sm:px-8 sm:pt-12 sm:pb-7">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div className="min-w-0">
            {eyebrow}
            <h1 className="flex items-center gap-2.5 text-[28px] leading-snug font-semibold tracking-tight">{title}</h1>
            <div className="mt-1.5 text-[13px] text-muted-foreground">{description}</div>
          </div>
          <div className="shrink-0 self-start pb-1">{actions}</div>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-16 [scrollbar-gutter:stable] sm:px-8">
        <div className="mx-auto max-w-6xl space-y-6">{children}</div>
      </div>
    </>
  )
}
