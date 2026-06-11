import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getMyProfile } from '@/lib/account'
import { getProfilePage } from '@/lib/profile'
import SiteHeader from '@/components/SiteHeader'
import ResultCard from '@/components/ResultCard'
import CollectionGrid from '@/components/CollectionGrid'

export const runtime = 'edge'

type Props = { params: Promise<{ handle: string }> }

export default async function ProfilePage({ params }: Props) {
  const [cookieStore, { handle: rawHandle }] = await Promise.all([cookies(), params])
  const apiKey = cookieStore.get('semble_key')?.value
  if (!apiKey) redirect('/')

  const handle = decodeURIComponent(rawHandle)
  const [me, data] = await Promise.all([getMyProfile(apiKey), getProfilePage(apiKey, handle)])

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>
      <SiteHeader profile={me} />

      <main className="max-w-6xl mx-auto w-full px-5 py-8 flex-1">
        {!data ? (
          <div className="py-16">
            <h1 className="text-lg mb-1" style={{ fontFamily: 'var(--ff-display)', color: 'var(--color-text)' }}>
              Profile not found
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              No Semble user matches @{handle}.
            </p>
          </div>
        ) : (
          <>
            {/* Identity */}
            <div className="flex items-start gap-4 mb-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.profile.avatarUrl ?? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.profile.name || data.profile.handle)}&size=96`}
                alt=""
                width={72}
                height={72}
                className="account-avatar"
                style={{ width: 72, height: 72, borderRadius: 14 }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl" style={{ fontFamily: 'var(--ff-display)', color: 'var(--color-text)' }}>
                    {data.profile.name || data.profile.handle}
                  </h1>
                  {data.profile.followsYou && <span className="profile-badge">Follows you</span>}
                  {data.profile.isFollowing && <span className="profile-badge">Following</span>}
                </div>
                <a
                  href={`https://semble.so/profile/${data.profile.handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm"
                  style={{ color: 'var(--color-muted)' }}
                >
                  @{data.profile.handle} ↗
                </a>
                {data.profile.description && (
                  <p className="text-sm mt-2 max-w-2xl" style={{ color: 'var(--color-text)' }}>
                    {data.profile.description}
                  </p>
                )}
                <div className="flex gap-5 mt-3">
                  <span className="account-stat"><strong>{(data.profile.urlCardCount ?? 0).toLocaleString()}</strong> saved</span>
                  <span className="account-stat"><strong>{(data.profile.collectionCount ?? 0).toLocaleString()}</strong> collections</span>
                  <span className="account-stat"><strong>{(data.profile.followerCount ?? 0).toLocaleString()}</strong> followers</span>
                  <span className="account-stat"><strong>{(data.profile.followingCount ?? 0).toLocaleString()}</strong> following</span>
                </div>
              </div>
            </div>

            {/* Collections */}
            {data.collections.length > 0 && (
              <section className="mb-10">
                <h2 className="section-title">Collections</h2>
                <CollectionGrid collections={data.collections} />
              </section>
            )}

            {/* Recent saves */}
            <section>
              <h2 className="section-title">Recently saved</h2>
              {data.recentCards.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--color-muted)' }}>Nothing saved yet.</p>
              ) : (
                <div className="flex flex-col" style={{ borderTop: '1px solid var(--color-border)', maxWidth: 680 }}>
                  {data.recentCards.map((card) => (
                    <div key={card.url} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <ResultCard result={card} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}
