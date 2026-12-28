import type { ReactNode } from 'react'
import type { Key } from '../i18n'
import { Both } from './Both'
import { Header, MobileRegistryLink } from './Header'
import { SearchPill } from './SearchPill'

/**
 * The sky panel of an inner page: an optional decorative backdrop, the site header, a centred title,
 * the shared search, then any `overlay` (after the search in focus order, positioned over the panel).
 */
export function PageHero({ title, sub, backdrop, overlay }: { title: Key; sub: Key; backdrop?: ReactNode; overlay?: ReactNode }) {
  return (
    <div className="hero-wrap">
      <section className={`hero-panel page-panel${backdrop ? ' has-backdrop' : ''}`} aria-labelledby="page-title">
        {backdrop && <div className="page-backdrop">{backdrop}</div>}
        <Header />
        <div className="page-hero-inner">
          <h1 id="page-title" className="display-md stack">
            <Both k={title} />
          </h1>
          <p className="section-sub stack">
            <Both k={sub} />
          </p>
          <SearchPill />
          <MobileRegistryLink />
        </div>
        {overlay}
      </section>
    </div>
  )
}
