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
            gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power4.out', stagger: 0.07, overwrite: true, clearProps: 'transform' }),
        })

        const drift = (target: gsap.DOMTarget, from: gsap.TweenVars, to: gsap.TweenVars) =>
          gsap.fromTo(target, from, {
            ...to,
            ease: 'none',
            scrollTrigger: { trigger: target as Element, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
          })
        drift('.passport-art', { yPercent: 10, rotate: 2 }, { yPercent: -10, rotate: -2 })
        drift('.chips-art', { x: 14 }, { x: -14 })
        gsap.utils.toArray<HTMLElement>('.about-art > *').forEach((el, i) =>
          drift(el, { y: 14 + (i % 3) * 4 }, { y: -14 - (i % 3) * 4 }),
        )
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
