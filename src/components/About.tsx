import { useApp } from '../state'
import { Icon } from './Icons'

const SEALS = ['IRD', 'PSC', 'DoTM', 'NRB', 'ECN', 'SC', 'DoI', 'OAG', 'CIAA']

export function About({ standalone = false }: { standalone?: boolean }) {
  const { t } = useApp()
  const Title = standalone ? 'h2' : 'h3'
  return (
    <section className={`section about${standalone ? ' standalone' : ''}`} id="how" aria-labelledby={standalone ? 'page-title' : 'how-title'}>
      {!standalone && <h2 id="how-title" className="display-md center" data-reveal>{t('howTitle')}</h2>}

      <div className="about-row" data-reveal>
        <div className="about-art art-seals" aria-hidden="true">
          {SEALS.map((s) => (
            <span className="seal" key={s}>
              <span>{s}</span>
              <small>.gov.np</small>
            </span>
          ))}
        </div>
        <div className="about-copy">
          <Title className="about-title">{t('how1Title')}</Title>
          <p>{t('how1Body')}</p>
        </div>
      </div>

      <div className="about-row reverse" data-reveal>
        <div className="about-art art-type" aria-hidden="true">
          <span className="type-line">nagrikta</span>
          <span className="type-line ne">नागरिकता</span>
          <span className="type-line">citizenship</span>
          <span className="type-arrow"><Icon name="arrowRight" size={22} /></span>
          <span className="type-result">moha.gov.np</span>
        </div>
        <div className="about-copy">
          <Title className="about-title">{t('how2Title')}</Title>
          <p>{t('how2Body')}</p>
        </div>
      </div>

      <div className="about-row" data-reveal>
        <div className="about-art art-night" aria-hidden="true">
          <span className="stars" />
          <span className="lock-orb"><Icon name="lock" size={36} /></span>
        </div>
        <div className="about-copy">
          <Title className="about-title">{t('how3Title')}</Title>
          <p>{t('how3Body')}</p>
        </div>
      </div>
    </section>
  )
}
