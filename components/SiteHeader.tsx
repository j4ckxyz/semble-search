import Logo from './Logo'
import SearchBar from './SearchBar'
import ThemeToggle from './ThemeToggle'
import SettingsPanel from './SettingsPanel'
import AccountChip from './AccountChip'
import type { Profile } from '@/lib/account'

/** Shared top bar for the non-search pages (profile, collection, link). */
export default function SiteHeader({ profile, query }: { profile: Profile | null; query?: string }) {
  return (
    <header
      className="sticky top-0 z-30"
      style={{ background: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)' }}
    >
      <div className="max-w-6xl mx-auto px-5 py-3 flex items-center gap-3 sm:gap-4">
        <Logo size="sm" />
        <SearchBar defaultValue={query} />
        <div className="flex items-center gap-1 shrink-0 relative">
          <ThemeToggle />
          <SettingsPanel />
          {profile && <AccountChip profile={profile} />}
        </div>
      </div>
    </header>
  )
}
