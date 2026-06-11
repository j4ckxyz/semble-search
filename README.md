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

### Cloudflare Workers

This app deploys to Cloudflare **Workers** via the [OpenNext](https://opennext.js.org/cloudflare)
adapter — the actively-maintained successor to `next-on-pages`. All the config
(`wrangler.jsonc`, `open-next.config.ts`, the `nodejs_compat` flag) is committed, so
there's nothing to set up by hand.

**Deploy from your machine** (quickest):

```bash
npx wrangler login        # one-time, authorises the CLI with your account
npm run deploy            # builds with OpenNext and deploys the Worker
```

That publishes to `https://semble-search.<your-subdomain>.workers.dev`. Add a custom
domain any time under **Workers & Pages → your Worker → Settings → Domains & Routes**.

**Or deploy on git push** (CI/CD): in the dashboard go to **Workers & Pages → Create →
Workers → Connect to Git**, select the repo, and set:

| Setting | Value |
| --- | --- |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command | `npx wrangler deploy` |

> **Migrating from a Pages deployment?** Workers is a separate project from Pages — your
> old `*.pages.dev` site won't update from this repo anymore. Delete or disconnect the old
> Pages project so it stops serving stale content.

**Build and preview the Worker locally:**

```bash
npm run preview           # builds with OpenNext, runs it in the Workers runtime
```

> The auth guard lives in `middleware.ts` (Edge runtime), not Next 16's `proxy.ts`.
> OpenNext only supports Edge middleware, so this one file stays on the legacy convention
> — see the note at the top of `middleware.ts`. Everything else runs on the Node.js
> runtime, so no `runtime = 'edge'` exports are needed.

### Anywhere else

Any host that runs Next.js 16 works (`npm run build` → `npm start`), or containerise it
the standard Next.js way. The only runtime requirement is outbound HTTPS to
`api.semble.so`.

## How it works

- **Auth** — your API key is validated via `client.feeds.followingFeed()` on login, then
  stored as an HttpOnly, `SameSite=Lax`, Secure-in-production cookie (`semble_key`, 30-day
  expiry). No handle, DID, or key is ever persisted server-side or exposed to client JS.
  A lightweight guard (`middleware.ts`) redirects unauthenticated requests away from app pages.
- **Search** — `lib/search.ts` runs semantic (vector) search, then enriches each result
  with who saved it and surfaces follows first. The results page paints the header
  instantly and streams the result list and each result's social proof in their own
  `<Suspense>` boundaries, so first paint waits on a single search call.
- **No storage** — every byte of data comes from the Semble API at request time. The app
  keeps nothing of its own.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) · TypeScript · Tailwind CSS v4
- [`@semble.so/api`](https://www.npmjs.com/package/@semble.so/api) — typed ts-rest client
- Deploys on Vercel, or Cloudflare Workers via [OpenNext](https://opennext.js.org/cloudflare)
- Vollkorn (display) + Fira Sans (body), with user-switchable body fonts
- No database, no analytics, no third-party state

## Contributing

`AGENTS.md` documents the architecture, the Semble API surface, and the design
conventions. PRs welcome.
