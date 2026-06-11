export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>

      <header
        className="sticky top-0 z-30"
        style={{ background: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)' }}
      >
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center gap-4">
          <div className="skeleton shrink-0" style={{ width: 32, height: 32, borderRadius: 8 }} />
          <div className="skeleton flex-1" style={{ height: 36, borderRadius: 14 }} />
          <div className="skeleton shrink-0" style={{ width: 110, height: 34, borderRadius: 999 }} />
        </div>
        <div className="max-w-6xl mx-auto px-5 flex gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ width: 60, height: 14, borderRadius: 6, margin: '12px 0' }} />
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-5 py-5 flex-1">
        <div style={{ maxWidth: 680 }}>
          <div className="skeleton" style={{ width: 140, height: 11, borderRadius: 6, marginBottom: 20 }} />

          <div style={{ borderTop: '1px solid var(--color-border)' }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ borderBottom: '1px solid var(--color-border)', padding: '20px 0' }}>
                <div className="skeleton" style={{ width: `${[140, 180, 120, 160, 200, 150][i]}px`, height: 11, borderRadius: 6, marginBottom: 10 }} />
                <div className="skeleton" style={{ width: `${[70, 80, 60, 75, 65, 78][i]}%`, height: 18, borderRadius: 6, marginBottom: 8 }} />
                <div className="skeleton" style={{ width: `${[180, 220, 160, 200, 190, 210][i]}px`, height: 11, borderRadius: 6, marginBottom: 8 }} />
                <div className="skeleton" style={{ width: '100%', height: 11, borderRadius: 6, marginBottom: 5 }} />
                <div className="skeleton" style={{ width: `${[85, 70, 90, 80, 75, 88][i]}%`, height: 11, borderRadius: 6 }} />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
