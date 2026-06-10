import Link from 'next/link'

type Props = {
  size?: 'sm' | 'lg'
}

export default function Logo({ size = 'lg' }: Props) {
  if (size === 'sm') {
    return (
      <Link href="/" className="shrink-0 opacity-90 hover:opacity-100 transition-opacity">
        {/* SVG viewBox is 32×43 — maintain ratio at small size */}
        <img src="/semble-logo.svg" alt="Semble" width={26} height={35} />
      </Link>
    )
  }

  return (
    <Link href="/" className="flex flex-col items-center gap-4 no-underline group">
      <img
        src="/semble-logo.svg"
        alt="Semble"
        width={56}
        height={75}
        className="select-none group-hover:opacity-90 transition-opacity"
      />
      <span
        className="text-[2.4rem] leading-none tracking-[-0.02em] text-[var(--color-text)]"
        style={{ fontFamily: 'var(--ff-display)', fontWeight: 400 }}
      >
        Semble
      </span>
    </Link>
  )
}
