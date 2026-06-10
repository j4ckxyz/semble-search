# Semble Search

A social search engine built on [Semble](https://semble.so) — search the web filtered to people you follow, with social proof showing who saved each result.

## What it does

- Semantic search over the Semble network via `@semble.so/api`
- **My Network** scope: results saved by people you follow (falls back to all if fewer than 3)
- **All Semble** scope: all results, with followed saves surfaced first
- Social proof (avatars + handles) shown above each result title
- Customisable font and text size, persisted in `localStorage`

## Prerequisites

- A [Semble account](https://semble.so)
- An API key from [semble.so/settings/api-keys](https://semble.so/settings/api-keys)

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), paste your API key, and search.

## Stack

- Next.js 16 (App Router) · TypeScript · Tailwind CSS v4
- `@semble.so/api` v0.0.4 — typed ts-rest client
- Auth via HttpOnly cookie (`semble_key`, 30-day expiry)
- No database — all data comes from the Semble API at request time
