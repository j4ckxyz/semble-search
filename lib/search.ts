import { getSembleClient } from './semble'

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
  urlLibraryCount: number
  urlConnectionCount?: number
  urlInLibrary?: boolean
  followedSavers: FollowedSaver[]
  hasFollowedSavers: boolean
}

export type SearchResponse = {
  results: SearchResult[]
  totalCount: number
  hasMore: boolean
  filteredToNetwork: boolean
}

export async function performSearch(
  apiKey: string,
  query: string,
  scope: 'following' | 'all',
  page = 1
): Promise<SearchResponse> {
  const client = getSembleClient(apiKey)

  const searchRes = await client.search.semantic({
    query: { query, limit: 10, page },
  })

  if (searchRes.status !== 200) {
    throw new Error('Search failed')
  }

  const { urls, pagination } = searchRes.body

  if (urls.length === 0) {
    return { results: [], totalCount: 0, hasMore: false, filteredToNetwork: false }
  }

  // Enrich each result with who saved it (API returns isFollowing per saver)
  const libraryResults = await Promise.all(
    urls.map((u) =>
      client.cards
        .librariesForUrl({ query: { url: u.url, limit: 20 } })
        .catch(() => null)
    )
  )

  const enriched: SearchResult[] = urls.map((u, i) => {
    const libs = libraryResults[i]
    const savers = libs?.status === 200 ? libs.body.libraries.map((l) => l.user) : []
    const followedSavers = savers
      .filter((s) => s.isFollowing)
      .map((s) => ({ id: s.id, name: s.name, handle: s.handle, avatarUrl: s.avatarUrl }))

    return {
      url: u.url,
      title: u.metadata.title,
      description: u.metadata.description,
      siteName: u.metadata.siteName,
      imageUrl: u.metadata.imageUrl,
      author: u.metadata.author,
      publishedDate: u.metadata.publishedDate,
      urlLibraryCount: u.urlLibraryCount,
      urlConnectionCount: u.urlConnectionCount,
      urlInLibrary: u.urlInLibrary,
      followedSavers,
      hasFollowedSavers: followedSavers.length > 0,
    }
  })

  if (scope === 'following') {
    const filtered = enriched.filter((r) => r.hasFollowedSavers)
    // Fall back to all results if fewer than 3 "following" hits
    if (filtered.length < 3) {
      return {
        results: enriched,
        totalCount: pagination.totalCount,
        hasMore: pagination.hasMore,
        filteredToNetwork: false,
      }
    }
    return {
      results: filtered,
      totalCount: pagination.totalCount,
      hasMore: pagination.hasMore,
      filteredToNetwork: true,
    }
  }

  // "all" scope: show follow-saved results first
  const sorted = [...enriched].sort(
    (a, b) => (b.hasFollowedSavers ? 1 : 0) - (a.hasFollowedSavers ? 1 : 0)
  )
  return {
    results: sorted,
    totalCount: pagination.totalCount,
    hasMore: pagination.hasMore,
    filteredToNetwork: false,
  }
}
