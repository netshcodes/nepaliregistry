import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Instrument_Serif, JetBrains_Mono, Noto_Sans_Devanagari, Noto_Serif_Devanagari, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const display = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument', display: 'swap' })
const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap', preload: false })
// Devanagari faces are large; globals.css swaps them in through .ne-fonts after first paint on English pages.
const devaSerif = Noto_Serif_Devanagari({ subsets: ['devanagari'], variable: '--font-deva-serif', display: 'swap', preload: false })
// The hero's Devanagari headline is its largest paint, so its few glyphs ship as a tiny preloaded subset.
const devaHeadline = localFont({ src: './fonts/deva-headline.woff2', weight: '500', variable: '--font-deva-hl', display: 'swap', adjustFontFallback: false })
const devaSans = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-deva-sans', display: 'swap', preload: false })

export const metadata: Metadata = {
  metadataBase: new URL('https://nepalregistry.com'),
  title: 'NepalRegistry · Every official Government of Nepal website',
  description:
    'An independent, bilingual directory of official .gov.np portals. Search in English, नेपाली or romanised Nepali: malpot, loksewa, nagarikta, passport, PAN.',
  applicationName: 'NepalRegistry',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'NepalRegistry',
    description: 'Every official Government of Nepal website, one search away.',
    url: 'https://nepalregistry.com',
    siteName: 'NepalRegistry',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#0B132B',
  colorScheme: 'light dark',
}

const boot = `try{var t=JSON.parse(localStorage.getItem('nr:theme')||'null');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t;if(JSON.parse(localStorage.getItem('nr:lang')||'"en"')==='ne'){d.dataset.lang='ne';d.classList.add('ne-fonts')}}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable} ${devaSerif.variable} ${devaSans.variable} ${devaHeadline.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
