import type { ReactNode } from 'react'
import { useApp } from '../state'
import { hostOf, portalById, type Portal } from '../data/portals'
import { serviceBySlug, servicesOf, type Service } from '../data/services'
import { publishedFacts, type PageFacts, type SourcedFact } from '../data/facts'
import { categoryLabel, type Lang } from '../i18n'
import { detailHref, Link } from '../lib/router'
import { checkOf, formatCheckDate } from './Directory'
import { Header, MobileRegistryLink } from './Header'
import { Icon } from './Icons'

const LANGS: Lang[] = ['en', 'ne']

/** The name in the other language, with the matching lang so the font and direction stay correct. */
function AltName({ en, ne }: { en: string; ne: string }) {
  const { lang } = useApp()
  return (
    <span className="stack">
      <span lang="ne" className={lang === 'en' ? undefined : 'is-off'} aria-hidden={lang === 'en' ? undefined : true}>
        {ne}
      </span>
      <span lang="en" className={lang === 'ne' ? undefined : 'is-off'} aria-hidden={lang === 'ne' ? undefined : true}>
        {en}
      </span>
    </span>
  )
}

/** Both languages of a free-text pair, stacked so switching language does not move the layout. */
function Pair({ en, ne, className }: { en: string; ne: string; className?: string }) {
  const { lang } = useApp()
  return (
    <span className={className ? `stack ${className}` : 'stack'}>
      {LANGS.map((l) => (
        <span key={l} lang={l} className={l === lang ? undefined : 'is-off'} aria-hidden={l === lang ? undefined : true}>
          {l === 'ne' ? ne : en}
        </span>
      ))}
    </span>
  )
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="detail-page">
      <Header />
      <div className="detail-mobile-link">
        <MobileRegistryLink />
      </div>
      {children}
    </div>
  )
}

export function NotFound() {
  const { t } = useApp()
  return (
    <Shell>
      <article className="detail" aria-labelledby="detail-title">
        <p className="detail-kicker">
          <Pair en="Page not found" ne="पृष्ठ भेटिएन" />
        </p>
        <h1 id="detail-title" className="detail-title stack">
          <Pair en="This page is not in the registry" ne="यो पृष्ठ दर्तामा छैन" />
        </h1>
        <p className="detail-desc">
          <Pair
            en="The address does not match an office or a service. Search the registry, or go back to the list."
            ne="यो ठेगानासँग मिल्ने कार्यालय वा सेवा छैन। दर्तामा खोज्नुहोस्, वा सूचीमा फर्कनुहोस्।"
          />
        </p>
        <p className="detail-actions">
          <Link className="btn btn-primary" href="/#registry">
            {t('browseRegistry')}
          </Link>
        </p>
      </article>
    </Shell>
  )
}

function Verification({ portal, ofOffice }: { portal: Portal; ofOffice: boolean }) {
  const { lang } = useApp()
  const check = checkOf(portal)
  const date = check.checkedOn
  const dateText = date ? formatCheckDate(date, lang) : null
  const method =
    check.status === 'http'
      ? { en: 'HTTP', ne: 'HTTP' }
      : check.status === 'dns'
        ? { en: 'DNS plus archive', ne: 'DNS र सङ्ग्रह' }
        : { en: 'Not reachable', ne: 'पहुँच भएन' }
  const explain =
    check.status === 'http'
      ? dateText
        ? {
            en: `${ofOffice ? 'The office website' : 'This website'} answered a normal web request (HTTP) on ${formatCheckDate(date!, 'en')}. An answer means the address was serving a page that day.`,
            ne: `${formatCheckDate(date!, 'ne')} मा ${ofOffice ? 'कार्यालयको वेबसाइटले' : 'यो वेबसाइटले'} सामान्य वेब अनुरोध (HTTP) को जवाफ दियो। जवाफ आएको अर्थ त्यस दिन ठेगानाले पृष्ठ देखाइरहेको थियो।`,
          }
        : {
            en: `${ofOffice ? 'The office website' : 'This website'} answered a normal web request (HTTP) when it was checked.`,
            ne: `जाँच गर्दा ${ofOffice ? 'कार्यालयको वेबसाइटले' : 'यो वेबसाइटले'} सामान्य वेब अनुरोध (HTTP) को जवाफ दियो।`,
          }
      : check.status === 'dns'
        ? {
            en: `${ofOffice ? 'The office address' : 'This address'} resolves in public DNS, and the Internet Archive holds a recent copy of the site${dateText ? `. On ${formatCheckDate(date!, 'en')} it did not answer a request from outside Nepal` : ''}. Many government sites drop connections from abroad, so a missing answer is not proof the site is down.`,
            ne: `${ofOffice ? 'कार्यालयको ठेगाना' : 'यो ठेगाना'} सार्वजनिक DNS मा भेटिन्छ, र इन्टरनेट आर्काइभमा साइटको हालैको प्रति छ${dateText ? `। ${formatCheckDate(date!, 'ne')} मा नेपालबाहिरबाट अनुरोधको जवाफ आएन` : ''}। धेरै सरकारी साइटले विदेशबाट जडान रोक्छन्, त्यसैले जवाफ नआउनु साइट बन्द भएको प्रमाण होइन।`,
          }
        : {
            en: `On ${date ? formatCheckDate(date, 'en') : 'the last check'} this address did not resolve in public DNS, so a browser could not find the site.`,
            ne: `${date ? formatCheckDate(date, 'ne') : 'पछिल्लो जाँच'} मा यो ठेगाना सार्वजनिक DNS मा भेटिएन, त्यसैले ब्राउजरले साइट भेट्टाउन सकेन।`,
          }

  return (
    <section className="detail-block" aria-labelledby="detail-verified">
      <h2 id="detail-verified">
        <Pair en="Last verified" ne="पछिल्लो पटक प्रमाणित" />
      </h2>
      {date ? (
        <p className="detail-verified-date">
          <time dateTime={date}>
            <Pair en={formatCheckDate(date, 'en')} ne={formatCheckDate(date, 'ne')} />
          </time>
        </p>
      ) : (
        <p className="detail-verified-date">
          <Pair en="Date not recorded" ne="मिति अभिलेख छैन" />
        </p>
      )}
      <p className="detail-method">
        <Pair en={method.en} ne={method.ne} />
      </p>
      <p className="detail-explain">
        <Pair en={explain.en} ne={explain.ne} />
      </p>
      {ofOffice && (
        <p className="detail-note">
          <Pair
            en={`This check is of ${portal.nameEn}, the office that runs the service.`}
            ne={`यो जाँच सेवा सञ्चालन गर्ने कार्यालय ${portal.nameNe} को हो।`}
          />
        </p>
      )}
    </section>
  )
}

function FactList({ items }: { items: SourcedFact[] }) {
  const { lang } = useApp()
  return (
    <ul className="fact-list">
      {items.map((f) => (
        <li key={`${f.sourceUrl}-${f.checkedOn}-${f.valueEn}`}>
          <Pair en={f.valueEn} ne={f.valueNe} />
          <p className="fact-source">
            <a href={f.sourceUrl} target="_blank" rel="noopener noreferrer">
              <Pair en="Source" ne="स्रोत" />
              <span className="sr-only"> ({lang === 'ne' ? 'नयाँ ट्याबमा खुल्छ' : 'opens in a new tab'})</span>
            </a>
            {' · '}
            <time dateTime={f.checkedOn}>
              <Pair en={formatCheckDate(f.checkedOn, 'en')} ne={formatCheckDate(f.checkedOn, 'ne')} />
            </time>
          </p>
        </li>
      ))}
    </ul>
  )
}

const FACTS: { field: keyof PageFacts; id: string; en: string; ne: string }[] = [
  { field: 'documents', id: 'detail-documents', en: 'Required documents', ne: 'आवश्यक कागजात' },
  { field: 'fees', id: 'detail-fees', en: 'Fees', ne: 'शुल्क' },
  { field: 'processingTime', id: 'detail-time', en: 'Processing time', ne: 'लाग्ने समय' },
]

function Facts({ slug }: { slug: string }) {
  return (
    <>
      {FACTS.map((f) => {
        const items = publishedFacts(slug, f.field)
        return (
          <section key={f.field} className="detail-block" aria-labelledby={f.id}>
            <h2 id={f.id}>
              <Pair en={f.en} ne={f.ne} />
            </h2>
            {items.length ? (
              <FactList items={items} />
            ) : (
              <p className="detail-unpublished">
                <Pair en="Not published" ne="प्रकाशित छैन" />
              </p>
            )}
          </section>
        )
      })}
    </>
  )
}

function ServiceRows({ list }: { list: Service[] }) {
  const { t } = useApp()
  return (
    <ul className="detail-services">
      {list.map((s) => (
        <li key={s.id}>
          <Link className="detail-service-name" href={detailHref(s.slug)}>
            <Pair en={s.nameEn} ne={s.nameNe} />
          </Link>
          <a className="detail-apply" href={s.url} target="_blank" rel="noopener noreferrer">
            <Pair en="Apply on the official site" ne="आधिकारिक साइटमा आवेदन दिनुहोस्" />
            <span className="sr-only"> ({t('opensNewTab')})</span>
            <Icon name="external" size={15} />
          </a>
          <span className="detail-host" lang="en">
            {hostOf(s.url)}
          </span>
        </li>
      ))}
    </ul>
  )
}

function OfficePage({ portal }: { portal: Portal }) {
  const { t } = useApp()
  const offered = servicesOf(portal.id)
  return (
    <Shell>
      <article className="detail" aria-labelledby="detail-title">
        <p className="detail-kicker">
          <Pair en="Office" ne="कार्यालय" />
          <span aria-hidden="true"> · </span>
          <Pair en={categoryLabel[portal.category].short.en} ne={categoryLabel[portal.category].short.ne} />
        </p>
        <h1 id="detail-title" className="detail-title stack">
          <Pair en={portal.nameEn} ne={portal.nameNe} />
        </h1>
        <p className="detail-alt">
          <AltName en={portal.nameEn} ne={portal.nameNe} />
        </p>
        <section className="detail-block" aria-labelledby="detail-office">
          <h2 id="detail-office">
            <Pair en="Office" ne="कार्यालय" />
          </h2>
          <p>
            <Pair en={portal.nameEn} ne={portal.nameNe} />
          </p>
        </section>
        <section className="detail-block" aria-labelledby="detail-about">
          <h2 id="detail-about">
            <Pair en="Description" ne="विवरण" />
          </h2>
          <p className="detail-desc">
            <Pair en={portal.descEn} ne={portal.descNe} />
          </p>
        </section>
        <p className="detail-actions">
          <a className="btn btn-primary" href={portal.url} target="_blank" rel="noopener noreferrer">
            <Pair en="Official site" ne="आधिकारिक साइट" />
            <span className="sr-only"> ({t('opensNewTab')})</span>
            <Icon name="external" size={16} />
          </a>
          <span className="detail-host" lang="en">
            {hostOf(portal.url)}
          </span>
        </p>
        <section className="detail-block" aria-labelledby="detail-services">
          <h2 id="detail-services">
            <Pair en="Services" ne="सेवाहरू" />
          </h2>
          {offered.length ? (
            <ServiceRows list={offered} />
          ) : (
            <p className="detail-unpublished">
              <Pair en="No application service is listed for this office yet." ne="यस कार्यालयका लागि अहिले कुनै आवेदन सेवा सूचीकृत छैन।" />
            </p>
          )}
        </section>
        <Verification portal={portal} ofOffice={false} />
        <Facts slug={portal.id} />
        <p className="detail-back">
          <Link href="/#registry">
            <Pair en="Back to the registry" ne="दर्तामा फर्कनुहोस्" />
          </Link>
        </p>
      </article>
    </Shell>
  )
}

function ServicePage({ service }: { service: Service }) {
  const { t } = useApp()
  const office = portalById.get(service.office)
  return (
    <Shell>
      <article className="detail" aria-labelledby="detail-title">
        <p className="detail-kicker">
          <Pair en="Service" ne="सेवा" />
        </p>
        <h1 id="detail-title" className="detail-title stack">
          <Pair en={service.nameEn} ne={service.nameNe} />
        </h1>
        <p className="detail-alt">
          <AltName en={service.nameEn} ne={service.nameNe} />
        </p>
        <section className="detail-block" aria-labelledby="detail-office">
          <h2 id="detail-office">
            <Pair en="Office" ne="कार्यालय" />
          </h2>
          {office ? (
            <p>
              <Link href={detailHref(office.id)}>
                <Pair en={office.nameEn} ne={office.nameNe} />
              </Link>
            </p>
          ) : (
            <p className="detail-unpublished">
              <Pair en="Not published" ne="प्रकाशित छैन" />
            </p>
          )}
        </section>
        <section className="detail-block" aria-labelledby="detail-about">
          <h2 id="detail-about">
            <Pair en="Description" ne="विवरण" />
          </h2>
          <p className="detail-desc">
            <Pair en={service.descEn} ne={service.descNe} />
          </p>
        </section>
        <p className="detail-actions">
          <a className="btn btn-primary" href={service.url} target="_blank" rel="noopener noreferrer">
            <Pair en="Official site" ne="आधिकारिक साइट" />
            <span className="sr-only"> ({t('opensNewTab')})</span>
            <Icon name="external" size={16} />
          </a>
          <span className="detail-host" lang="en">
            {hostOf(service.url)}
          </span>
        </p>
        <section className="detail-block" aria-labelledby="detail-services">
          <h2 id="detail-services">
            <Pair en="Services" ne="सेवाहरू" />
          </h2>
          <ServiceRows list={[service]} />
        </section>
        {office ? <Verification portal={office} ofOffice /> : null}
        <Facts slug={service.slug} />
        <p className="detail-back">
          <Link href="/#registry">
            <Pair en="Back to the registry" ne="दर्तामा फर्कनुहोस्" />
          </Link>
        </p>
      </article>
    </Shell>
  )
}

/** `/registry/<slug>`: a portal id, a service slug, or a not-found page. */
export function Detail({ slug }: { slug: string }) {
  const portal = portalById.get(slug)
  if (portal) return <OfficePage portal={portal} />
  const service = serviceBySlug.get(slug)
  if (service) return <ServicePage service={service} />
  return <NotFound />
}
