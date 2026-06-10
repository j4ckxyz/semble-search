import { cookies } from 'next/headers'
import LoginForm from '@/components/LoginForm'
import HomeSearch from '@/components/HomeSearch'
import SettingsPanel from '@/components/SettingsPanel'
import { logoutAction } from '@/app/actions'

type Props = {
  searchParams: Promise<{ error?: string }>
}

export default async function HomePage({ searchParams }: Props) {
  const [cookieStore, params] = await Promise.all([cookies(), searchParams])
  const isLoggedIn = !!cookieStore.get('semble_key')?.value

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top-right nav — always visible, never overlaps content */}
      <nav className="flex justify-end items-center px-5 pt-4 pb-2 gap-1 shrink-0">
        {isLoggedIn && (
          <form action={logoutAction}>
            <button
              type="submit"
              className="text-sm text-[var(--color-muted)] hover:text-[var(--color-text)] px-3 py-1.5 rounded hover:bg-gray-100 transition-colors"
            >
              Sign out
            </button>
          </form>
        )}
        <div className="relative">
          <SettingsPanel />
        </div>
      </nav>

      {/* Centered main content — offset slightly above true center like Google */}
      <main className="flex-1 flex flex-col items-center justify-center -mt-12 px-4">
        {isLoggedIn ? <HomeSearch /> : <LoginForm error={params.error} />}
      </main>

      {/* Footer */}
      <footer className="shrink-0 border-t border-gray-200 py-3 px-6">
        <p className="text-xs text-center text-[var(--color-muted)]">
          Social search — results ranked by people you trust
        </p>
      </footer>
    </div>
  )
}
