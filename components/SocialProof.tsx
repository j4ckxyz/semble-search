import { cookies } from 'next/headers'
import Link from 'next/link'
import { getSembleClient } from '@/lib/semble'
import { toFollowedSavers } from '@/lib/search'

/**
 * Async server component: fetches who saved a URL and shows the people you follow.
 * Rendered inside a <Suspense> per result so it streams in AFTER the main result
 * list has already painted — the page no longer blocks on 10 enrichment calls.
 */
export default async function SocialProof({ url }: { url: string }) {
  const apiKey = (await cookies()).get('semble_key')?.value
  if (!apiKey) return null

  let savers: { id: string; name: string; handle: string; avatarUrl?: string; isFollowing?: boolean }[] = []
  try {
    const res = await getSembleClient(apiKey).cards.librariesForUrl({ query: { url, limit: 20 } })
    if (res.status === 200) savers = res.body.libraries.map((l) => l.user)
  } catch {
    return null
  }

  const followed = toFollowedSavers(savers)
  if (followed.length === 0) return null

  const shown = followed.slice(0, 3)
  const extra = followed.length - shown.length

  return (
    <div className="result-social">
      <div className="flex -space-x-1 shrink-0">
        {shown.map((s) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.id}
            src={s.avatarUrl ?? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(s.name)}&size=22`}
            alt={s.name}
            width={22}
            height={22}
            loading="lazy"
            decoding="async"
            className="rounded-full border-2 bg-[var(--color-surface)]"
            style={{ borderColor: 'var(--color-bg)' }}
          />
        ))}
      </div>
      <span className="result-social-text">
        {shown.map((s, i) => (
          <span key={s.id}>
            {i > 0 && <span style={{ color: 'var(--color-muted)' }}>, </span>}
            <Link href={`/profile/${s.handle}`}>@{s.handle.split('.')[0]}</Link>
          </span>
        ))}
        {extra > 0 && <span style={{ color: 'var(--color-muted)', fontWeight: 400 }}> +{extra}</span>}
        <span style={{ color: 'var(--color-muted)', fontWeight: 400 }}> saved this</span>
      </span>
    </div>
  )
}
