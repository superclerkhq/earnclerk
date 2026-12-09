import { Superclerk } from "@superclerk/sdk"

const SIGNED_OUT = "Earnclerk was signed out of Superclerk. Sign in again."

/** A brand's calls go through this app's Worker, which adds the brand's key: the browser sends none. */
export const superclerk = new Superclerk({
  apiKey: null,
  baseURL: `${location.origin}/api`,
  fetch: async (request) => {
    const response = await fetch(request)
    // The sign-in is over, as when its key was revoked in Superclerk: back to the sign-in screen.
    if (response.status === 401) location.replace(`/?problem=${encodeURIComponent(SIGNED_OUT)}`)
    return response
  },
})

/**
 * A creator's calls, with the personal token their link carries, which the Worker passes on as it is. Joining by an
 * open link sends none.
 */
export const creatorClient = (token: string | null) => new Superclerk({ apiKey: token, baseURL: location.origin })

/** Every item of a paged list. */
export async function all<T>(items: AsyncIterable<T>) {
  const found: T[] = []
  for await (const item of items) found.push(item)
  return found
}
