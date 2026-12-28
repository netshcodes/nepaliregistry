'use client'

import type { ReactNode } from 'react'
import { AppProvider } from '@/lib/store'
import { useGlobalShortcuts } from '@/lib/useGlobalShortcuts'
import { CommandPalette } from './CommandPalette'
import { Directory } from './Directory'
import { Footer } from './Footer'
import { Header } from './Header'
import { Hero } from './Hero'
import { Method } from './Method'
import { TaskBento } from './TaskBento'
import { Toasts } from './Toasts'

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
        <TaskBento />
        <Directory />
        <Method />
      </main>
      <Footer />
      <CommandPalette />
      <Toasts />
    </AppProvider>
  )
}
