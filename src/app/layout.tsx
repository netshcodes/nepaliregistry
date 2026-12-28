import type { Metadata, Viewport } from 'next'
import { Instrument_Sans, Newsreader, Noto_Sans_Devanagari, Noto_Serif_Devanagari } from 'next/font/google'
import { Shell } from '@/components/Shell'
import './globals.css'

const serif = Newsreader({ subsets: ['latin'], axes: ['opsz'], variable: '--font-newsreader', display: 'swap' })
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument-sans', display: 'swap' })
// Devanagari faces are large; globals.css swaps them in through .ne-fonts after first paint on English pages.
const devaSerif = Noto_Serif_Devanagari({ subsets: ['devanagari'], variable: '--font-noto-serif-deva', display: 'swap', preload: false })
const devaSans = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-noto-sans-deva', display: 'swap', preload: false })

const description =
  'An independent, bilingual directory of official .gov.np portals. Search in English, नेपाली or romanised Nepali: malpot, loksewa, nagarikta, passport, PAN.'

export const metadata: Metadata = {
  metadataBase: new URL('https://nepaliregistry.com'),
  title: { default: 'Nepali Registry · Every official Government of Nepal website', template: '%s · Nepali Registry' },
  description,
  applicationName: 'Nepali Registry',
  alternates: { canonical: '/' },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
  },
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'Nepali Registry',
    description: 'Every official Government of Nepal website, one search away.',
    url: '/',
    siteName: 'Nepali Registry',
    type: 'website',
    images: [{ url: '/icon-512.png', width: 512, height: 512, alt: 'Nepali Registry' }],
  },
  twitter: { card: 'summary', title: 'Nepali Registry', description: 'Every official Government of Nepal website, one search away.' },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fffdfa' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0d12' },
  ],
  colorScheme: 'light dark',
}

const boot = `try{var t=JSON.parse(localStorage.getItem('nr:theme')||'null');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t;if(JSON.parse(localStorage.getItem('nr:lang')||'"en"')==='ne'){d.dataset.lang='ne';d.classList.add('ne-fonts')}}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${devaSerif.variable} ${devaSans.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
