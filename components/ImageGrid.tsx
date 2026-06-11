'use client'

import type { SearchResult } from '@/lib/search'

function domain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export default function ImageGrid({ results }: { results: SearchResult[] }) {
  return (
    <div className="image-grid">
      {results.map((r) => (
        <a
          key={r.url}
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
          className="image-cell"
          title={r.title || r.url}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={r.imageUrl}
            alt={r.title || ''}
            loading="lazy"
            onError={(e) => {
              const cell = (e.target as HTMLImageElement).closest('.image-cell') as HTMLElement | null
              if (cell) cell.style.display = 'none'
            }}
          />
          <span className="image-cell-caption">
            <span className="image-cell-title">{r.title || domain(r.url)}</span>
            <span className="image-cell-domain">{domain(r.url)}</span>
          </span>
        </a>
      ))}
    </div>
  )
}
