import type { Metadata } from 'next'
import { Vollkorn, Figtree, Libre_Baskerville, Work_Sans } from 'next/font/google'
import Script from 'next/script'
import './globals.css'

const vollkorn = Vollkorn({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-vollkorn',
  display: 'swap',
})
const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-figtree',
  display: 'swap',
})
const libreBaskerville = Libre_Baskerville({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-libre',
  display: 'swap',
})
const workSans = Work_Sans({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-work',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Semble Search',
  description: 'Search the web you trust',
  icons: { icon: '/semble-logo.svg' },
}

// Runs before first paint — prevents flash of wrong font/size
const SETTINGS_SCRIPT = `try{var s=JSON.parse(localStorage.getItem('semble-settings')||'{}');var ff={'figtree':'var(--font-figtree),system-ui,sans-serif','vollkorn':'var(--font-vollkorn),Georgia,serif','libre':'var(--font-libre),Georgia,serif','worksans':'var(--font-work),system-ui,sans-serif','system':'system-ui,-apple-system,sans-serif','courier':"'Courier New',Courier,monospace"};var fs={'sm':'14px','md':'16px','lg':'18px'};if(s.fontFamily&&ff[s.fontFamily])document.documentElement.style.setProperty('--ff',ff[s.fontFamily]);if(s.fontSize&&fs[s.fontSize])document.documentElement.style.setProperty('--fs-base',fs[s.fontSize]);}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${vollkorn.variable} ${figtree.variable} ${libreBaskerville.variable} ${workSans.variable}`}
    >
      <body>
        <Script id="settings-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: SETTINGS_SCRIPT }} />
        {children}
      </body>
    </html>
  )
}
