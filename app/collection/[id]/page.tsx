import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getMyProfile } from '@/lib/account'
import { getCollectionPage } from '@/lib/collection'
import SiteHeader from '@/components/SiteHeader'
import ResultCard from '@/components/ResultCard'
import Pagination from '@/components/Pagination'

export const runtime = 'edge'

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ page?: string }>
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const [cookieStore, { id }, sp] = await Promise.all([cookies(), params, searchParams])
  const apiKey = cookieStore.get('semble_key')?.value
  if (!apiKey) redirect('/')

  const page = parseInt(sp.page ?? '1', 10) || 1
  const [me, data] = await Promise.all([getMyProfile(apiKey), getCollectionPage(apiKey, id, page)])

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>
      <SiteHeader profile={me} />

      <main className="max-w-6xl mx-auto w-full px-5 py-8 flex-1">
        {!data ? (
          <div className="py-16">
            <h1 className="text-lg mb-1" style={{ fontFamily: 'var(--ff-display)', color: 'var(--color-text)' }}>
              Collection not found
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              It may be private or no longer exist.
            </p>
          </div>
        ) : (
          <div style={{ maxWidth: 680 }}>
            <div className="mb-6">
              <h1 className="text-2xl mb-1" style={{ fontFamily: 'var(--ff-display)', color: 'var(--color-text)' }}>
                {data.name}
              </h1>
              {data.description && (
                <p className="text-sm mb-2" style={{ color: 'var(--color-text)' }}>{data.description}</p>
              )}
              <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                {data.cardCount.toLocaleString()} {data.cardCount === 1 ? 'card' : 'cards'} · by{' '}
                <Link href={`/profile/${data.authorHandle}`} style={{ color: 'var(--color-link)' }}>
                  @{data.authorHandle.split('.')[0]}
                </Link>
              </p>
            </div>

            {data.cards.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>This collection is empty.</p>
            ) : (
              <div className="flex flex-col" style={{ borderTop: '1px solid var(--color-border)' }}>
                {data.cards.map((card) => (
                  <div key={card.url} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <ResultCard result={card} />
                  </div>
                ))}
              </div>
            )}

            <Pagination
              current={data.page}
              total={data.totalPages}
              hrefFor={(p) => `/collection/${id}?page=${p}`}
            />
          </div>
        )}
      </main>
    </div>
  )
}
