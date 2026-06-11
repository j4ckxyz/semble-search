import { getSembleClient } from './semble'
import { cardToResult, type SearchResult } from './search'

export type PublicProfile = {
  id: string
  name: string
  handle: string
  avatarUrl?: string
  bannerUrl?: string
  description?: string
  isFollowing?: boolean
  followsYou?: boolean
  followerCount?: number
  followingCount?: number
  urlCardCount?: number
  collectionCount?: number
}

export type CollectionSummary = {
  id: string
  name: string
  description?: string
  cardCount: number
  accessType?: 'OPEN' | 'CLOSED'
  authorHandle: string
  authorName: string
  authorAvatar?: string
}

export type ProfilePage = {
  profile: PublicProfile
  collections: CollectionSummary[]
  recentCards: SearchResult[]
}

export async function getProfilePage(apiKey: string, handle: string): Promise<ProfilePage | null> {
  const client = getSembleClient(apiKey)

  const [profRes, colRes, cardRes] = await Promise.all([
    client.users.userProfile({ query: { identifier: handle, includeStats: true } }).catch(() => null),
    client.collections.collectionsByUser({ query: { identifier: handle, limit: 12, sortBy: 'updatedAt', sortOrder: 'desc' } }).catch(() => null),
    client.cards.cardsByUser({ query: { identifier: handle, limit: 12, sortBy: 'createdAt', sortOrder: 'desc' } }).catch(() => null),
  ])

  if (!profRes || profRes.status !== 200 || !profRes.body) return null
  const p = profRes.body

  const collections: CollectionSummary[] =
    colRes?.status === 200 && colRes.body
      ? colRes.body.collections.map((c) => ({
          id: c.id,
          name: c.name,
          description: c.description,
          cardCount: c.cardCount,
          accessType: c.accessType,
          authorHandle: c.author.handle,
          authorName: c.author.name,
          authorAvatar: c.author.avatarUrl,
        }))
      : []

  const recentCards: SearchResult[] =
    cardRes?.status === 200 && cardRes.body ? cardRes.body.cards.map(cardToResult) : []

  return {
    profile: {
      id: p.id,
      name: p.name,
      handle: p.handle,
      avatarUrl: p.avatarUrl,
      bannerUrl: p.bannerUrl,
      description: p.description,
      isFollowing: p.isFollowing,
      followsYou: p.followsYou,
      followerCount: p.followerCount,
      followingCount: p.followingCount,
      urlCardCount: p.urlCardCount,
      collectionCount: p.collectionCount,
    },
    collections,
    recentCards,
  }
}
