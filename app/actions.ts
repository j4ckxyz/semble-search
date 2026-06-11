'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getSembleClient } from '@/lib/semble'

export async function loginAction(formData: FormData) {
  const apiKey = (formData.get('apiKey') as string | null)?.trim()
  if (!apiKey) redirect('/?error=missing_key')

  try {
    const client = getSembleClient(apiKey)
    const res = await client.feeds.followingFeed({ query: { limit: 1 } })
    if (res.status !== 200) redirect('/?error=invalid_key')
  } catch {
    redirect('/?error=invalid_key')
  }

  const cookieStore = await cookies()
  cookieStore.set('semble_key', apiKey, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  })

  redirect('/')
}

export async function logoutAction() {
  const cookieStore = await cookies()
  cookieStore.delete('semble_key')
  redirect('/')
}

/**
 * Save a URL to the authenticated user's library, optionally into one or more
 * collections. Called from the Save menu on result cards.
 */
export async function saveUrlAction(
  url: string,
  collectionIds?: string[]
): Promise<{ ok: boolean }> {
  const cookieStore = await cookies()
  const apiKey = cookieStore.get('semble_key')?.value
  if (!apiKey) return { ok: false }

  try {
    const client = getSembleClient(apiKey)
    const res = await client.cards.addUrlToLibrary({
      body: { url, ...(collectionIds?.length ? { collectionIds } : {}) },
    })
    return { ok: res.status === 200 }
  } catch {
    return { ok: false }
  }
}

/** List the authenticated user's collections (for the Save menu). */
export async function getMyCollectionsAction(): Promise<
  { id: string; name: string; cardCount: number }[]
> {
  const cookieStore = await cookies()
  const apiKey = cookieStore.get('semble_key')?.value
  if (!apiKey) return []

  try {
    const client = getSembleClient(apiKey)
    const res = await client.collections.myCollections({
      query: { limit: 100, sortBy: 'updatedAt', sortOrder: 'desc' },
    })
    if (res.status !== 200) return []
    return res.body.collections.map((c) => ({ id: c.id, name: c.name, cardCount: c.cardCount }))
  } catch {
    return []
  }
}

/** Create a new collection and return its id. */
export async function createCollectionAction(name: string): Promise<{ ok: boolean; id?: string }> {
  const cookieStore = await cookies()
  const apiKey = cookieStore.get('semble_key')?.value
  if (!apiKey) return { ok: false }

  const trimmed = name.trim()
  if (!trimmed) return { ok: false }

  try {
    const client = getSembleClient(apiKey)
    const res = await client.collections.createCollection({ body: { name: trimmed } })
    if (res.status !== 200) return { ok: false }
    return { ok: true, id: res.body.collectionId }
  } catch {
    return { ok: false }
  }
}
