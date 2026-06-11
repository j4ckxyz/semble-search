'use client'

import { useSyncExternalStore } from 'react'
import type { TabKey } from '@/lib/tabs'
import { clientPhrase, DEFAULT_PLACEHOLDER } from '@/lib/placeholders'

const noopSubscribe = () => () => {}

type Props = {
  defaultValue?: string
  tab?: TabKey
}

export default function SearchBar({ defaultValue, tab }: Props) {
  // Server + first hydration render use the stable default to avoid a mismatch;
  // after mount it swaps to a random fun phrase.
  const placeholder = useSyncExternalStore(noopSubscribe, clientPhrase, () => DEFAULT_PLACEHOLDER)

  return (
    <form action="/search" method="GET" className="flex-1 min-w-0 max-w-xl">
      {tab && tab !== 'all' && <input type="hidden" name="tab" value={tab} />}
      <input
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label="Search Semble"
        required
        className="search-input search-input-sm"
      />
    </form>
  )
}
