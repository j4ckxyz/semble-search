import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getMyProfile } from '@/lib/account'
import { getLinkPage } from '@/lib/link'
import SiteHeader from '@/components/SiteHeader'
import CollectionGrid from '@/components/CollectionGrid'
import SaveButton from '@/components/SaveButton'

export const runtime = 'edge'

type Props = { searchParams: Promise<{ url?: string }> }

function domain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export default async function LinkPage({ searchParams }: Props) {
  const [cookieStore, sp] = await Promise.all([cookies(), searchParams])
  const apiKey = cookieStore.get('semble_key')?.value
  if (!apiKey) redirect('/')

  const url = sp.url?.trim()
  if (!url) redirect('/')

  const [me, data] = await Promise.all([getMyProfile(apiKey), getLinkPage(apiKey, url)])

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>
      <SiteHeader profile={me} />

      <main className="max-w-6xl mx-auto w-full px-5 py-8 flex-1">
        <div style={{ maxWidth: 680 }}>
          {!data ? (
            <div className="py-16">
              <h1 className="text-lg mb-1" style={{ fontFamily: 'var(--ff-display)', color: 'var(--color-text)' }}>
                Couldn’t load this link
              </h1>
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm" style={{ color: 'var(--color-link)' }}>
                {url} ↗
              </a>
            </div>
          ) : (
            <>
              {/* Link header */}
              <div className="flex gap-4 mb-6">
                {data.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={data.imageUrl} alt="" className="link-hero-img" width={120} height={84} style={{ width: 120, height: 84 }} />
                )}
                <div className="min-w-0">
                  <p className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>{domain(url)}</p>
                  <h1 className="text-xl mb-1" style={{ fontFamily: 'var(--ff-display)', color: 'var(--color-text)', lineHeight: 1.3 }}>
                    <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-link)' }}>
                      {data.title || url}
                    </a>
                  </h1>
                  {data.description && (
                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{data.description}</p>
                  )}
                  <div className="result-meta mt-2">
                    <span>{data.libraryCount.toLocaleString()} {data.libraryCount === 1 ? 'save' : 'saves'}</span>
                    <SaveButton url={url} initialSaved={false} />
                  </div>
                </div>
              </div>

              {/* Saved by */}
              <section className="mb-10">
                <h2 className="section-title">Saved by</h2>
                {data.savers.length === 0 ? (
                  <p className="text-sm" style={{ color: 'var(--color-muted)' }}>No saves yet.</p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {data.savers.map((s) => (
                      <Link key={s.id} href={`/profile/${s.handle}`} className="saver-row">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={s.avatarUrl ?? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(s.name)}&size=48`}
                          alt=""
                          width={32}
                          height={32}
                          className="account-avatar"
                          style={{ width: 32, height: 32 }}
                        />
                        <span className="min-w-0">
                          <span className="saver-name">{s.name || s.handle}</span>
                          <span className="saver-handle">@{s.handle}</span>
                        </span>
                        {s.isFollowing && <span className="profile-badge ml-auto">Following</span>}
                        {!s.isFollowing && s.followsYou && <span className="profile-badge ml-auto">Follows you</span>}
                      </Link>
                    ))}
                  </div>
                )}
              </section>

              {/* In collections */}
              {data.collections.length > 0 && (
                <section>
                  <h2 className="section-title">In collections</h2>
                  <CollectionGrid collections={data.collections} />
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
