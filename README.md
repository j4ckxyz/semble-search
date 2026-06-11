# Semble Search

A social search engine built on [Semble](https://semble.so), the AT Protocol knowledge
network. Instead of ranking the whole web by clicks, it searches the links that real
people have saved — and shows you **who from your follows saved each result**. Search
the web you trust.

> **No database. No tracking. No shared secrets.** Every visitor signs in with their own
> Semble API key, held only in their own browser cookie. You can deploy one instance and
> let anyone use it with their own account.

## Features

- **Semantic search** across the Semble network via `@semble.so/api`
- **Social proof** — the people you follow who saved a result appear *above* its title
- **Filter tabs** — All · Images · Articles · Videos · Research · Books · Social · Software · Collections
- **Sort** by relevance, most-saved, or newest
- **Save** any result to your library or into a collection (create new ones inline)
- **Profiles, collections & link pages** — browse who saved what, and any saver's library
- **Light / dark themes** that follow your device, with a manual toggle
- **Customisable** body font and text size, persisted in `localStorage`

## Prerequisites

- A free [Semble account](https://semble.so)
- An API key from [semble.so/settings/api-keys](https://semble.so/settings/api-keys)

## Run locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>, paste your API key, and search. The key is validated
against the Semble API and then stored in an HttpOnly cookie — it never touches the
client-side bundle.

```bash
npm run build   # production build + type-check
npm test        # unit tests for the search pipeline (vitest)
npm run lint    # eslint
```

## Deploy

There is **nothing to configure** — no environment variables, no database, no API keys
in the deployment itself. Each user authenticates with their own Semble key at runtime.
Push the repo to a host and you have a working, multi-user search engine.

### Vercel (simplest)

It's a standard Next.js App Router app, so Vercel works zero-config:

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new) and click **Deploy**.

That's it. (Or run `npx vercel` from the project root.)

### Cloudflare Pages

Every route runs on the **Edge runtime**, and the repo ships a `wrangler.toml` that sets
the required `nodejs_compat` flag and compatibility date — so there's **nothing to
configure in the dashboard**.

1. Push this repo to GitHub.
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**, and
   select the repo.
3. Set the build configuration:

   | Setting | Value |
   | --- | --- |
   | Framework preset | Next.js |
   | Build command | `npx @cloudflare/next-on-pages@1` |
   | Build output directory | `.vercel/output/static` |

4. Deploy. (Compatibility settings come from the committed `wrangler.toml` — no manual
   flag step needed. If you cloned an older copy, the equivalent dashboard setting is
   **Settings → Runtime → Compatibility flags → `nodejs_compat`** on both Production and
   Preview.)

> The auth guard intentionally lives in `middleware.ts` (Edge), not Next 16's `proxy.ts`
> (which is locked to the Node.js runtime and can't run on Cloudflare's edge). See the
> note at the top of `middleware.ts`.

To build and preview the Cloudflare output locally:

```bash
npx @cloudflare/next-on-pages@1
npx wrangler pages dev .vercel/output/static
```

### Anywhere else

Any host that runs Next.js 16 works (`npm run build` → `npm start`), or containerise it
the standard Next.js way. The only runtime requirement is outbound HTTPS to
`api.semble.so`.

## How it works

- **Auth** — your API key is validated via `client.feeds.followingFeed()` on login, then
  stored as an HttpOnly, `SameSite=Lax`, Secure-in-production cookie (`semble_key`, 30-day
  expiry). No handle, DID, or key is ever persisted server-side or exposed to client JS.
  A lightweight guard (`proxy.ts`) redirects unauthenticated requests away from app pages.
- **Search** — `lib/search.ts` runs semantic (vector) search, then enriches each result
  with who saved it and surfaces follows first. The results page paints the header
  instantly and streams the result list and each result's social proof in their own
  `<Suspense>` boundaries, so first paint waits on a single search call.
- **No storage** — every byte of data comes from the Semble API at request time. The app
  keeps nothing of its own.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Edge runtime) · TypeScript · Tailwind CSS v4
- [`@semble.so/api`](https://www.npmjs.com/package/@semble.so/api) — typed ts-rest client
- Vollkorn (display) + Fira Sans (body), with user-switchable body fonts
- No database, no analytics, no third-party state

## Contributing

`AGENTS.md` documents the architecture, the Semble API surface, and the design
conventions. PRs welcome.
