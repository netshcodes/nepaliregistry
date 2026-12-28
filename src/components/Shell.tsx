'use client'

import type { ReactNode } from 'react'
import { AppProvider } from '@/lib/store'
import { useGlobalShortcuts } from '@/lib/useGlobalShortcuts'
import { CommandPalette } from './CommandPalette'
import { Footer } from './Footer'
import { Header } from './Header'
import { Toasts } from './Toasts'

function Shortcuts() {
  useGlobalShortcuts()
  return null
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <AppProvider>
      <Shortcuts />
      <Header />
      <main id="main" className="overflow-x-clip">
        {children}
      </main>
      <Footer />
      <CommandPalette />
      <Toasts />
    </AppProvider>
  )
}
