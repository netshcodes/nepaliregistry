import { useRef } from 'react'
import { LazyMotion, MotionConfig } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AppProvider, useApp } from './state'
import { Banner } from './components/Banner'
import { Hero } from './components/Hero'
import { QuickStrip } from './components/QuickStrip'
import { Featured } from './components/Featured'
import { Directory } from './components/Directory'
import { About } from './components/About'
import { Footer } from './components/Footer'
import { CommandBar } from './components/CommandBar'
import { useGlobalShortcuts } from './lib/useGlobalShortcuts'
import { FloatingSearch, Toasts } from './components/Overlays'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const loadFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default)

function Page() {
  const { t } = useApp()
  const main = useRef<HTMLElement>(null)
  useGlobalShortcuts()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const below = gsap.utils
          .toArray<HTMLElement>('[data-reveal]')
          .filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.88)
        gsap.set(below, { opacity: 0, y: 28 })
        ScrollTrigger.batch(below, {
          start: 'top 88%',
          once: true,
          onEnter: (els) =>
            gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power4.out', stagger: 0.08, overwrite: true, clearProps: 'transform' }),
        })
      })
      return () => mm.revert()
    },
    { scope: main },
  )

  return (
    <>
      <a className="skip-link" href="#directory">{t('skip')}</a>
      <Banner />
      <main ref={main}>
        <Hero />
        <QuickStrip />
        <Featured />
        <Directory />
        <About />
      </main>
      <Footer />
      <FloatingSearch />
      <CommandBar />
      <Toasts />
    </>
  )
}

export default function App({ hydrating = false }: { hydrating?: boolean }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <AppProvider hydrating={hydrating}>
          <Page />
        </AppProvider>
      </MotionConfig>
    </LazyMotion>
  )
}
