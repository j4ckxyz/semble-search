import Link from 'next/link'

function items(current: number, total: number): (number | 'dots')[] {
  if (total <= 9) return Array.from({ length: total }, (_, i) => i + 1)
  const out: (number | 'dots')[] = [1]
  const lo = Math.max(2, current - 2)
  const hi = Math.min(total - 1, current + 2)
  if (lo > 2) out.push('dots')
  for (let i = lo; i <= hi; i++) out.push(i)
  if (hi < total - 1) out.push('dots')
  out.push(total)
  return out
}

export default function Pagination({
  current,
  total,
  hrefFor,
}: {
  current: number
  total: number
  hrefFor: (page: number) => string
}) {
  if (total <= 1) return null
  return (
    <nav className="flex items-center gap-0.5 mt-10 mb-6 flex-wrap" aria-label="Pagination">
      {items(current, total).map((item, i) =>
        item === 'dots' ? (
          <span key={`dots-${i}`} className="page-num" style={{ color: 'var(--color-muted)', pointerEvents: 'none' }}>
            …
          </span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            className={`page-num ${item === current ? 'page-num-active' : ''}`}
            aria-current={item === current ? 'page' : undefined}
          >
            {item}
          </Link>
        )
      )}
    </nav>
  )
}
