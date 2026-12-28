'use client'

import type { ReactNode } from 'react'
import { AppProvider } from '@/lib/store'
import { useGlobalShortcuts } from '@/lib/useGlobalShortcuts'
import { Header } from './Header'
import { Hero } from './Hero'

function Shortcuts() {
  useGlobalShortcuts()
  return null
}

export function Home({ contours }: { contours: ReactNode }) {
  return (
    <AppProvider>
      <Shortcuts />
      <Header />
      <main>
        <Hero background={contours} />
      </main>
    </AppProvider>
  )
}
