// ─────────────────────────────────────────────────────────────────────────────
// Search logic for the Semble search engine.
//
// Global semantic search across all of Semble, enriched with who saved each URL
// (so we can show social proof — people you follow who saved a result). Results
// saved by people you follow are surfaced first.
//
// The pure helpers below are exported so behaviour can be unit-tested without
// touching the network (`search.test.ts`).
// ─────────────────────────────────────────────────────────────────────────────

export type UrlType =
  | 'link' | 'article' | 'book' | 'research'
  | 'audio' | 'video' | 'social' | 'event' | 'software'

export type FollowedSaver = {
  id: string
  name: string
  handle: string
  avatarUrl?: string
}

export type SearchResult = {
  url: string
  title?: string
  description?: string
  siteName?: string
  imageUrl?: string
  author?: string
  publishedDate?: string
  type?: string
  urlLibraryCount: number
  urlConnectionCount?: number
  urlInLibrary?: boolean
  savedByCount: number
  followedSavers: FollowedSaver[]
  hasFollowedSavers: boolean
}

export type SearchResponse = {
  results: SearchResult[]
  totalCount: number
  totalPages: number
  page: number
  hasMore: boolean
  urlType?: UrlType
}

// ── Narrow structural view of the Semble client (real client satisfies this) ──
type Saver = {
  id: string
  name: string
  handle: string
  avatarUrl?: string
  isFollowing?: boolean
}

type SemanticUrl = {
  url: string
  urlLibraryCount: number
  metadata: {
    title?: string
    description?: string
    siteName?: string
    imageUrl?: string
    author?: string
    publishedDate?: string
    type?: string
  }
  urlInLibrary?: boolean
  urlConnectionCount?: number
}

type SearchBody = {
  pagination: { totalCount: number; totalPages: number; hasMore: boolean }
  urls: SemanticUrl[]
}

export interface SearchClient {
  search: {
    semantic(args: {
      query: { query: string; limit?: number; page?: number; urlType?: UrlType }
    }): Promise<{ status: number; body?: SearchBody }>
  }
  cards: {
    librariesForUrl(args: {
      query: { url: string; limit?: number }
    }): Promise<{ status: number; body?: { libraries: { user: Saver }[] } }>
  }
}

export const PAGE_SIZE = 10
// Never offer more than this many pages.
export const MAX_PAGES = 20

// ── Pure helpers (unit-tested) ───────────────────────────────────────────────

/** Keep only savers you follow, projected to the minimal display shape. */
export function toFollowedSavers(savers: Saver[]): FollowedSaver[] {
  return savers
    .filter((s) => s.isFollowing)
    .map((s) => ({ id: s.id, name: s.name, handle: s.handle, avatarUrl: s.avatarUrl }))
}

/** Combine a semantic hit with its savers into a display result. */
export function assembleResult(u: SemanticUrl, savers: Saver[]): SearchResult {
  const followedSavers = toFollowedSavers(savers)
  return {
    url: u.url,
    title: u.metadata.title,
    description: u.metadata.description,
    siteName: u.metadata.siteName,
    imageUrl: u.metadata.imageUrl,
    author: u.metadata.author,
    publishedDate: u.metadata.publishedDate,
    type: u.metadata.type,
    urlLibraryCount: u.urlLibraryCount,
    urlConnectionCount: u.urlConnectionCount,
    urlInLibrary: u.urlInLibrary,
    savedByCount: savers.length,
    followedSavers,
    hasFollowedSavers: followedSavers.length > 0,
  }
}

/** Stable sort: results saved by your network first, original order preserved within groups. */
export function sortNetworkFirst(results: SearchResult[]): SearchResult[] {
  return results
    .map((r, i) => ({ r, i }))
    .sort((a, b) => {
      const diff = (b.r.hasFollowedSavers ? 1 : 0) - (a.r.hasFollowedSavers ? 1 : 0)
      return diff !== 0 ? diff : a.i - b.i
    })
    .map(({ r }) => r)
}

// A saved card as returned by cardsByUser / collectionById (urlCards) / librariesForUrl.
export type SembleCard = {
  url: string
  cardContent: {
    title?: string
    description?: string
    siteName?: string
    imageUrl?: string
    author?: string
    publishedDate?: string
    type?: string
  }
  urlLibraryCount: number
  urlConnectionCount?: number
  urlInLibrary?: boolean
}

/** Normalise a saved card into the shared SearchResult shape (no social proof). */
export function cardToResult(c: SembleCard): SearchResult {
  return {
    url: c.url,
    title: c.cardContent.title,
    description: c.cardContent.description,
    siteName: c.cardContent.siteName,
    imageUrl: c.cardContent.imageUrl,
    author: c.cardContent.author,
    publishedDate: c.cardContent.publishedDate,
    type: c.cardContent.type,
    urlLibraryCount: c.urlLibraryCount,
    urlConnectionCount: c.urlConnectionCount,
    urlInLibrary: c.urlInLibrary,
    savedByCount: 0,
    followedSavers: [],
    hasFollowedSavers: false,
  }
}

// ── Network calls ────────────────────────────────────────────────────────────

/** Enrich each semantic hit with who saved it (parallel). */
async function enrich(client: SearchClient, urls: SemanticUrl[]): Promise<SearchResult[]> {
  const libs = await Promise.all(
    urls.map((u) =>
      client.cards
        .librariesForUrl({ query: { url: u.url, limit: 20 } })
        .catch(() => null)
    )
  )
  return urls.map((u, i) => {
    const res = libs[i]
    const savers = res?.status === 200 && res.body ? res.body.libraries.map((l) => l.user) : []
    return assembleResult(u, savers)
  })
}

export async function performSearch(
  client: SearchClient,
  opts: { query: string; page?: number; urlType?: UrlType; limit?: number; enrich?: boolean }
): Promise<SearchResponse> {
  const page = Math.max(1, opts.page ?? 1)
  const limit = opts.limit ?? PAGE_SIZE
  const withSocialProof = opts.enrich ?? true

  const res = await client.search.semantic({
    query: { query: opts.query, limit, page, urlType: opts.urlType },
  })
  if (res.status !== 200 || !res.body) throw new Error('Search failed')

  // Social proof needs librariesForUrl per result; skip it for image grids (not shown there).
  const enriched = withSocialProof
    ? await enrich(client, res.body.urls)
    : res.body.urls.map((u) => assembleResult(u, []))

  const results = sortNetworkFirst(enriched)
  const totalPages = Math.min(res.body.pagination.totalPages, MAX_PAGES)

  return {
    results,
    totalCount: res.body.pagination.totalCount,
    totalPages,
    page,
    hasMore: page < totalPages,
    urlType: opts.urlType,
  }
}
