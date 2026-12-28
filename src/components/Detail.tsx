import { useEffect, type ReactNode } from 'react'
import { useApp } from '../state'
import { hostOf, portalById, type Portal } from '../data/portals'
import type { Service } from '../data/services'
import { facts, publishedFacts, type FactField, type SourcedFact } from '../data/facts'
import { categoryLabel, type Lang } from '../i18n'
import { Link, useRouter } from '../lib/router'
import { isApproved, ownerOf } from '../lib/submissions'
import { pageHref, servicesOn, sitesOn } from '../lib/pages'
import { checkOf, formatCheckDate } from './Directory'
import { Header, MobileRegistryLink } from './Header'
import { Icon } from './Icons'
import { ServiceArt } from './ServiceArt'
import { hasServiceArt } from '../data/serviceArt'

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

export function Shell({ children }: { children: ReactNode }) {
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
      ? { en: 'HTTP verified', ne: 'HTTP प्रमाणित' }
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
      <article className="card verify-card" tabIndex={0}>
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
        <p className="verify-result">
          <Pair en={method.en} ne={method.ne} />
        </p>
        <p className="card-desc">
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
      </article>
    </section>
  )
}

const sourceHost = (url: string) => new URL(url).hostname.replace(/^www\./, '')

function FactSource({ fact }: { fact: SourcedFact }) {
  const { t } = useApp()
  return (
    <p className="fact-source">
      <a href={fact.sourceUrl} target="_blank" rel="noopener noreferrer">
        <Pair en={`Source: ${sourceHost(fact.sourceUrl)}`} ne={`स्रोत: ${sourceHost(fact.sourceUrl)}`} />
        <span className="sr-only"> ({t('opensNewTab')})</span>
      </a>
      <span aria-hidden="true">·</span>
      <time dateTime={fact.checkedOn}>
        <Pair en={formatCheckDate(fact.checkedOn, 'en')} ne={formatCheckDate(fact.checkedOn, 'ne')} />
      </time>
    </p>
  )
}

/** Consecutive facts from one source share a single source link. */
function FactList({ items, tableLabel }: { items: SourcedFact[]; tableLabel?: { en: string; ne: string } }) {
  if (tableLabel) {
    return (
      <details className="fact-table">
        <summary>
          <Pair en={tableLabel.en} ne={tableLabel.ne} />
        </summary>
        <div className="fact-nested">
          <FactList items={items} />
        </div>
      </details>
    )
  }
  const groups: SourcedFact[][] = []
  for (const f of items) {
    const last = groups[groups.length - 1]
    const prev = last?.[0]
    if (prev && !prev.rows && !f.rows && prev.sourceUrl === f.sourceUrl && prev.checkedOn === f.checkedOn) last.push(f)
    else groups.push([f])
  }
  return (
    <div className="fact-groups">
      {groups.map((group) => {
        const f = group[0]
        if (f.rows) {
          return (
            <details key={f.valueEn} className="fact-table">
              <summary>
                <Pair en={f.valueEn} ne={f.valueNe} />
              </summary>
              {f.noteEn && f.noteNe && (
                <p className="fact-note">
                  <Pair en={f.noteEn} ne={f.noteNe} />
                </p>
              )}
              <dl className="fact-rows">
                {f.rows.map((r) => (
                  <div key={r.labelEn} className="fact-row">
                    <dt>
                      <Pair en={r.labelEn} ne={r.labelNe} />
                    </dt>
                    <dd>
                      <Pair en={r.valueEn} ne={r.valueNe} />
                    </dd>
                  </div>
                ))}
              </dl>
              <FactSource fact={f} />
            </details>
          )
        }
        return (
          <div key={`${f.sourceUrl}-${f.valueEn}`} className="fact-group">
            <ul className="fact-list">
              {group.map((item) => (
                <li key={item.valueEn}>
                  <Pair en={item.valueEn} ne={item.valueNe} />
                </li>
              ))}
            </ul>
            <FactSource fact={f} />
          </div>
        )
      })}
    </div>
  )
}

const FACTS: { field: FactField; id: string; en: string; ne: string }[] = [
  { field: 'documents', id: 'detail-documents', en: 'Required documents', ne: 'आवश्यक कागजात' },
  { field: 'fees', id: 'detail-fees', en: 'Fees', ne: 'शुल्क' },
  { field: 'processingTime', id: 'detail-time', en: 'Processing time', ne: 'लाग्ने समय' },
]

function Facts({ slug, nested = false, scopeEn, scopeNe }: { slug: string; nested?: boolean; scopeEn?: string; scopeNe?: string }) {
  const { lang } = useApp()
  const Heading = nested ? 'h3' : 'h2'
  const shown = FACTS.map((f) => ({ ...f, items: publishedFacts(slug, f.field) })).filter((f) => f.items.length)
  if (!shown.length) return null
  return (
    <>
      {shown.map((f) => {
        const id = nested ? `${slug}-${f.id}` : f.id
        const scope = lang === 'ne' ? scopeNe : scopeEn
        return (
          <section
            key={f.field}
            className="detail-block"
            aria-labelledby={scope ? undefined : id}
            aria-label={scope ? `${scope}: ${lang === 'ne' ? f.ne : f.en}` : undefined}
          >
            <Heading id={id}>
              <Pair en={f.en} ne={f.ne} />
            </Heading>
            <FactList items={f.items} />
          </section>
        )
      })}
    </>
  )
}

function CardFacts({ slug }: { slug: string }) {
  const shown = FACTS.map((f) => ({ ...f, items: publishedFacts(slug, f.field) })).filter((f) => f.items.length)
  if (!shown.length) return null
  return (
    <div className="card-facts">
      {shown.map((f) => (
        <section key={f.field} className="card-fact">
          <h4>
            <Pair en={f.en} ne={f.ne} />
          </h4>
          <FactList items={f.items} tableLabel={f.field === 'fees' ? facts[slug]?.feeTables : undefined} />
        </section>
      ))}
    </div>
  )
}

function ServiceCard({
  id,
  href,
  factSlug,
  artId,
  nameEn,
  nameNe,
  descEn,
  descNe,
}: {
  id: string
  href: string
  factSlug: string
  artId?: string
  nameEn: string
  nameNe: string
  descEn: string
  descNe: string
}) {
  const { t } = useApp()
  const descId = `${id}-desc`
  const title = (
    <>
      <h3 className="card-name">
        <a className="card-link" href={href} target="_blank" rel="noopener noreferrer" aria-describedby={descId}>
          <Pair en={nameEn} ne={nameNe} />
          <span className="sr-only"> ({t('opensNewTab')})</span>
        </a>
      </h3>
      <p className="card-alt">
        <AltName en={nameEn} ne={nameNe} />
      </p>
    </>
  )
  return (
    <li className="card" id={id}>
      {artId && hasServiceArt(artId) ? (
        <div className="service-head">
          <ServiceArt id={artId} />
          <div className="service-titles">{title}</div>
        </div>
      ) : (
        title
      )}
      <p className="card-desc" id={descId}>
        <Pair en={descEn} ne={descNe} />
      </p>
      <div className="card-foot">
        <span className="card-host" lang="en">
          {hostOf(href)}
        </span>
        <span className="icon-btn" aria-hidden="true">
          <Icon name="external" size={17} />
        </span>
      </div>
      <CardFacts slug={factSlug} />
    </li>
  )
}

function ServiceRows({ list, sites }: { list: Service[]; sites: Portal[] }) {
  return (
    <ul className="detail-services">
      {list.map((s) => (
        <ServiceCard
          key={s.id}
          id={`service-${s.slug}`}
          href={s.url}
          factSlug={s.slug}
          artId={s.id}
          nameEn={s.nameEn}
          nameNe={s.nameNe}
          descEn={s.descEn}
          descNe={s.descNe}
        />
      ))}
      {sites.map((site) => (
        <ServiceCard
          key={site.id}
          id={`portal-${site.id}`}
          href={site.url}
          factSlug={site.id}
          nameEn={site.nameEn}
          nameNe={site.nameNe}
          descEn={site.descEn}
          descNe={site.descNe}
        />
      ))}
    </ul>
  )
}

function OfficeHeader({ portal }: { portal: Portal }) {
  const { t } = useApp()
  const check = checkOf(portal)
  const badge =
    check.status === 'http'
      ? { en: 'HTTP verified', ne: 'HTTP प्रमाणित' }
      : check.status === 'dns'
        ? { en: 'DNS verified', ne: 'DNS प्रमाणित' }
        : { en: 'Not reachable', ne: 'पहुँच भएन' }
  return (
    <section className="office-hero" aria-labelledby="detail-title">
      <p className="detail-kicker">
        <Pair en={categoryLabel[portal.category].short.en} ne={categoryLabel[portal.category].short.ne} />
      </p>
      <h1 id="detail-title" className="detail-title stack">
        <Pair en={portal.nameEn} ne={portal.nameNe} />
      </h1>
      <p className="detail-alt">
        <AltName en={portal.nameEn} ne={portal.nameNe} />
      </p>
      <p className="office-hero-meta">
        <span className="detail-host" lang="en">
          {hostOf(portal.url)}
        </span>
        <span className={`office-badge check-${check.status === 'http' ? 'http' : check.status === 'dns' ? 'dns' : 'unreachable'}`}>
          <Pair en={badge.en} ne={badge.ne} />
        </span>
        {check.checkedOn ? (
          <span className="office-checked">
            <Pair en="Last verified" ne="पछिल्लो पटक प्रमाणित" />{' '}
            <time dateTime={check.checkedOn}>
              <Pair en={formatCheckDate(check.checkedOn, 'en')} ne={formatCheckDate(check.checkedOn, 'ne')} />
            </time>
          </span>
        ) : null}
      </p>
      <p className="detail-actions">
        <a className="btn btn-primary" href={portal.url} target="_blank" rel="noopener noreferrer">
          <Pair en="Official site" ne="आधिकारिक साइट" />
          <span className="sr-only"> ({t('opensNewTab')})</span>
          <Icon name="external" size={16} />
        </a>
      </p>
    </section>
  )
}

function OfficePage({ portal }: { portal: Portal }) {
  const { submissions } = useApp()
  const offered = servicesOn(portal.id)
  const sites = [...sitesOn(portal.id), ...submissions.approved.filter((x) => ownerOf(x)?.id === portal.id)]
  return (
    <Shell>
      <OfficeHeader portal={portal} />
      <article className="detail">
        <section className="detail-block" aria-labelledby="detail-about">
          <h2 id="detail-about">
            <Pair en="Description" ne="विवरण" />
          </h2>
          <p className="detail-desc">
            <Pair en={portal.descEn} ne={portal.descNe} />
          </p>
        </section>
        <section className="detail-block" aria-labelledby="detail-services">
          <h2 id="detail-services">
            <Pair en="Services" ne="सेवाहरू" />
          </h2>
          {offered.length || sites.length ? (
            <ServiceRows list={offered} sites={sites} />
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

/** `/registry/<slug>`: an office page, or a not-found page. Service and subdomain URLs redirect first. */
export function Detail({ slug }: { slug: string }) {
  const { submissions, t } = useApp()
  const { navigate } = useRouter()
  const portal = portalById.get(slug)
  const approved = isApproved(slug) ? submissions.find(slug) : undefined
  const owner = approved ? ownerOf(approved) : undefined

  useEffect(() => {
    if (owner) {
      navigate(`/registry/${owner.id}`)
      return
    }
    if (!approved) return
    // Runs after the router has set its own title.
    const id = window.setTimeout(() => (document.title = `${approved.nameEn} · Nepali Registry`))
    return () => window.clearTimeout(id)
  }, [approved, owner, navigate])

  if (portal && pageHref(portal.id) === `/registry/${portal.id}`) return <OfficePage portal={portal} />
  if (approved && !owner) return <OfficePage portal={approved} />
  if (owner || (isApproved(slug) && submissions.status === 'loading')) {
    return (
      <Shell>
        <div className="detail">
          <p className="detail-desc" role="status">{t('loading')}</p>
        </div>
      </Shell>
    )
  }
  return <NotFound />
}
