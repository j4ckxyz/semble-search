import type { Metadata } from 'next'
import { Vollkorn, Fira_Sans, Figtree, Libre_Baskerville, Work_Sans } from 'next/font/google'
import Script from 'next/script'
import './globals.css'

const vollkorn = Vollkorn({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-vollkorn',
  display: 'swap',
})
// Default body font (per the design brief): a humanist sans designed for screen
// reading — warm and functional, fitting the "unhurried, well-read" personality.
const firaSans = Fira_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-fira',
  display: 'swap',
})
const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-figtree',
  display: 'swap',
  preload: false,
})
// Optional body fonts — only applied if the user picks them in Settings.
// preload:false keeps them off every visitor's critical path; the browser fetches
// them on demand (with swap fallback) the moment they're selected.
const libreBaskerville = Libre_Baskerville({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-libre',
  display: 'swap',
  preload: false,
})
const workSans = Work_Sans({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-work',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  title: 'Semble Search',
  description: 'Search the web you trust',
  icons: { icon: '/semble-logo.svg' },
}

// Runs before first paint — prevents flash of wrong font/size
const SETTINGS_SCRIPT = `try{var s=JSON.parse(localStorage.getItem('semble-settings')||'{}');var ff={'fira':'var(--font-fira),system-ui,sans-serif','figtree':'var(--font-figtree),system-ui,sans-serif','vollkorn':'var(--font-vollkorn),Georgia,serif','libre':'var(--font-libre),Georgia,serif','worksans':'var(--font-work),system-ui,sans-serif','system':'system-ui,-apple-system,sans-serif','courier':"'Courier New',Courier,monospace"};var fs={'sm':'14px','md':'16px','lg':'18px'};if(s.fontFamily&&ff[s.fontFamily])document.documentElement.style.setProperty('--ff',ff[s.fontFamily]);if(s.fontSize&&fs[s.fontSize])document.documentElement.style.setProperty('--fs-base',fs[s.fontSize]);var t=s.theme||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t);}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${vollkorn.variable} ${firaSans.variable} ${figtree.variable} ${libreBaskerville.variable} ${workSans.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Script id="settings-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: SETTINGS_SCRIPT }} />
        {children}
      </body>
    </html>
  )
}
