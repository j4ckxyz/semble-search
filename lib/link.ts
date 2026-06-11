import { getSembleClient } from './semble'
import type { CollectionSummary } from './profile'

export type Saver = {
  id: string
  name: string
  handle: string
  avatarUrl?: string
  isFollowing?: boolean
  followsYou?: boolean
}

export type LinkPage = {
  url: string
  title?: string
  description?: string
  siteName?: string
  imageUrl?: string
  author?: string
  publishedDate?: string
  libraryCount: number
  savers: Saver[]
  collections: CollectionSummary[]
}

export async function getLinkPage(apiKey: string, url: string): Promise<LinkPage | null> {
  const client = getSembleClient(apiKey)

  const [metaRes, savRes, colRes] = await Promise.all([
    client.cards.urlMetadata({ query: { url, includeStats: true } }).catch(() => null),
    client.cards.librariesForUrl({ query: { url, limit: 50, sortBy: 'createdAt', sortOrder: 'desc' } }).catch(() => null),
    client.collections.collectionsForUrl({ query: { url, limit: 24 } }).catch(() => null),
  ])

  if (!metaRes || metaRes.status !== 200 || !metaRes.body) return null
  const m = metaRes.body.metadata

  const savers: Saver[] =
    savRes?.status === 200 && savRes.body
      ? savRes.body.libraries.map((l) => ({
          id: l.user.id,
          name: l.user.name,
          handle: l.user.handle,
          avatarUrl: l.user.avatarUrl,
          isFollowing: l.user.isFollowing,
          followsYou: l.user.followsYou,
        }))
      : []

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

  return {
    url,
    title: m.title,
    description: m.description,
    siteName: m.siteName,
    imageUrl: m.imageUrl,
    author: m.author,
    publishedDate: m.publishedDate,
    libraryCount: metaRes.body.stats?.libraryCount ?? savers.length,
    savers,
    collections,
  }
}
