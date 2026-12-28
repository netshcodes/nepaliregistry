import { useApp } from '../state'
import { portals, type Category } from '../data/portals'
import { categoryLabel, num } from '../i18n'
import { Link } from '../lib/router'
import { Icon } from './Icons'

const CATEGORIES: Category[] = ['ministry', 'service', 'constitutional', 'province']

export function RegistryTeaser() {
  const { t, lang } = useApp()
  const count = (c: Category) => portals.filter((p) => p.category === c).length

  return (
    <section className="section teaser" aria-labelledby="teaser-title">
      <div className="teaser-card" data-reveal>
        <h2 id="teaser-title" className="display-sm">
          {t('registry')}
        </h2>
        <p className="section-sub">
          <strong>{num(portals.length, lang)}</strong> {t('registrySub')}
        </p>
        <ul className="teaser-cats" role="list">
          {CATEGORIES.map((c) => (
            <li key={c}>
              <Link href={`/registry#${c}`}>
                <span>{categoryLabel[c][lang]}</span>
                <span className="teaser-count">{num(count(c), lang)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="teaser-actions">
          <Link className="btn btn-primary btn-lg" href="/registry">
            {t('openRegistry')}
            <Icon name="arrowRight" size={18} />
          </Link>
          <Link className="text-link" href="/method">
            {t('navHow')}
          </Link>
        </div>
      </div>
    </section>
  )
}
