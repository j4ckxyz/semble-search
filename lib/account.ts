import { getSembleClient } from './semble'

export type Profile = {
  id: string
  name: string
  handle: string
  avatarUrl?: string
  followerCount?: number
  followingCount?: number
  urlCardCount?: number
  collectionCount?: number
  connectionCount?: number
}

/** The currently authenticated Semble account, or null if the key is invalid. */
export async function getMyProfile(apiKey: string): Promise<Profile | null> {
  try {
    const client = getSembleClient(apiKey)
    const res = await client.users.myProfile({ query: { includeStats: true } })
    if (res.status !== 200 || !res.body) return null
    const p = res.body
    return {
      id: p.id,
      name: p.name,
      handle: p.handle,
      avatarUrl: p.avatarUrl,
      followerCount: p.followerCount,
      followingCount: p.followingCount,
      urlCardCount: p.urlCardCount,
      collectionCount: p.collectionCount,
      connectionCount: p.connectionCount,
    }
  } catch {
    return null
  }
}
