import Link from 'next/link'
import { TABS, type TabKey } from '@/lib/tabs'

function Icon({ tab }: { tab: TabKey }) {
  const p = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  switch (tab) {
    case 'all':
      return (
        <svg {...p}>
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      )
    case 'images':
      return (
        <svg {...p}>
          <rect x="3" y="3" width="18" height="18" rx="2.5" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      )
    case 'collections':
      return (
        <svg {...p}>
          <rect x="3" y="4" width="18" height="6" rx="1.5" />
          <rect x="3" y="14" width="18" height="6" rx="1.5" />
        </svg>
      )
    case 'videos':
      return (
        <svg {...p}>
          <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
          <path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'articles':
      return (
        <svg {...p}>
          <path d="M5 3h11l3 3v15H5z" />
          <line x1="8" y1="9" x2="15" y2="9" />
          <line x1="8" y1="13" x2="15" y2="13" />
          <line x1="8" y1="17" x2="12" y2="17" />
        </svg>
      )
    case 'research':
      return (
        <svg {...p}>
          <path d="M9 3h6" />
          <path d="M10 3v5L5.5 18a2 2 0 0 0 1.8 3h9.4a2 2 0 0 0 1.8-3L14 8V3" />
          <line x1="8" y1="14" x2="16" y2="14" />
        </svg>
      )
    case 'books':
      return (
        <svg {...p}>
          <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
          <line x1="4" y1="19" x2="19" y2="19" />
        </svg>
      )
    case 'social':
      return (
        <svg {...p}>
          <path d="M21 11.5a8.38 8.38 0 0 1-9 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.2A8.38 8.38 0 0 1 4 11.5 8.5 8.5 0 0 1 12.5 3 8.38 8.38 0 0 1 21 11.5z" />
        </svg>
      )
    case 'software':
      return (
        <svg {...p}>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      )
  }
}

export default function TabBar({ q, current }: { q: string; current: TabKey }) {
  return (
    <div className="flex gap-5 sm:gap-6 overflow-x-auto" role="tablist" aria-label="Search filters">
      {TABS.map((t) => {
        const active = current === t.key
        const params = new URLSearchParams({ q, tab: t.key })
        return (
          <Link
            key={t.key}
            href={`/search?${params.toString()}`}
            className={`search-tab ${active ? 'search-tab-active' : ''}`}
            role="tab"
            aria-selected={active}
          >
            <Icon tab={t.key} />
            {t.label}
          </Link>
        )
      })}
    </div>
  )
}
