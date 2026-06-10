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
