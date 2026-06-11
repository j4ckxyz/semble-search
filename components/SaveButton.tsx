'use client'

import { useState, useTransition } from 'react'
import { saveUrlAction, getMyCollectionsAction, createCollectionAction } from '@/app/actions'

type Collection = { id: string; name: string; cardCount: number }

export default function SaveButton({ url, initialSaved }: { url: string; initialSaved: boolean }) {
  const [saved, setSaved] = useState(initialSaved)
  const [savedTo, setSavedTo] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [collections, setCollections] = useState<Collection[] | null>(null)
  const [newName, setNewName] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [pending, startTransition] = useTransition()

  function toggleMenu() {
    const next = !open
    setOpen(next)
    if (next && collections === null) {
      startTransition(async () => setCollections(await getMyCollectionsAction()))
    }
  }

  function save(collectionIds?: string[], label?: string) {
    startTransition(async () => {
      const res = await saveUrlAction(url, collectionIds)
      if (res.ok) {
        setSaved(true)
        setSavedTo(label ?? null)
        setOpen(false)
      }
    })
  }

  function createAndSave() {
    const name = newName.trim()
    if (!name) return
    startTransition(async () => {
      const created = await createCollectionAction(name)
      if (created.ok && created.id) {
        const res = await saveUrlAction(url, [created.id])
        if (res.ok) {
          setSaved(true)
          setSavedTo(name)
          setOpen(false)
          setNewName('')
          setShowNew(false)
        }
      }
    })
  }

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        className={saved ? 'result-saved' : 'result-save'}
        onClick={toggleMenu}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {saved ? `✓ Saved${savedTo ? ` to ${savedTo}` : ''}` : '+ Save'}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="settings-panel absolute left-0 top-full mt-1 z-50 w-60 p-2 flex flex-col" role="menu">
            <button className="menu-item" onClick={() => save(undefined, undefined)} disabled={pending}>
              {saved ? '✓ In your library' : 'Save to library'}
            </button>

            <hr className="divider my-1" />
            <p className="px-2.5 py-1 text-[11px]" style={{ color: 'var(--color-muted)' }}>
              Add to collection
            </p>

            <div className="flex flex-col max-h-44 overflow-y-auto">
              {collections === null ? (
                <p className="px-2.5 py-1.5 text-xs" style={{ color: 'var(--color-muted)' }}>Loading…</p>
              ) : collections.length === 0 ? (
                <p className="px-2.5 py-1.5 text-xs" style={{ color: 'var(--color-muted)' }}>No collections yet</p>
              ) : (
                collections.map((c) => (
                  <button
                    key={c.id}
                    className="menu-item justify-between"
                    onClick={() => save([c.id], c.name)}
                    disabled={pending}
                  >
                    <span className="truncate">{c.name}</span>
                    <span className="text-[11px] shrink-0 ml-2" style={{ color: 'var(--color-muted)' }}>
                      {c.cardCount}
                    </span>
                  </button>
                ))
              )}
            </div>

            <hr className="divider my-1" />

            {showNew ? (
              <div className="flex gap-1.5 p-1">
                <input
                  className="search-input"
                  style={{ padding: '6px 10px', fontSize: '0.8125rem' }}
                  placeholder="Collection name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && createAndSave()}
                  autoFocus
                />
                <button className="btn-primary" style={{ padding: '6px 12px' }} onClick={createAndSave} disabled={pending}>
                  Add
                </button>
              </div>
            ) : (
              <button className="menu-item" onClick={() => setShowNew(true)} disabled={pending}>
                + New collection
              </button>
            )}
          </div>
        </>
      )}
    </span>
  )
}
