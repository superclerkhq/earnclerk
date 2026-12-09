# Earnclerk

Pay creators for real views. Creators post about you on their own TikTok, Instagram, X, Threads or YouTube accounts; Earnclerk reads each post's views from the platform, flags views that look bought, and keeps what every creator is owed. Free and open source.

Use it at [earnclerk.io](https://earnclerk.io), or deploy your own copy in one click:

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/superclerkhq/earnclerk)

Earnclerk runs on the [Superclerk API](https://docs.superclerk.com/creator-campaigns). There's no database to run and no developer app to register with each platform: you sign in with Superclerk, and your campaigns, creators, posts and payments live in your Superclerk workspace. Superclerk reads views on its own schedule, so campaigns keep running while nobody has the app open.

## How it works

1. **Create a campaign.** Say what a post must do, where, and what it earns: per 1,000 views, per approved post, or both, with a cap per post and a budget.
2. **Invite creators.** Add one by name for a personal link, or share the campaign's open link, here or on Superclerk's own join page. Creators get no account and no password: their link is their page. Suspend a creator to stop their posts for a while, or remove them for good.
3. **Creators connect and post.** They connect their account through a link that asks only to read it, post as they always do, and paste the post's link. Nothing is ever posted or sent from their account.
4. **Superclerk reads the views.** As the post comes in, an hour, six hours and a day later, then daily for the campaign's tracking window. Each reading earns what its views add.
5. **You review.** Each post has a 0–100 score with plain reasons: most views arriving late in one jump, views far above the account's followers, an audience that never likes or comments, views stopping just under the cap. No reason rejects a post; you approve or reject, one at a time or every post in view at once, and the creator sees the reason you pick.
6. **You pay.** Approved money is payable once its hold ends. Pay every ready creator through Superclerk in one card payment, now or daily or weekly with the card it saves; Stripe pays them 7 days later, for a fee of 4% a creator, at least $0.50. Or pay by PayPal, Wise or bank and mark the creator paid with your reference, or export who is owed as a CSV.

## Deploy your own

It takes about two minutes, and Cloudflare's free plan covers it.

1. Click **Deploy to Cloudflare** above and sign in to Cloudflare.
2. Connect GitHub or GitLab. Cloudflare creates a copy of this repo in your account.
3. Cloudflare asks for one secret, `SESSION_SECRET`. Paste any long random string: `openssl rand -base64 32` makes one. Leave `SUPERCLERK_URL` as it is.
4. Deploy, then open the address Cloudflare gives your Worker and click **Sign in with Superclerk**.

Your copy's own address is its OAuth client ID: Superclerk reads `https://<your-copy>/oauth/client.json`, which the Worker serves. There's no developer console or client secret.

## Run it locally

```sh
bun install
echo "SESSION_SECRET=$(openssl rand -base64 32)" > .dev.vars
bun run dev
```

Open <http://localhost:5173> and sign in. A local copy signs in as earnclerk.io, which allows sending you back to localhost.

The brand's screens live in `src/campaigns`, the creator's in `src/creator`, and the whole server is one file, `worker/index.ts`, built on [Hono](https://hono.dev). `bun test` runs its tests and `bun run typecheck` checks the types.

## How sign-in works

**Brands** sign in with Superclerk: OAuth's authorization code flow with PKCE, asking for `creator_campaigns:write`. The key is sealed with `SESSION_SECRET` into a cookie page scripts can't read ([JWE](https://www.rfc-editor.org/rfc/rfc7516)), and the Worker adds it to each call to Superclerk. Signing out revokes it.

**Creators** never sign in. Their personal link `/c/<token>` carries a token that is their Bearer credential for Superclerk's `/v1/creator` routes, which the Worker passes on unchanged and only those. The token is shown once, when the creator is added or joins. A brand's **Open their page** opens a creator's own page on Superclerk instead, signed in by a link that lasts an hour.

```
Brand's browser → worker/index.ts (adds the brand's key) → api.superclerk.com/v1/…
Creator's browser → worker/index.ts (passes their token) → api.superclerk.com/v1/creator
```

## Good to know

- Views come from each platform through Superclerk's approved apps. Instagram creators need a professional (creator or business) account.
- Amounts are US dollars. Paying through Superclerk goes through Stripe, to creators in the US, Canada, the UK, Switzerland and the EEA except Iceland who set up payouts. Anyone else you pay yourself, and Earnclerk records it.
- A post earns once: the same post can't be submitted to two campaigns, and a post published before the campaign started is refused.

## License

MIT
