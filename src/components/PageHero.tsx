import { Header, MobileRegistryLink } from './Header'
import { SearchPill, type LiveFilter } from './SearchPill'

/** The sky panel of an inner page: the site header, a centred page title and the shared search. */
export function PageHero({ title, sub, filter }: { title: string; sub: string; filter?: LiveFilter }) {
  return (
    <div className="hero-wrap">
      <section className="hero-panel page-panel" aria-labelledby="page-title">
        <Header />
        <div className="page-hero-inner">
          <h1 id="page-title" className="display-md">
            {title}
          </h1>
          <p className="section-sub">{sub}</p>
          <SearchPill filter={filter} />
          <MobileRegistryLink />
        </div>
      </section>
    </div>
  )
}
