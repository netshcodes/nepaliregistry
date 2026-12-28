import { useApp } from '../state'
import { num, numPad, type Key } from '../i18n'

const STEPS: Array<[Key, Key]> = [
  ['how1Title', 'how1Body'],
  ['how2Title', 'how2Body'],
  ['how3Title', 'how3Body'],
]

const SAMPLES = ['nagrikta', 'नागरिकता', 'citizenship']

export function About() {
  const { t, lang } = useApp()
  return (
    <section className="section about" id="how" aria-labelledby="how-title">
      <div className="section-head" data-reveal>
        <span className="section-num" aria-hidden="true">{numPad(3, lang)}</span>
        <h2 id="how-title" className="display-md">{t('howTitle')}</h2>
      </div>
      <ol className="method">
        {STEPS.map(([title, body], i) => (
          <li className="method-step" key={title} data-reveal>
            <span className="method-num" aria-hidden="true">{num(i + 1, lang)}</span>
            <h3 className="method-title">{t(title)}</h3>
            <p>{t(body)}</p>
            {i === 1 && (
              <p className="method-sample" aria-hidden="true">
                {SAMPLES.map((s) => (
                  <span key={s} className={/[\u0900-\u097F]/.test(s) ? 'ne' : undefined}>{s}</span>
                ))}
                <span className="method-arrow">→ moha.gov.np</span>
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
