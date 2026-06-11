import { describe, it, expect, vi } from 'vitest'
import {
  performSearch,
  toFollowedSavers,
  assembleResult,
  sortNetworkFirst,
  cardToResult,
  PAGE_SIZE,
  type SearchClient,
  type SearchResult,
} from './search'

// ── Fixture builders ─────────────────────────────────────────────────────────

function saver(id: string, isFollowing: boolean) {
  return {
    id,
    name: `User ${id}`,
    handle: `${id}.bsky.social`,
    avatarUrl: `https://example.com/${id}.jpg`,
    isFollowing,
  }
}

function semanticUrl(url: string, title = url) {
  return {
    url,
    urlLibraryCount: 5,
    metadata: { title, description: 'desc', siteName: 'example.com' },
    urlInLibrary: false,
    urlConnectionCount: 0,
  }
}

function mockClient(
  urls: ReturnType<typeof semanticUrl>[],
  saversByUrl: Record<string, ReturnType<typeof saver>[]>,
  pagination = { totalCount: urls.length, totalPages: 1, hasMore: false }
): { client: SearchClient; semantic: ReturnType<typeof vi.fn>; libraries: ReturnType<typeof vi.fn> } {
  const semantic = vi.fn(async ({ query }: { query: { limit?: number; page?: number } }) => {
    const limit = query.limit ?? 10
    const page = query.page ?? 1
    const start = (page - 1) * limit
    return { status: 200, body: { pagination, urls: urls.slice(start, start + limit) } }
  })

  const libraries = vi.fn(async ({ query }: { query: { url: string } }) => ({
    status: 200,
    body: { libraries: (saversByUrl[query.url] ?? []).map((user) => ({ user })) },
  }))

  return {
    client: { search: { semantic }, cards: { librariesForUrl: libraries } },
    semantic,
    libraries,
  }
}

// ── Pure helpers ─────────────────────────────────────────────────────────────

describe('toFollowedSavers', () => {
  it('keeps only followed savers and projects to display shape', () => {
    const result = toFollowedSavers([saver('a', true), saver('b', false), saver('c', true)])
    expect(result.map((s) => s.id)).toEqual(['a', 'c'])
    expect(result[0]).toEqual({
      id: 'a',
      name: 'User a',
      handle: 'a.bsky.social',
      avatarUrl: 'https://example.com/a.jpg',
    })
  })

  it('returns empty array when nobody is followed', () => {
    expect(toFollowedSavers([saver('a', false)])).toEqual([])
  })
})

describe('assembleResult', () => {
  it('marks hasFollowedSavers true when a follow saved it', () => {
    const r = assembleResult(semanticUrl('https://x.com'), [saver('a', true), saver('b', false)])
    expect(r.hasFollowedSavers).toBe(true)
    expect(r.followedSavers).toHaveLength(1)
    expect(r.savedByCount).toBe(2)
  })

  it('marks hasFollowedSavers false when no follow saved it', () => {
    const r = assembleResult(semanticUrl('https://x.com'), [saver('a', false)])
    expect(r.hasFollowedSavers).toBe(false)
    expect(r.savedByCount).toBe(1)
  })
})

describe('sortNetworkFirst', () => {
  it('surfaces network-saved results first while preserving relevance order within groups', () => {
    const make = (url: string, net: boolean): SearchResult =>
      assembleResult(semanticUrl(url), net ? [saver('a', true)] : [saver('b', false)])
    const sorted = sortNetworkFirst([
      make('1', false),
      make('2', true),
      make('3', false),
      make('4', true),
    ])
    expect(sorted.map((r) => r.url)).toEqual(['2', '4', '1', '3'])
  })
})

describe('cardToResult', () => {
  it('maps a saved card (cardContent) into the SearchResult shape', () => {
    const r = cardToResult({
      url: 'https://x.com',
      cardContent: { title: 'T', description: 'D', siteName: 'x.com', imageUrl: 'i.jpg', type: 'article' },
      urlLibraryCount: 7,
      urlConnectionCount: 2,
      urlInLibrary: true,
    })
    expect(r).toMatchObject({
      url: 'https://x.com',
      title: 'T',
      description: 'D',
      siteName: 'x.com',
      imageUrl: 'i.jpg',
      type: 'article',
      urlLibraryCount: 7,
      urlConnectionCount: 2,
      urlInLibrary: true,
      hasFollowedSavers: false,
      savedByCount: 0,
    })
    expect(r.followedSavers).toEqual([])
  })
})

// ── performSearch ────────────────────────────────────────────────────────────

describe('performSearch', () => {
  it('returns every result, with network-saved ones surfaced first', async () => {
    const urls = [semanticUrl('https://a'), semanticUrl('https://b'), semanticUrl('https://c')]
    const { client } = mockClient(
      urls,
      {
        'https://a': [saver('y', false)],
        'https://b': [saver('x', true)], // followed → should jump to front
        'https://c': [saver('z', false)],
      },
      { totalCount: 100, totalPages: 10, hasMore: true }
    )

    const res = await performSearch(client, { query: 'q' })

    expect(res.results.map((r) => r.url)).toEqual(['https://b', 'https://a', 'https://c'])
    expect(res.totalCount).toBe(100)
  })

  it('caps total pages at MAX_PAGES', async () => {
    const { client } = mockClient([semanticUrl('https://a')], { 'https://a': [] }, {
      totalCount: 100000,
      totalPages: 9999,
      hasMore: true,
    })
    const res = await performSearch(client, { query: 'q' })
    expect(res.totalPages).toBe(20)
  })

  it('forwards the urlType filter and page to the API', async () => {
    const { client, semantic } = mockClient([], {})
    await performSearch(client, { query: 'q', urlType: 'article', page: 2 })
    expect(semantic).toHaveBeenCalledWith({ query: { query: 'q', limit: PAGE_SIZE, page: 2, urlType: 'article' } })
  })

  it('honours a custom limit (used by the image grid)', async () => {
    const { client, semantic } = mockClient([], {})
    await performSearch(client, { query: 'q', limit: 24 })
    expect(semantic).toHaveBeenCalledWith({ query: { query: 'q', limit: 24, page: 1, urlType: undefined } })
  })

  it('skips enrichment when enrich:false (no librariesForUrl calls)', async () => {
    const { client, libraries } = mockClient([semanticUrl('https://a')], { 'https://a': [saver('x', true)] })
    const res = await performSearch(client, { query: 'q', enrich: false })
    expect(libraries).not.toHaveBeenCalled()
    expect(res.results[0].hasFollowedSavers).toBe(false)
    expect(res.results[0].savedByCount).toBe(0)
  })

  it('throws when the API does not return 200', async () => {
    const client: SearchClient = {
      search: { semantic: vi.fn(async () => ({ status: 500 })) },
      cards: { librariesForUrl: vi.fn(async () => ({ status: 200, body: { libraries: [] } })) },
    }
    await expect(performSearch(client, { query: 'q' })).rejects.toThrow('Search failed')
  })

  it('tolerates librariesForUrl failures (treats result as having no savers)', async () => {
    const semantic = vi.fn(async () => ({
      status: 200,
      body: { pagination: { totalCount: 1, totalPages: 1, hasMore: false }, urls: [semanticUrl('https://a')] },
    }))
    const libraries = vi.fn(async () => {
      throw new Error('network blip')
    })
    const client = { search: { semantic }, cards: { librariesForUrl: libraries } } as unknown as SearchClient

    const res = await performSearch(client, { query: 'q' })
    expect(res.results[0].hasFollowedSavers).toBe(false)
    expect(res.results[0].savedByCount).toBe(0)
  })
})
