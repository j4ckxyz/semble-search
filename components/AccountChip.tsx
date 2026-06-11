'use client'

import { useState } from 'react'
import Link from 'next/link'
import { logoutAction } from '@/app/actions'
import type { Profile } from '@/lib/account'

function avatarFor(p: Profile) {
  return (
    p.avatarUrl ??
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(p.name || p.handle)}&size=64`
  )
}

export default function AccountChip({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="account-chip"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account: @${profile.handle}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={avatarFor(profile)} alt="" width={26} height={26} className="account-avatar" />
        <span>@{profile.handle}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="settings-panel absolute right-0 top-12 z-50 w-72 p-3 flex flex-col gap-3" role="menu">
            {/* Identity */}
            <div className="flex items-center gap-3 px-1 pt-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={avatarFor(profile)} alt="" width={44} height={44} className="account-avatar" />
              <div className="min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>
                  {profile.name || profile.handle}
                </p>
                <p className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>
                  @{profile.handle}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-5 px-1">
              <span className="account-stat">
                <strong>{(profile.urlCardCount ?? 0).toLocaleString()}</strong> saved
              </span>
              <span className="account-stat">
                <strong>{(profile.followingCount ?? 0).toLocaleString()}</strong> following
              </span>
              <span className="account-stat">
                <strong>{(profile.collectionCount ?? 0).toLocaleString()}</strong> collections
              </span>
            </div>

            <hr className="divider" />

            <div className="flex flex-col">
              <Link href={`/profile/${profile.handle}`} className="menu-item" role="menuitem" onClick={() => setOpen(false)}>
                My profile &amp; collections
              </Link>
              <a
                href={`https://semble.so/profile/${profile.handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="menu-item"
                role="menuitem"
              >
                Open on Semble ↗
              </a>
              <form action={logoutAction}>
                <button type="submit" className="menu-item" role="menuitem">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
