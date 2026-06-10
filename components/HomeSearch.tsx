'use client'

import { useRef } from 'react'
import Logo from './Logo'

export default function HomeSearch() {
  const inputRef = useRef<HTMLInputElement>(null)

  function exploreNetwork() {
    const q = inputRef.current?.value.trim()
    if (!q) { inputRef.current?.focus(); return }
    window.location.href = `/search?q=${encodeURIComponent(q)}&scope=all`
  }

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-[560px]">
      <Logo size="lg" />

      <form action="/search" method="GET" className="flex flex-col gap-4 w-full">
        <input type="hidden" name="scope" value="following" />

        <input
          ref={inputRef}
          name="q"
          type="search"
          placeholder="Search what your people have saved"
          autoFocus
          required
          className="search-input search-input-home"
        />

        <div className="flex flex-wrap gap-3 justify-center">
          <button type="submit" className="btn-primary justify-center">
            Search my network
          </button>
          <button type="button" onClick={exploreNetwork} className="btn-secondary justify-center">
            Explore all Semble
          </button>
        </div>
      </form>
    </div>
  )
}
