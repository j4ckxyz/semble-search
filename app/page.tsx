import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import LoginForm from '@/components/LoginForm'
import HomeSearch from '@/components/HomeSearch'
import SettingsPanel from '@/components/SettingsPanel'
import ThemeToggle from '@/components/ThemeToggle'
import AccountChip from '@/components/AccountChip'
import { getMyProfile } from '@/lib/account'

export const runtime = 'edge'

type Props = {
  searchParams: Promise<{ error?: string; q?: string; tab?: string }>
}

export default async function HomePage({ searchParams }: Props) {
  const [cookieStore, params] = await Promise.all([cookies(), searchParams])
  const apiKey = cookieStore.get('semble_key')?.value

  // Google-style deep link: /?q=foo → /search?q=foo (shareable, bookmarkable).
  const q = params.q?.trim()
  if (apiKey && q) {
    const sp = new URLSearchParams({ q })
    if (params.tab) sp.set('tab', params.tab)
    redirect(`/search?${sp.toString()}`)
  }

  const isLoggedIn = !!apiKey
  const profile = apiKey ? await getMyProfile(apiKey) : null

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top-right nav — always visible, never overlaps content */}
      <nav className="flex justify-end items-center px-5 pt-4 pb-2 gap-1 shrink-0">
        <ThemeToggle />
        <div className="relative">
          <SettingsPanel />
        </div>
        {profile && <AccountChip profile={profile} />}
      </nav>

      {/* Centered main content — pb offsets it above true vertical center */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-[12vh]">
        {isLoggedIn ? <HomeSearch /> : <LoginForm error={params.error} />}
      </main>

      {/* Footer */}
      <footer className="shrink-0 border-t border-[var(--color-border)] py-3 px-6">
        <p className="text-xs text-center text-[var(--color-muted)]">
          Social search — results ranked by people you trust
        </p>
      </footer>
    </div>
  )
}
