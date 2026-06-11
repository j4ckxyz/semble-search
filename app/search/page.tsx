import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { performSearch, PAGE_SIZE } from '@/lib/search'
import { searchCollectionsByText } from '@/lib/collection'
import { resolveTab } from '@/lib/tabs'
import { getMyProfile } from '@/lib/account'
import { getSembleClient } from '@/lib/semble'
import SearchBar from '@/components/SearchBar'
import ResultCard from '@/components/ResultCard'
import SocialProof from '@/components/SocialProof'
import ImageGrid from '@/components/ImageGrid'
import CollectionGrid from '@/components/CollectionGrid'
import SortableResults from '@/components/SortableResults'
import SettingsPanel from '@/components/SettingsPanel'
import ThemeToggle from '@/components/ThemeToggle'
import AccountChip from '@/components/AccountChip'
import TabBar from '@/components/TabBar'
import Pagination from '@/components/Pagination'
import Logo from '@/components/Logo'

export const runtime = 'edge'

const IMAGE_LIMIT = 24

type Props = {
  searchParams: Promise<{ q?: string; tab?: string; page?: string }>
}

export default async function SearchPage({ searchParams }: Props) {
  const [cookieStore, params] = await Promise.all([cookies(), searchParams])
  const apiKey = cookieStore.get('semble_key')?.value
  if (!apiKey) redirect('/')

  const query = params.q?.trim() ?? ''
  const page = parseInt(params.page ?? '1', 10) || 1
  const tab = resolveTab(params.tab)

  if (!query) redirect('/')

  const client = getSembleClient(apiKey)
  const urlBase = (extra: Record<string, string>) =>
    `/search?${new URLSearchParams({ q: query, tab: tab.key, ...extra }).toString()}`

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>
      {/* ── Sticky header ────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-30"
        style={{ background: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)' }}
      >
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center gap-3 sm:gap-4">
          <Logo size="sm" />
          <SearchBar defaultValue={query} tab={tab.key} />
          <div className="flex items-center gap-1 shrink-0 relative">
            <ThemeToggle />
            <SettingsPanel />
            <Suspense fallback={<span style={{ display: 'inline-block', width: 110, height: 34 }} />}>
              <AccountChipAsync apiKey={apiKey} />
            </Suspense>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-5">
          <TabBar q={query} current={tab.key} />
        </div>
      </header>

      {/* ── Results (streamed: header/tabs paint immediately) ────────────── */}
      <main className="max-w-6xl mx-auto w-full px-5 py-5 flex-1">
        <div style={{ maxWidth: tab.view === 'list' ? 680 : '100%' }}>
          <Suspense key={`${tab.key}:${query}:${page}`} fallback={<ResultsSkeleton images={tab.view === 'images'} />}>
            {tab.view === 'collections' ? (
              <CollectionsResults query={query} page={page} apiKey={apiKey} hrefFor={(p) => urlBase({ page: String(p) })} />
            ) : (
              <SearchResults client={client} query={query} page={page} tab={tab} urlBase={urlBase} />
            )}
          </Suspense>
        </div>
      </main>
    </div>
  )
}

async function AccountChipAsync({ apiKey }: { apiKey: string }) {
  const profile = await getMyProfile(apiKey)
  return profile ? <AccountChip profile={profile} /> : null
}

async function SearchResults({
  client,
  query,
  page,
  tab,
  urlBase,
}: {
  client: ReturnType<typeof getSembleClient>
  query: string
  page: number
  tab: ReturnType<typeof resolveTab>
  urlBase: (extra: Record<string, string>) => string
}) {
  const isImages = tab.view === 'images'

  let result: Awaited<ReturnType<typeof performSearch>> | null = null
  let error: string | null = null
  try {
    // enrich:false → only the (fast) semantic call here; social proof streams per-result.
    result = await performSearch(client, {
      query,
      page,
      urlType: tab.urlType,
      limit: isImages ? IMAGE_LIMIT : PAGE_SIZE,
      enrich: false,
    })
  } catch (e) {
    error = e instanceof Error ? e.message : 'Search failed'
  }

  if (error) return <ErrorState message={error} />

  const imageResults = result?.results.filter((r) => r.imageUrl) ?? []
  const hasResults = isImages ? imageResults.length > 0 : (result?.results.length ?? 0) > 0
  if (!result || !hasResults) return <EmptyState query={query} />

  if (isImages) {
    return (
      <>
        <p className="text-xs mb-5" style={{ color: 'var(--color-muted)', fontFamily: 'var(--ff)' }}>
          About {result.totalCount.toLocaleString()} results
        </p>
        <ImageGrid results={imageResults} />
        <Pagination current={page} total={result.totalPages} hrefFor={(p) => urlBase({ page: String(p) })} />
      </>
    )
  }

  const items = result.results.map((r) => ({
    url: r.url,
    libraryCount: r.urlLibraryCount,
    publishedDate: r.publishedDate ?? '',
    node: (
      <ResultCard
        result={r}
        social={
          <Suspense fallback={null}>
            <SocialProof url={r.url} />
          </Suspense>
        }
      />
    ),
  }))

  return (
    <>
      <SortableResults items={items} totalCount={result.totalCount} />
      <Pagination current={page} total={result.totalPages} hrefFor={(p) => urlBase({ page: String(p) })} />
    </>
  )
}

async function CollectionsResults({
  query,
  page,
  apiKey,
  hrefFor,
}: {
  query: string
  page: number
  apiKey: string
  hrefFor: (page: number) => string
}) {
  const { collections, totalPages } = await searchCollectionsByText(apiKey, query, page)
  if (collections.length === 0) return <EmptyState query={query} />
  return (
    <>
      <p className="text-xs mb-5" style={{ color: 'var(--color-muted)', fontFamily: 'var(--ff)' }}>
        Collections matching “{query}”
      </p>
      <CollectionGrid collections={collections} />
      <Pagination current={page} total={totalPages} hrefFor={hrefFor} />
    </>
  )
}

function ResultsSkeleton({ images }: { images?: boolean }) {
  if (images) {
    return (
      <div className="image-grid">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ aspectRatio: '4 / 3', borderRadius: 12 }} />
        ))}
      </div>
    )
  }
  return (
    <>
      <div className="skeleton" style={{ width: 140, height: 11, borderRadius: 6, marginBottom: 20 }} />
      <div style={{ borderTop: '1px solid var(--color-border)' }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ borderBottom: '1px solid var(--color-border)', padding: '20px 0' }}>
            <div className="skeleton" style={{ width: `${[70, 80, 60, 75, 65, 78][i]}%`, height: 18, borderRadius: 6, marginBottom: 8 }} />
            <div className="skeleton" style={{ width: `${[180, 220, 160, 200, 190, 210][i]}px`, height: 11, borderRadius: 6, marginBottom: 8 }} />
            <div className="skeleton" style={{ width: '100%', height: 11, borderRadius: 6, marginBottom: 5 }} />
            <div className="skeleton" style={{ width: `${[85, 70, 90, 80, 75, 88][i]}%`, height: 11, borderRadius: 6 }} />
          </div>
        ))}
      </div>
    </>
  )
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="py-16">
      <h2 className="text-lg mb-2" style={{ fontFamily: 'var(--ff-display)', color: 'var(--color-text)' }}>
        Nothing found for &ldquo;{query}&rdquo;
      </h2>
      <p className="text-sm" style={{ color: 'var(--color-muted)', fontFamily: 'var(--ff)' }}>
        Try a different search or another filter.
      </p>
    </div>
  )
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="py-16">
      <h2 className="text-lg mb-1" style={{ fontFamily: 'var(--ff-display)', color: 'var(--color-text)' }}>
        Something went wrong
      </h2>
      <p className="text-sm" style={{ color: 'var(--color-muted)', fontFamily: 'var(--ff)' }}>
        {message}
      </p>
    </div>
  )
}
