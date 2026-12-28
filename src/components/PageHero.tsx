import { Header } from './Header'

/** The sky panel of an inner page: the site header over a centred page title. */
export function PageHero({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="hero-wrap">
      <section className="hero-panel page-panel" aria-labelledby="page-title">
        <Header />
        <div className="page-hero-inner">
          <h1 id="page-title" className="display-md">
            {title}
          </h1>
          <p className="section-sub">{sub}</p>
        </div>
      </section>
    </div>
  )
}
