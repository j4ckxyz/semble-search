'use client'

import { useSyncExternalStore } from 'react'

type Theme = 'light' | 'dark'

function getStoredTheme(): Theme | null {
  try {
    const s = JSON.parse(localStorage.getItem('semble-settings') || '{}')
    return s.theme === 'light' || s.theme === 'dark' ? s.theme : null
  } catch {
    return null
  }
}

function getEffectiveTheme(): Theme {
  return getStoredTheme() ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
  try {
    const s = JSON.parse(localStorage.getItem('semble-settings') || '{}')
    localStorage.setItem('semble-settings', JSON.stringify({ ...s, theme }))
  } catch {}
}

// Minimal external store so the toggle re-renders on change without setState-in-effect.
const listeners = new Set<() => void>()
function emit() {
  listeners.forEach((l) => l())
}
function subscribe(cb: () => void) {
  listeners.add(cb)
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const onSystemChange = () => {
    if (!getStoredTheme()) emit()
  }
  mq.addEventListener('change', onSystemChange)
  return () => {
    listeners.delete(cb)
    mq.removeEventListener('change', onSystemChange)
  }
}

export default function ThemeToggle() {
  // null on the server / first hydration render → render a placeholder, no mismatch.
  const theme = useSyncExternalStore<Theme | null>(subscribe, getEffectiveTheme, () => null)

  if (theme === null) {
    return <span className="icon-btn" style={{ width: 33, height: 33 }} aria-hidden />
  }

  function toggle() {
    applyTheme(theme === 'dark' ? 'light' : 'dark')
    emit()
  }

  return (
    <button
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className="icon-btn p-2 rounded-md transition-colors"
      style={{ color: 'var(--color-muted)' }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = 'var(--color-text)'
        e.currentTarget.style.background = 'var(--color-surface)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = 'var(--color-muted)'
        e.currentTarget.style.background = 'transparent'
      }}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}

function SunIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="4" />
      <line x1="12" y1="20" x2="12" y2="22" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="2" y1="12" x2="4" y2="12" />
      <line x1="20" y1="12" x2="22" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}
