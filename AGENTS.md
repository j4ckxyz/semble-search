# Agent Instructions

## Next.js version warning

This is **Next.js 16.2.9** — it has breaking changes from earlier versions. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Key differences:

- Deploys to Cloudflare **Workers** via the OpenNext adapter (`@opennextjs/cloudflare`) — config in `wrangler.jsonc` + `open-next.config.ts`. Pages run on the Node.js runtime (no `runtime = 'edge'` exports anywhere). The auth guard stays in `middleware.ts` exporting `middleware` (Edge) because OpenNext supports ONLY Edge middleware, and Next 16's `proxy` convention is Node-only. Don't rename it to `proxy.ts` (OpenNext build will fail) and don't add `runtime = 'edge'` to pages (OpenNext doesn't support edge routes).
- Server Actions work as expected; Server Components cannot have event handlers

## What this project is

A social search engine on top of [Semble](https://semble.so) (AT Protocol knowledge network). Users save links as Cards; this app searches those cards semantically and surfaces who from your follows saved each result.

## Auth

API key pasted by the user → validated against `client.feeds.followingFeed()` → stored as HttpOnly cookie `semble_key`. No handle or DID is stored. The key is read from cookies in Server Components and passed to `getSembleClient()`.

## Semble API (`@semble.so/api` v0.0.4)

```ts
import { createSembleClient } from '@semble.so/api'
const client = createSembleClient({ apiKey })
```

Base URL: `https://api.semble.so/xrpc`

Key methods:
- `client.search.semantic({ query: { query, limit, page, urlType } })` — vector search. `identifier` scopes to ONE user's library (not the follow graph), so it can't power "My Network".
- `client.cards.librariesForUrl({ query: { url, limit: 20 } })` — who saved a URL; response includes `user.isFollowing: boolean` computed server-side
- `client.cards.addUrlToLibrary({ body: { url, collectionIds? } })` — save a URL (+ optionally into collections) → `saveUrlAction`
- `client.collections.myCollections(...)` / `createCollection({ body: { name } })` — Save menu collection list + create → `getMyCollectionsAction` / `createCollectionAction`
- `client.users.myProfile({ query: { includeStats: true } })` — current account → `lib/account.ts` / AccountChip
- `client.users.userProfile({ query: { identifier, includeStats } })` — public profile → `lib/profile.ts`
- `client.collections.collectionsByUser` / `cards.cardsByUser` — a user's collections + saved cards → profile page
- `client.collections.collectionById({ query: { collectionId } })` — collection + its `urlCards` → `lib/collection.ts`
- `client.cards.librariesForUrl` / `collections.collectionsForUrl` / `cards.urlMetadata` — who saved a URL + collections containing it → `lib/link.ts`
- `client.feeds.followingFeed({ query: { limit: 1 } })` — used to validate API key on login

Saved-card endpoints (cardsByUser, collectionById `urlCards`) return a `cardContent`-shaped card; normalise with `cardToResult()` to reuse `ResultCard`.

## Search logic (`lib/search.ts`)

Global semantic search across all of Semble (the old "My Network" follow-graph scope was removed — there's no native endpoint for it and it wasn't useful). Pure helpers (`toFollowedSavers`, `assembleResult`, `sortNetworkFirst`) are exported and unit-tested in `search.test.ts` (run `npm test`). `performSearch(client, opts)` takes a client (structural `SearchClient` interface) so tests can mock it.

- Semantic search (10/page, capped at `MAX_PAGES`=20) → enrich each result via `librariesForUrl` → sort results saved by people you follow first. Social proof (`followedSavers`) is still shown per result.
- `opts`: `{ query, page?, urlType?, limit?, enrich?, sortBy? }`. `urlType` + `limit` forwarded. `enrich: false` skips `librariesForUrl` (Images grid, and the main list now streams social proof separately via `<SocialProof>` in Suspense).
- **Sorting:** semantic (vector) search IGNORES `sortBy`. So `sortBy: 'libraryCount' | 'createdAt'` routes to the full-text `cards.searchCards` endpoint (which honours `sortBy`/`sortOrder` server-side); `sortBy: 'relevance'` (default) uses `search.semantic`. Both return the same `urls` shape, so the rest of the pipeline is identical.
- **Performance:** the search page renders the header/tabs instantly, streams the result list in a `<Suspense>`, and streams each result's social proof in its own `<Suspense>` — so first paint waits on one search call, not 1 + N enrichment calls.

## Tabs (`lib/tabs.ts` + `components/TabBar.tsx`)

Google-style filter tabs (icon + label) replace the old scope ribbon: **All · Images · Articles · Videos · Research · Books · Social · Software**. Selected via `?tab=` param; `resolveTab()` maps a key → `{ urlType, view }`. Most tabs set a `urlType`; **Images** uses `view: 'images'` → fetches a bigger pool (24, no enrichment) and renders `ImageGrid` (results with `metadata.imageUrl`).

## File map

```
middleware.ts             auth guard, Edge runtime (matches /search, /profile/*, /collection/*, /link)
wrangler.jsonc            Cloudflare Workers config (OpenNext) — nodejs_compat, assets binding
open-next.config.ts       OpenNext Cloudflare adapter config
app/
  actions.ts              login/logout/saveUrl/getMyCollections/createCollection (Server Actions)
  page.tsx                home — login or search; /?q=… deep-links to /search?q=…
  search/page.tsx         results — sticky header, filter tabs, list OR image grid
  search/loading.tsx      skeleton shown while the server fetches results
  profile/[handle]/page.tsx   public profile: identity, collections, recent saves
  collection/[id]/page.tsx    a collection's cards (paginated)
  link/page.tsx           ?url=… link detail: who saved it + collections containing it
  globals.css             full design token system (OKLCH, manual+system dark mode)
  layout.tsx              Google Fonts load + beforeInteractive theme/settings script
lib/
  semble.ts               getSembleClient(apiKey) factory
  search.ts               performSearch() + pure helpers + cardToResult()
  search.test.ts          vitest unit tests for search logic
  account.ts              getMyProfile(apiKey) → current account + stats
  profile.ts              getProfilePage() → profile + collections + recent cards
  collection.ts           getCollectionPage() → collection + cards
  link.ts                 getLinkPage() → metadata + savers + collections
  tabs.ts                 tab config (key → urlType / view) + resolveTab()
components/
  Logo.tsx                SVG logo, sm/lg sizes
  HomeSearch.tsx          search form on home page
  SearchBar.tsx           compact search input in header (preserves active tab)
  SiteHeader.tsx          shared top bar for profile/collection/link pages
  LoginForm.tsx           API key input
  ResultCard.tsx          result w/ social proof (→profiles), meta (→/link), Save
  SaveButton.tsx          save menu: library / existing collection / new collection
  AccountChip.tsx         account avatar/handle + menu (profile, Semble, sign out)
  CollectionGrid.tsx      grid of collection cards (→/collection/[id])
  Pagination.tsx          shared numbered pagination (search + collection)
  TabBar.tsx              Google-style filter tabs with SVG icons
  ImageGrid.tsx           Images-tab grid of result thumbnails
  ThemeToggle.tsx         manual light/dark switch (useSyncExternalStore)
  SettingsPanel.tsx       font/size picker, persists to localStorage
```

## URL schema (shareable / Google-style)

- `/search?q=<query>&tab=<all|images|articles|videos|research|books|social|software>&page=<n>` — `q` is canonical; all params are deep-linkable for authenticated users.
- `/?q=<query>` redirects to `/search?q=…` (carries `tab`).
- `/profile/<handle>` · `/collection/<id>` · `/link?url=<encoded-url>`.

## Design conventions

- **`--ff-display`**: always Vollkorn — result titles, wordmark. NOT user-switchable.
- **`--ff`**: body font (default Fira Sans) — user can change via SettingsPanel.
- **Accent**: deep forest green `oklch(40% 0.16 155)` light / `oklch(68% 0.20 155)` dark.
- **Surfaces**: warm off-white `oklch(98.5% 0.006 75)` light / `oklch(15% 0.015 255)` dark.
- Colors always use CSS custom properties from `globals.css`. No hardcoded Tailwind grays.
- Social proof (`followedSavers`) is shown **above** the result title, not below it.
- Filter tabs use icon + label with an underline active state (`.search-tab` / `.search-tab-active`), Google-style.
- Inputs use `.search-input` (rounded). Buttons/chips are pill-shaped (user steered the redesign toward a rounded, friendly, Google-ish feel — superseding the original "no pills" rule).
- Buttons: `.btn-primary` (solid accent), `.btn-secondary` (ghost border), `.btn-ghost` (text-only, for sign-out).

## Dev

```bash
npm run dev     # starts on :3000 (or next available port)
npm run build   # type-check + production build
npm test        # vitest unit tests
npm run preview # build with OpenNext + run in the local Workers runtime
npm run deploy  # build with OpenNext + deploy to Cloudflare Workers (needs `wrangler login`)
```
