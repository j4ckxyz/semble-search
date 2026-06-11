'use client'

import { useState, useMemo, type ReactNode } from 'react'

export type SortableItem = {
  url: string
  libraryCount: number
  publishedDate: string
  node: ReactNode
}

type Sort = 'relevance' | 'saves' | 'newest'

const SORTS: { key: Sort; label: string }[] = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'saves', label: 'Most saved' },
  { key: 'newest', label: 'Newest' },
]

/** Sorts the current page of results in-browser — instant, no round-trip. */
export default function SortableResults({ items, totalCount }: { items: SortableItem[]; totalCount: number }) {
  const [sort, setSort] = useState<Sort>('relevance')

  const ordered = useMemo(() => {
    if (sort === 'relevance') return items
    const a = [...items]
    if (sort === 'saves') a.sort((x, y) => y.libraryCount - x.libraryCount)
    else a.sort((x, y) => (y.publishedDate || '').localeCompare(x.publishedDate || ''))
    return a
  }, [items, sort])

  return (
    <>
      <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
        <p className="text-xs" style={{ color: 'var(--color-muted)', fontFamily: 'var(--ff)' }}>
          About {totalCount.toLocaleString()} results
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs" style={{ color: 'var(--color-muted)' }}>Sort</span>
          {SORTS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSort(s.key)}
              className={`sort-link ${sort === s.key ? 'sort-link-active' : ''}`}
              aria-pressed={sort === s.key}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col" style={{ borderTop: '1px solid var(--color-border)' }}>
        {ordered.map((it) => (
          <div key={it.url} style={{ borderBottom: '1px solid var(--color-border)' }}>
            {it.node}
          </div>
        ))}
      </div>
    </>
  )
}
