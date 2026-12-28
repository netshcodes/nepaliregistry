import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig } from 'motion/react'
import * as m from 'motion/react-m'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AppProvider, useApp } from './state'
import { RouterProvider, useRouter, type Route } from './lib/router'
import { Hero } from './components/Hero'
import { PageHero } from './components/PageHero'
import { PassportFeature } from './components/Featured'
import { MatchDemo } from './components/MatchDemo'
import { Directory } from './components/Directory'
import { About } from './components/About'
import { Footer } from './components/Footer'
import { CommandBar } from './components/CommandBar'
import { useGlobalShortcuts } from './lib/useGlobalShortcuts'
import { FloatingSearch, Toasts } from './components/Overlays'
import { EASE_OUT } from './lib/motion'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const loadFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default)

function RegistryPage() {
  const { t } = useApp()
  const [filter, setFilter] = useState('')

  useEffect(() => {
    const clearForDeepLink = () => window.location.hash.startsWith('#portal-') && setFilter('')
    window.addEventListener('hashchange', clearForDeepLink)
    return () => window.removeEventListener('hashchange', clearForDeepLink)
  }, [])

  return (
    <>
      <PageHero title={t('registry')} sub={t('registryPageSub')} filter={{ value: filter, onChange: setFilter }} />
      <PassportFeature />
      <Directory filter={filter} />
    </>
  )
}

function RouteView({ route }: { route: Route }) {
  const { t } = useApp()
  const ref = useRef<HTMLDivElement>(null)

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
            gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07, overwrite: true, clearProps: 'transform' }),
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <div ref={ref}>
      {route === '/' && (
        <>
          <Hero />
          <MatchDemo />
        </>
      )}
      {route === '/registry' && <RegistryPage />}
      {route === '/method' && (
        <>
          <PageHero title={t('howTitle')} sub={t('howPageSub')} />
          <About standalone />
        </>
      )}
      <FloatingSearch />
    </div>
  )
}

function Page() {
  const { t } = useApp()
  const { route } = useRouter()
  useGlobalShortcuts()

  const settle = () => {
    const target = window.location.hash ? document.getElementById('directory') : null
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
    ScrollTrigger.refresh()
  }

  return (
    <>
      <a className="skip-link" href="#main">{t('skip')}</a>
      <main id="main" tabIndex={-1}>
        <AnimatePresence mode="wait" initial={false} onExitComplete={settle}>
          <m.div
            key={route}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.38, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.14 } }}
          >
            <RouteView route={route} />
          </m.div>
        </AnimatePresence>
      </main>
      <Footer />
      <CommandBar />
      <Toasts />
    </>
  )
}

export default function App({ hydrating = false, route }: { hydrating?: boolean; route?: Route }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <RouterProvider initial={route}>
          <AppProvider hydrating={hydrating}>
            <Page />
          </AppProvider>
        </RouterProvider>
      </MotionConfig>
    </LazyMotion>
  )
}
