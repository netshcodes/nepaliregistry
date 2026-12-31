import { useEffect, useRef } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig } from 'motion/react'
import * as m from 'motion/react-m'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AppProvider, useApp } from './state'
import { detailSlug, RouterProvider, useRouter, type Route } from './lib/router'
import { applyDocumentSeo } from './lib/seo'
import type { Lang } from './i18n'
import { Detail, NotFound } from './components/Detail'
import { Review } from './components/Review'
import { SubmissionsSection } from './components/Submissions'
import { Hero } from './components/Hero'
import { PageHero } from './components/PageHero'
import { PassportFeature } from './components/Featured'
import { MatchDemo } from './components/MatchDemo'
import { GumbaBackdrop } from './components/Gumba'
import { Directory, isRegistryHash, scrollToRegistry } from './components/Directory'
import { LocalMap } from './components/LocalMap'
import { About } from './components/About'
import { Footer } from './components/Footer'
import { CommandBar } from './components/CommandBar'
import { useGlobalShortcuts } from './lib/useGlobalShortcuts'
import { FloatingSearch, Toasts } from './components/Overlays'
import { EASE_OUT } from './lib/motion'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const loadFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default)

function RouteView({ route }: { route: Route }) {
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
          <PassportFeature />
          <Directory />
          <SubmissionsSection />
        </>
      )}
      {route === '/method' && (
        <>
          <PageHero title="howTitle" sub="howPageSub" backdrop={<GumbaBackdrop />} />
          <About standalone />
        </>
      )}
      {route === '/map' && <LocalMap />}
      {route === '/review' && <Review />}
      {route !== '/' && route !== '/method' && route !== '/map' && route !== '/review' && (detailSlug(route) ? <Detail slug={detailSlug(route)!} /> : <NotFound />)}
      <FloatingSearch />
    </div>
  )
}

function Page() {
  const { t, lang } = useApp()
  const { route } = useRouter()
  useGlobalShortcuts()

  useEffect(() => {
    applyDocumentSeo(route, lang)
  }, [route, lang])

  // #registry, a category (#service) or a card (#portal-nrb) all mean "the registry section".
  useEffect(() => {
    const go = () => {
      if (location.hash === '#registry') scrollToRegistry({ focus: true })
    }
    go()
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [route])

  const settle = () => {
    if (document.querySelector('.submit-layer')) document.getElementById('submit-link')?.scrollIntoView({ behavior: 'instant', block: 'center' })
    else if (location.hash === '#registry') scrollToRegistry({ focus: true, instant: true })
    else if (isRegistryHash(location.hash)) window.dispatchEvent(new HashChangeEvent('hashchange'))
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

export default function App({ hydrating = false, route, lang }: { hydrating?: boolean; route?: Route; lang?: Lang }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <AppProvider hydrating={hydrating} initialLang={lang}>
          <RouterProvider initial={route}>
            <Page />
          </RouterProvider>
        </AppProvider>
      </MotionConfig>
    </LazyMotion>
  )
}
