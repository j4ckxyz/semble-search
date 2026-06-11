import Link from 'next/link'
import type { CollectionSummary } from '@/lib/profile'

export default function CollectionGrid({ collections }: { collections: CollectionSummary[] }) {
  return (
    <div className="collection-grid">
      {collections.map((c) => (
        <div key={c.id} className="collection-card">
          <Link href={`/collection/${c.id}`} className="collection-card-name">
            {c.name}
          </Link>
          {c.description && <span className="collection-card-desc">{c.description}</span>}
          <span className="collection-card-meta">
            {c.cardCount.toLocaleString()} {c.cardCount === 1 ? 'card' : 'cards'}
            {c.accessType === 'OPEN' && ' · open'}
          </span>
          <Link href={`/profile/${c.authorHandle}`} className="collection-card-author">
            @{c.authorHandle.split('.')[0]}
          </Link>
        </div>
      ))}
    </div>
  )
}
