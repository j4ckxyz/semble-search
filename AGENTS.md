# Agent Instructions

## Next.js version warning

This is **Next.js 16.2.9** — it has breaking changes from earlier versions. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Key differences:

- Auth guard lives in `proxy.ts` (not `middleware.ts`), exporting `proxy` (not `middleware`)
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
- `client.search.semantic({ query: { query, limit, page } })` — vector search
- `client.cards.librariesForUrl({ query: { url, limit: 20 } })` — who saved a URL; response includes `user.isFollowing: boolean` computed server-side
- `client.feeds.followingFeed({ query: { limit: 1 } })` — used to validate API key on login
- `client.graph.followingUsers()` — not used (follow status is on `librariesForUrl`)

## Search logic (`lib/search.ts`)

1. Semantic search → top 10 results
2. `Promise.all` → `librariesForUrl` for each result in parallel
3. Filter savers where `isFollowing === true` → `followedSavers[]`
4. `scope=following`: keep only results with ≥1 followed saver (fallback to all if <3)
5. `scope=all`: sort follow-saved results first

## File map

```
proxy.ts                  auth guard (redirects /search → / if no cookie)
app/
  actions.ts              loginAction, logoutAction (Server Actions)
  page.tsx                home — logo + search bar or login form
  search/page.tsx         results — sticky header, scope tabs, result list
  globals.css             full design token system (OKLCH, dark mode, component classes)
  layout.tsx              Google Fonts load + beforeInteractive settings script
lib/
  semble.ts               getSembleClient(apiKey) factory
  search.ts               performSearch() — enrichment + follow filtering
components/
  Logo.tsx                SVG logo, sm/lg sizes
  HomeSearch.tsx          search form on home page (client component)
  SearchBar.tsx           compact search input in header
  LoginForm.tsx           API key input
  ResultCard.tsx          result with social proof, title, description, meta
  SettingsPanel.tsx       font/size picker, persists to localStorage
```

## Design conventions

- **`--ff-display`**: always Vollkorn — result titles, wordmark. NOT user-switchable.
- **`--ff`**: body font (default Fira Sans) — user can change via SettingsPanel.
- **Accent**: deep forest green `oklch(40% 0.16 155)` light / `oklch(68% 0.20 155)` dark.
- **Surfaces**: warm off-white `oklch(98.5% 0.006 75)` light / `oklch(15% 0.015 255)` dark.
- Colors always use CSS custom properties from `globals.css`. No hardcoded Tailwind grays.
- Social proof (`followedSavers`) is shown **above** the result title, not below it.
- Scope toggle uses underline tabs (`.scope-tab` / `.scope-tab-active`), not pills.
- Inputs use `.search-input` (rectangular, 6px radius). No pill shapes.
- Buttons: `.btn-primary` (solid accent), `.btn-secondary` (ghost border), `.btn-ghost` (text-only, for sign-out).

## Dev

```bash
npm run dev   # starts on :3000 (or next available port)
npm run build # type-check + production build
```
