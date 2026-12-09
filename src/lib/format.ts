const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const number = new Intl.NumberFormat("en-US")

/** US cents as a person reads them: $12.50. */
export const dollars = (cents: number) => usd.format(cents / 100)

export const count = (value: number) => number.format(value)

export const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" })

/** A dollar amount a person typed, such as $1,200.50, in cents. Left empty, it is none. */
export function centsOf(text: string) {
  const value = text.replace(/^\$/, "").replaceAll(",", "")
  if (!/^\d*(\.\d{1,2})?$/.test(value)) throw new Error("Write amounts in dollars, such as 12.50.")
  return Math.round(Number(value) * 100)
}
