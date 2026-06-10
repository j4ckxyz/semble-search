import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { performSearch } from '@/lib/search'
import SearchBar from '@/components/SearchBar'
import ResultCard from '@/components/ResultCard'
import SettingsPanel from '@/components/SettingsPanel'
import Logo from '@/components/Logo'
import { logoutAction } from '@/app/actions'

type Props = {
  searchParams: Promise<{ q?: string; scope?: string; page?: string }>
}

export default async function SearchPage({ searchParams }: Props) {
  const [cookieStore, params] = await Promise.all([cookies(), searchParams])
  const apiKey = cookieStore.get('semble_key')?.value

  if (!apiKey) redirect('/')

  const query = params.q?.trim() ?? ''
  const scope = params.scope === 'all' ? 'all' : 'following'
  const page = parseInt(params.page ?? '1', 10) || 1

  if (!query) redirect('/')

  const start = Date.now()
  let searchResult: Awaited<ReturnType<typeof performSearch>> | null = null
  let error: string | null = null

  try {
    searchResult = await performSearch(apiKey, query, scope, page)
  } catch (e) {
    error = e instanceof Error ? e.message : 'Search failed'
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(2)
  const q = encodeURIComponent(query)

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>

      {/* ── Sticky header ────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-30"
        style={{ background: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)' }}
      >
        <div className="max-w-4xl mx-auto px-5 py-3 flex items-center gap-4">
          <Logo size="sm" />
          <SearchBar defaultValue={query} scope={scope} />
          <div className="flex items-center gap-1 shrink-0 ml-2 relative">
            <SettingsPanel />
            <form action={logoutAction}>
              <button
                type="submit"
                className="text-xs px-2.5 py-1.5 rounded-md transition-colors"
                style={{ color: 'var(--color-muted)', fontFamily: 'var(--ff)' }}
                onMouseEnter={(e) => { (e.target as HTMLElement).style.color = 'var(--color-text)'; (e.target as HTMLElement).style.background = 'var(--color-surface)' }}
                onMouseLeave={(e) => { (e.target as HTMLElement).style.color = 'var(--color-muted)'; (e.target as HTMLElement).style.background = 'transparent' }}
              >
                Sign out
              </button>
            </form>
          </div>
        </div>

        {/* Scope tabs */}
        <div className="max-w-4xl mx-auto px-5 flex gap-6 pl-[calc(1.25rem+38px)]">
          <Link
            href={`/search?q=${q}&scope=following`}
            className={`scope-tab ${scope === 'following' ? 'scope-tab-active' : ''}`}
          >
            My Network
          </Link>
          <Link
            href={`/search?q=${q}&scope=all`}
            className={`scope-tab ${scope === 'all' ? 'scope-tab-active' : ''}`}
          >
            All Semble
          </Link>
        </div>
      </header>

      {/* ── Results ──────────────────────────────────────────────────────── */}
      <main className="max-w-4xl mx-auto w-full px-5 py-5 pl-[calc(1.25rem+38px)] flex-1">
        {error ? (
          <ErrorState message={error} />
        ) : !searchResult || searchResult.results.length === 0 ? (
          <EmptyState query={query} scope={scope} />
        ) : (
          <>
            <p
              className="text-xs mb-5"
              style={{ color: 'var(--color-muted)', fontFamily: 'var(--ff)' }}
            >
              {searchResult.filteredToNetwork
                ? 'From people you follow'
                : scope === 'all'
                  ? `About ${searchResult.totalCount.toLocaleString()} results`
                  : 'All results — not enough from your network'}
              {' · '}{elapsed}s
            </p>

            <div
              className="flex flex-col"
              style={{ borderTop: '1px solid var(--color-border)' }}
            >
              {searchResult.results.map((result) => (
                <div key={result.url} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <ResultCard result={result} />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {(page > 1 || searchResult.hasMore) && (
              <div className="flex gap-3 mt-10">
                {page > 1 && (
                  <Link
                    href={`/search?q=${q}&scope=${scope}&page=${page - 1}`}
                    className="btn-secondary text-sm"
                  >
                    ← Previous
                  </Link>
                )}
                {searchResult.hasMore && (
                  <Link
                    href={`/search?q=${q}&scope=${scope}&page=${page + 1}`}
                    className="btn-secondary text-sm"
                  >
                    Next →
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function EmptyState({ query, scope }: { query: string; scope: string }) {
  return (
    <div className="py-16">
      <p
        className="text-lg mb-2"
        style={{ fontFamily: 'var(--ff-display)', color: 'var(--color-text)' }}
      >
        Nothing found for &ldquo;{query}&rdquo;
      </p>
      {scope === 'following' && (
        <p className="text-sm" style={{ color: 'var(--color-muted)', fontFamily: 'var(--ff)' }}>
          Try{' '}
          <Link
            href={`/search?q=${encodeURIComponent(query)}&scope=all`}
            className="underline underline-offset-2"
            style={{ color: 'var(--color-link)' }}
          >
            searching all of Semble
          </Link>{' '}
          instead.
        </p>
      )}
    </div>
  )
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="py-16">
      <p className="text-lg mb-1" style={{ fontFamily: 'var(--ff-display)', color: 'var(--color-text)' }}>
        Something went wrong
      </p>
      <p className="text-sm" style={{ color: 'var(--color-muted)', fontFamily: 'var(--ff)' }}>
        {message}
      </p>
    </div>
  )
}
