import { getSembleClient } from './semble'
import { cardToResult, type SearchResult } from './search'
import type { CollectionSummary } from './profile'

export type CollectionPage = {
  id: string
  name: string
  description?: string
  cardCount: number
  accessType?: 'OPEN' | 'CLOSED'
  authorHandle: string
  authorName: string
  authorAvatar?: string
  cards: SearchResult[]
  page: number
  totalPages: number
}

export async function getCollectionPage(
  apiKey: string,
  collectionId: string,
  page = 1
): Promise<CollectionPage | null> {
  const client = getSembleClient(apiKey)

  const res = await client.collections
    .collectionById({ query: { collectionId, page, limit: 20 } })
    .catch(() => null)

  if (!res || res.status !== 200 || !res.body) return null
  const b = res.body

  return {
    id: b.id,
    name: b.name,
    description: b.description,
    cardCount: b.cardCount,
    accessType: b.accessType,
    authorHandle: b.author.handle,
    authorName: b.author.name,
    authorAvatar: b.author.avatarUrl,
    cards: b.urlCards.map(cardToResult),
    page: b.pagination.currentPage,
    totalPages: Math.min(b.pagination.totalPages, 20),
  }
}

export type CollectionSearchResult = {
  collections: CollectionSummary[]
  totalPages: number
}

export async function searchCollectionsByText(
  apiKey: string,
  searchText: string,
  page = 1
): Promise<CollectionSearchResult> {
  const client = getSembleClient(apiKey)
  const res = await client.collections
    .searchCollections({ query: { searchText, page, limit: 24 } })
    .catch(() => null)

  if (!res || res.status !== 200) return { collections: [], totalPages: 1 }

  return {
    collections: res.body.collections.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      cardCount: c.cardCount,
      accessType: c.accessType,
      authorHandle: c.author.handle,
      authorName: c.author.name,
      authorAvatar: c.author.avatarUrl,
    })),
    totalPages: Math.min(res.body.pagination.totalPages, 20),
  }
}
