'use client'

import { useState } from 'react'

type Settings = {
  fontFamily: 'fira' | 'figtree' | 'vollkorn' | 'libre' | 'worksans' | 'system' | 'courier'
  fontSize: 'sm' | 'md' | 'lg'
}

const FONT_OPTIONS: { value: Settings['fontFamily']; label: string; stack: string; specimen: string }[] = [
  { value: 'fira',     label: 'Fira Sans',           stack: 'var(--font-fira), system-ui, sans-serif',       specimen: 'Aa' },
  { value: 'figtree',  label: 'Figtree',            stack: 'var(--font-figtree), system-ui, sans-serif',    specimen: 'Aa' },
  { value: 'vollkorn', label: 'Vollkorn',            stack: 'var(--font-vollkorn), Georgia, serif',          specimen: 'Aa' },
  { value: 'libre',    label: 'Libre Baskerville',   stack: 'var(--font-libre), Georgia, serif',             specimen: 'Aa' },
  { value: 'worksans', label: 'Work Sans',           stack: 'var(--font-work), system-ui, sans-serif',       specimen: 'Aa' },
  { value: 'system',   label: 'System',              stack: 'system-ui, -apple-system, sans-serif',          specimen: 'Aa' },
  { value: 'courier',  label: 'Courier',             stack: "'Courier New', Courier, monospace",             specimen: 'Aa' },
]

const SIZE_OPTIONS: { value: Settings['fontSize']; label: string; px: string }[] = [
  { value: 'sm', label: 'S', px: '14px' },
  { value: 'md', label: 'M', px: '16px' },
  { value: 'lg', label: 'L', px: '18px' },
]

const DEFAULT_SETTINGS: Settings = { fontFamily: 'fira', fontSize: 'md' }

function applySettings(s: Settings) {
  const font = FONT_OPTIONS.find((f) => f.value === s.fontFamily)
  const size = SIZE_OPTIONS.find((sz) => sz.value === s.fontSize)
  if (font) document.documentElement.style.setProperty('--ff', font.stack)
  if (size) document.documentElement.style.setProperty('--fs-base', size.px)
  localStorage.setItem('semble-settings', JSON.stringify(s))
}

function readSettings(): Settings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem('semble-settings') || '{}') }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export default function SettingsPanel() {
  const [open, setOpen] = useState(false)
  // Panel content is hidden until opened, so reading settings lazily on the client
  // can't cause a hydration mismatch — and avoids a setState-in-effect.
  const [settings, setSettings] = useState<Settings>(readSettings)

  function update(patch: Partial<Settings>) {
    const next = { ...settings, ...patch }
    setSettings(next)
    applySettings(next)
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Appearance settings"
        aria-expanded={open}
        className="icon-btn p-2 rounded-md text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface)] transition-colors"
      >
        <GearIcon />
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

          {/* Panel */}
          <div className="settings-panel absolute right-0 top-10 z-50 w-56 p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--color-muted)]">
                Appearance
              </span>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors text-xl leading-none"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {/* Body font */}
            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-[var(--color-muted)] mb-1">
                Body font
              </span>
              {FONT_OPTIONS.map((f) => {
                const active = settings.fontFamily === f.value
                return (
                  <button
                    key={f.value}
                    onClick={() => update({ fontFamily: f.value })}
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-md text-left transition-colors"
                    style={{
                      background: active ? 'var(--color-accent-dim)' : 'transparent',
                      color: active ? 'var(--color-accent-strong)' : 'var(--color-text)',
                    }}
                  >
                    <span
                      className="text-base leading-none w-6 shrink-0 text-center"
                      style={{ fontFamily: f.stack }}
                    >
                      {f.specimen}
                    </span>
                    <span
                      className="text-sm"
                      style={{
                        fontFamily: f.stack,
                        fontWeight: active ? 500 : 400,
                      }}
                    >
                      {f.label}
                    </span>
                  </button>
                )
              })}
            </div>

            <hr className="divider" />

            {/* Size */}
            <div className="flex flex-col gap-2">
              <span className="text-[11px] text-[var(--color-muted)]">
                Size
              </span>
              <div className="flex gap-1.5">
                {SIZE_OPTIONS.map((sz) => {
                  const active = settings.fontSize === sz.value
                  return (
                    <button
                      key={sz.value}
                      onClick={() => update({ fontSize: sz.value })}
                      className="flex-1 py-2.5 rounded-md text-sm font-medium transition-colors border"
                      style={{
                        background: active ? 'var(--color-accent-dim)' : 'transparent',
                        color: active ? 'var(--color-accent-strong)' : 'var(--color-muted)',
                        borderColor: active ? 'var(--color-accent-strong)' : 'var(--color-border)',
                      }}
                    >
                      {sz.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <p className="text-[10px] text-[var(--color-muted)] leading-relaxed">
              Titles always use Vollkorn.<br />Body font applies to descriptions, labels, and inputs.
            </p>
          </div>
        </>
      )}
    </>
  )
}

function GearIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}
