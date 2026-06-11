import type { UrlType } from './search'

export type TabKey =
  | 'all' | 'images' | 'collections' | 'articles' | 'videos'
  | 'research' | 'books' | 'social' | 'software'

export type Tab = {
  key: TabKey
  label: string
  urlType?: UrlType
  view: 'list' | 'images' | 'collections'
}

export const TABS: Tab[] = [
  { key: 'all', label: 'All', view: 'list' },
  { key: 'images', label: 'Images', view: 'images' },
  { key: 'collections', label: 'Collections', view: 'collections' },
  { key: 'articles', label: 'Articles', urlType: 'article', view: 'list' },
  { key: 'videos', label: 'Videos', urlType: 'video', view: 'list' },
  { key: 'research', label: 'Research', urlType: 'research', view: 'list' },
  { key: 'books', label: 'Books', urlType: 'book', view: 'list' },
  { key: 'social', label: 'Social', urlType: 'social', view: 'list' },
  { key: 'software', label: 'Software', urlType: 'software', view: 'list' },
]

export function resolveTab(key?: string): Tab {
  return TABS.find((t) => t.key === key) ?? TABS[0]
}
