'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import type { SearchResult } from '@/lib/search'
import SaveButton from './SaveButton'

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

export default function ResultCard({ result, social }: { result: SearchResult; social?: ReactNode }) {
  const domain = getDomain(result.url)
  const breadcrumb = getBreadcrumb(result.url)
  const title = result.title || result.url

  return (
    <article className="result-card">
      {/* Social proof streams in here (may render nothing) */}
      {social}

      {/* Title */}
      <a href={result.url} target="_blank" rel="noopener noreferrer" className="result-title">
        {title}
      </a>

      {/* Breadcrumb / URL */}
      <div className="result-breadcrumb" style={{ marginTop: 3 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://icons.duckduckgo.com/ip3/${domain}.ico`}
          alt=""
          width={14}
          height={14}
          loading="lazy"
          decoding="async"
          className="rounded-[2px] opacity-70 shrink-0"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
        />
        <span className="truncate">{breadcrumb}</span>
      </div>

      {/* Description */}
      {result.description && <p className="result-description">{result.description}</p>}

      {/* Metadata */}
      <div className="result-meta">
        <Link href={`/link?url=${encodeURIComponent(result.url)}`} className="result-meta-link">
          {result.urlLibraryCount.toLocaleString()} {result.urlLibraryCount === 1 ? 'save' : 'saves'}
        </Link>
        {result.urlConnectionCount ? (
          <span>{result.urlConnectionCount.toLocaleString()} connections</span>
        ) : null}
        {result.type && <span className="capitalize">{result.type}</span>}
        <SaveButton url={result.url} initialSaved={!!result.urlInLibrary} />
      </div>
    </article>
  )
}
