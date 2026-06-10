'use client'

import type { SearchResult, FollowedSaver } from '@/lib/search'

function getDomain(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url }
}

function getBreadcrumb(url: string) {
  try {
    const u = new URL(url)
    const parts = [u.hostname.replace(/^www\./, ''), ...u.pathname.split('/').filter(Boolean)]
    return parts.slice(0, 3).join(' › ')
  } catch { return url }
}

export default function ResultCard({ result }: { result: SearchResult }) {
  const domain = getDomain(result.url)
  const breadcrumb = getBreadcrumb(result.url)
  const title = result.title || result.url

  return (
    <article className="result-card">

      {/* ── Social proof: first-class when present ───────────────────────── */}
      {result.hasFollowedSavers ? (
        <SocialProof savers={result.followedSavers} />
      ) : (
        /* Breadcrumb shown at top only when no social proof */
        <div className="result-breadcrumb">
          <img
            src={`https://icons.duckduckgo.com/ip3/${domain}.ico`}
            alt=""
            width={14}
            height={14}
            className="rounded-[2px] opacity-70 shrink-0"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
          <span className="truncate">{breadcrumb}</span>
        </div>
      )}

      {/* ── Title ────────────────────────────────────────────────────────── */}
      <a
        href={result.url}
        target="_blank"
        rel="noopener noreferrer"
        className="result-title"
        style={{ marginTop: result.hasFollowedSavers ? '4px' : '2px', display: 'block' }}
      >
        {title}
      </a>

      {/* Breadcrumb below title when social proof took the top slot */}
      {result.hasFollowedSavers && (
        <div className="result-breadcrumb" style={{ marginTop: '3px' }}>
          <img
            src={`https://icons.duckduckgo.com/ip3/${domain}.ico`}
            alt=""
            width={14}
            height={14}
            className="rounded-[2px] opacity-70 shrink-0"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
          <span className="truncate">{breadcrumb}</span>
        </div>
      )}

      {/* ── Description ──────────────────────────────────────────────────── */}
      {result.description && (
        <p className="result-description">{result.description}</p>
      )}

      {/* ── Metadata ─────────────────────────────────────────────────────── */}
      <div className="result-meta">
        <span>
          {result.urlLibraryCount.toLocaleString()} {result.urlLibraryCount === 1 ? 'save' : 'saves'}
        </span>
        {result.urlConnectionCount ? (
          <span>{result.urlConnectionCount.toLocaleString()} connections</span>
        ) : null}
        {result.urlInLibrary && (
          <span className="result-in-library">✓ In your library</span>
        )}
      </div>

    </article>
  )
}

function SocialProof({ savers }: { savers: FollowedSaver[] }) {
  const shown = savers.slice(0, 3)
  const extra = savers.length - shown.length

  return (
    <div className="result-social">
      {/* Stacked avatars */}
      <div className="flex -space-x-1 shrink-0">
        {shown.map((s) => (
          <img
            key={s.id}
            src={s.avatarUrl ?? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(s.name)}&size=22`}
            alt={s.name}
            width={22}
            height={22}
            className="rounded-full border-2 border-[var(--color-bg)] bg-[var(--color-surface)]"
            title={`@${s.handle}`}
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        ))}
      </div>

      {/* Names */}
      <span className="result-social-text">
        {shown.map((s, i) => (
          <span key={s.id}>
            {i > 0 && <span style={{ color: 'var(--color-muted)' }}>, </span>}
            <a
              href={`https://semble.so/profile/${s.handle}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              @{s.handle.split('.')[0]}
            </a>
          </span>
        ))}
        {extra > 0 && (
          <span style={{ color: 'var(--color-muted)', fontWeight: 400 }}> +{extra}</span>
        )}
        <span style={{ color: 'var(--color-muted)', fontWeight: 400 }}> saved this</span>
      </span>
    </div>
  )
}
