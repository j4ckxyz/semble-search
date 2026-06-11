'use client'

import { useSyncExternalStore } from 'react'
import Logo from './Logo'
import { clientPhrase, DEFAULT_PLACEHOLDER } from '@/lib/placeholders'

const noopSubscribe = () => () => {}

export default function HomeSearch() {
  const placeholder = useSyncExternalStore(noopSubscribe, clientPhrase, () => DEFAULT_PLACEHOLDER)

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-[560px]">
      <Logo size="lg" />

      <form action="/search" method="GET" className="flex flex-col gap-4 w-full">
        <input
          name="q"
          type="search"
          placeholder={placeholder}
          aria-label="Search Semble"
          autoFocus
          required
          className="search-input search-input-home"
        />

        <div className="flex justify-center">
          <button type="submit" className="btn-primary justify-center">
            Search Semble
          </button>
        </div>
      </form>
    </div>
  )
}
