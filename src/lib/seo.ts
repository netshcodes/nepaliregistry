import { hostOf, portalById } from '../data/portals'
import type { Lang } from '../i18n'
import { canonicalSlug } from './pages'
import { localizedPath, logicalPath } from './langPath'

function detailSlug(path: string): string | null {
  const m = /^\/registry\/([^/]+)\/?$/.exec(path)
  return m ? decodeURIComponent(m[1]) : null
}

export const SITE = 'https://nepaliregistry.com'
export const OG_IMAGE = `${SITE}/og.png`
export const OG_IMAGE_ALT = {
  en: 'Nepali Registry — every official Government of Nepal website, one search away',
  ne: 'नेपाली रजिस्ट्री — नेपाल सरकारका सबै आधिकारिक वेबसाइट, एउटै खोजमा',
} as const

const BRAND = { en: 'Nepali Registry', ne: 'नेपाली रजिस्ट्री' } as const

export interface PageSeo {
  lang: Lang
  logical: string
  publicPath: string
  url: string
  title: string
  description: string
  robots: string | null
  jsonLd: unknown | null
  indexable: boolean
}

const clip = (text: string, max = 158) => {
  const clean = text.replace(/\s+/g, ' ').trim()
  const chars = [...clean]
  if (chars.length <= max) return clean
  let cut = chars.slice(0, max - 1).join('')
  const space = cut.lastIndexOf(' ')
  if (space > 80) cut = cut.slice(0, space)
  return `${cut.replace(/[.,;:।]$/, '')}…`
}

const HOME = {
  title: {
    en: 'Nepali Registry: every official Government of Nepal website, one search away',
    ne: 'नेपाली रजिस्ट्री: नेपाल सरकारका सबै आधिकारिक वेबसाइट, एउटै खोजमा',
  },
  description: {
    en: 'A fast, bilingual (English and नेपाली) directory of official Government of Nepal websites. Search by English, Devanagari or romanised Nepali: passport, malpot, loksewa, PAN.',
    ne: 'नेपाल सरकारका सबै आधिकारिक वेबसाइटको छिटो, द्विभाषी निर्देशिका। अंग्रेजी, देवनागरी वा रोमन नेपालीमा खोज्नुहोस्: राहदानी, मालपोत, लोक सेवा, PAN।',
  },
} as const

const MAP = {
  title: { en: 'Local government map · Nepali Registry', ne: 'स्थानीय तहको नक्सा · नेपाली रजिस्ट्री' },
  description: {
    en: 'Explore Nepal’s provinces, districts, municipalities and wards, open local government websites or look up a former VDC or municipal ward.',
    ne: 'नेपालका प्रदेश, जिल्ला, स्थानीय तह र वडा नक्सामा हेर्नुहोस्। स्थानीय तहको वेबसाइट खोल्नुहोस् वा साबिकको गाविस वा नगरपालिकाको वडा खोज्नुहोस्।',
  },
}

const METHOD = {
  title: {
    en: 'How it works: how the directory is verified · Nepali Registry',
    ne: 'कसरी काम गर्छ: निर्देशिका कसरी प्रमाणित हुन्छ · नेपाली रजिस्ट्री',
  },
  description: {
    en: 'How Nepali Registry finds official .gov.np addresses, checks them against DNS and the Internet Archive, and keeps the directory honest.',
    ne: 'नेपाली रजिस्ट्रीले आधिकारिक .gov.np ठेगाना कसरी भेट्छ, DNS र इन्टरनेट आर्काइभमा जाँच्छ, र निर्देशिका इमानदार राख्छ।',
  },
} as const

const REVIEW = {
  title: { en: 'Review submissions · Nepali Registry', ne: 'पेस गरिएका लिंकको समीक्षा · नेपाली रजिस्ट्री' },
  description: {
    en: 'Private review queue for suggested Government of Nepal links.',
    ne: 'सुझाइएका सरकारी लिंकको निजी समीक्षा सूची।',
  },
} as const

const NOT_FOUND = {
  title: { en: 'Page not found · Nepali Registry', ne: 'पृष्ठ भेटिएन · नेपाली रजिस्ट्री' },
  description: {
    en: 'This address is not in the Nepali Registry. Search the directory of official Government of Nepal websites.',
    ne: 'यो ठेगाना नेपाली रजिस्ट्रीमा छैन। नेपाल सरकारका आधिकारिक वेबसाइटको निर्देशिकामा खोज्नुहोस्।',
  },
} as const

function abs(path: string) {
  return `${SITE}${path === '/' ? '/' : path}`
}

function officeCopy(slug: string, lang: Lang) {
  const canonical = canonicalSlug(slug)
  const portal = canonical ? portalById.get(canonical) : undefined
  if (!portal || canonical !== slug) return null
  const name = lang === 'ne' ? portal.nameNe : portal.nameEn
  const desc = lang === 'ne' ? portal.descNe : portal.descEn
  const host = hostOf(portal.url)
  const title = `${name} · ${BRAND[lang]}`
  const description = clip(lang === 'ne' ? `${name} (${host})। ${desc}` : `${portal.nameEn} (${host}): ${desc}`)
  return { portal, title, description, host }
}

function websiteId() {
  return `${SITE}/#website`
}

function orgId() {
  return `${SITE}/#organization`
}

function homeGraph(lang: Lang, url: string, title: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId(),
        name: BRAND.en,
        alternateName: BRAND.ne,
        url: `${SITE}/`,
        logo: `${SITE}/icon-512.png`,
        description: HOME.description.en,
        disambiguatingDescription: 'Independent directory. Not affiliated with the Government of Nepal.',
      },
      {
        '@type': 'WebSite',
        '@id': websiteId(),
        name: BRAND[lang],
        alternateName: BRAND[lang === 'ne' ? 'en' : 'ne'],
        url: `${SITE}/`,
        inLanguage: ['en', 'ne'],
        publisher: { '@id': orgId() },
        description: HOME.description[lang],
      },
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: title,
        description,
        inLanguage: lang,
        isPartOf: { '@id': websiteId() },
        about: { '@id': orgId() },
      },
    ],
  }
}

function pageGraph(lang: Lang, url: string, title: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: title,
        description,
        inLanguage: lang,
        isPartOf: { '@id': websiteId() },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: BRAND[lang], item: abs(localizedPath('/', lang)) },
          { '@type': 'ListItem', position: 2, name: title.split(' · ')[0], item: url },
        ],
      },
    ],
  }
}

function officeGraph(
  lang: Lang,
  url: string,
  title: string,
  description: string,
  office: { nameEn: string; nameNe: string; url: string; descEn: string; descNe: string },
) {
  const name = lang === 'ne' ? office.nameNe : office.nameEn
  const officeId = `${url}#office`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: title,
        description,
        inLanguage: lang,
        isPartOf: { '@id': websiteId() },
        about: { '@id': officeId },
      },
      {
        '@type': 'GovernmentOrganization',
        '@id': officeId,
        name: office.nameEn,
        alternateName: office.nameNe,
        url: office.url,
        description: lang === 'ne' ? office.descNe : office.descEn,
        areaServed: { '@type': 'Country', name: 'Nepal' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: BRAND[lang], item: abs(localizedPath('/', lang)) },
          { '@type': 'ListItem', position: 2, name, item: url },
        ],
      },
    ],
  }
}

/** Metadata for a logical route (`/`, `/method`, `/registry/nrb`) in one language. */
export function seoFor(logical: string, lang: Lang): PageSeo {
  const route = logicalPath(logical)
  const publicPath = localizedPath(route, lang)
  const url = abs(publicPath)

  if (route === '/') {
    const title = HOME.title[lang]
    const description = HOME.description[lang]
    return { lang, logical: route, publicPath, url, title, description, robots: null, jsonLd: homeGraph(lang, url, title, description), indexable: true }
  }
  if (route === '/method' || route === '/map') {
    const page = route === '/map' ? MAP : METHOD
    const title = page.title[lang]
    const description = page.description[lang]
    return { lang, logical: route, publicPath, url, title, description, robots: null, jsonLd: pageGraph(lang, url, title, description), indexable: true }
  }
  if (route === '/review') {
    return {
      lang,
      logical: route,
      publicPath: '/review',
      url: abs('/review'),
      title: REVIEW.title[lang],
      description: REVIEW.description[lang],
      robots: 'noindex, nofollow',
      jsonLd: null,
      indexable: false,
    }
  }

  const slug = detailSlug(route)
  const office = slug ? officeCopy(slug, lang) : null
  if (office) {
    return {
      lang,
      logical: route,
      publicPath,
      url,
      title: office.title,
      description: office.description,
      robots: null,
      jsonLd: officeGraph(lang, url, office.title, office.description, office.portal),
      indexable: true,
    }
  }

  return {
    lang,
    logical: route,
    publicPath,
    url: abs(localizedPath('/', lang)),
    title: NOT_FOUND.title[lang],
    description: NOT_FOUND.description[lang],
    robots: 'noindex, follow',
    jsonLd: null,
    indexable: false,
  }
}

function canonicalFor(seo: PageSeo): string | null {
  if (seo.logical === '/404' || (!seo.indexable && seo.logical !== '/review')) return null
  return seo.url
}

export function titleFor(path: string, lang: Lang = 'en'): string {
  return seoFor(logicalPath(path), lang).title
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Head tags written into each prerendered document, between the seo markers. */
export function seoHeadHtml(logical: string, lang: Lang): string {
  const seo = seoFor(logical, lang)
  const enUrl = abs(localizedPath(seo.logical, 'en'))
  const neUrl = abs(localizedPath(seo.logical, 'ne'))
  const json = seo.jsonLd ? JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c') : ''
  const locale = lang === 'ne' ? 'ne_NP' : 'en_US'
  const localeAlt = lang === 'ne' ? 'en_US' : 'ne_NP'
  return [
    `<title>${escape(seo.title)}</title>`,
    seo.robots ? `<meta name="robots" content="${seo.robots}" />` : '',
    canonicalFor(seo) ? `<link rel="canonical" href="${canonicalFor(seo)}" />` : '',
    seo.indexable ? `<link rel="alternate" hreflang="en" href="${enUrl}" />` : '',
    seo.indexable ? `<link rel="alternate" hreflang="ne" href="${neUrl}" />` : '',
    seo.indexable ? `<link rel="alternate" hreflang="x-default" href="${enUrl}" />` : '',
    `<meta name="description" content="${escape(seo.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Nepali Registry" />`,
    `<meta property="og:locale" content="${locale}" />`,
    `<meta property="og:locale:alternate" content="${localeAlt}" />`,
    `<meta property="og:title" content="${escape(seo.title)}" />`,
    `<meta property="og:description" content="${escape(seo.description)}" />`,
    `<meta property="og:url" content="${seo.url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escape(OG_IMAGE_ALT[lang])}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(seo.title)}" />`,
    `<meta name="twitter:description" content="${escape(seo.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:image:alt" content="${escape(OG_IMAGE_ALT[lang])}" />`,
    json ? `<script type="application/ld+json" id="nr-jsonld">${json}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n    ')
}

function setMeta(selector: string, attr: string, value: string) {
  document.querySelector(selector)?.setAttribute(attr, value)
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`
  let el = document.querySelector(sel)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    if (hreflang) el.setAttribute('hreflang', hreflang)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/** Keep the document head in step after client-side navigation or a language switch. */
export function applyDocumentSeo(logical: string, lang: Lang) {
  const seo = seoFor(logical, lang)
  document.documentElement.lang = lang
  document.title = seo.title
  setMeta('meta[name="description"]', 'content', seo.description)
  setMeta('meta[property="og:title"]', 'content', seo.title)
  setMeta('meta[property="og:description"]', 'content', seo.description)
  setMeta('meta[property="og:url"]', 'content', seo.url)
  setMeta('meta[property="og:locale"]', 'content', lang === 'ne' ? 'ne_NP' : 'en_US')
  setMeta('meta[property="og:locale:alternate"]', 'content', lang === 'ne' ? 'en_US' : 'ne_NP')
  setMeta('meta[property="og:image"]', 'content', OG_IMAGE)
  setMeta('meta[property="og:image:alt"]', 'content', OG_IMAGE_ALT[lang])
  setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image')
  setMeta('meta[name="twitter:title"]', 'content', seo.title)
  setMeta('meta[name="twitter:description"]', 'content', seo.description)
  setMeta('meta[name="twitter:image"]', 'content', OG_IMAGE)
  setMeta('meta[name="twitter:image:alt"]', 'content', OG_IMAGE_ALT[lang])
  const canonical = canonicalFor(seo)
  if (canonical) upsertLink('canonical', canonical)
  else document.querySelector('link[rel="canonical"]')?.remove()
  if (seo.indexable) {
    upsertLink('alternate', abs(localizedPath(seo.logical, 'en')), 'en')
    upsertLink('alternate', abs(localizedPath(seo.logical, 'ne')), 'ne')
    upsertLink('alternate', abs(localizedPath(seo.logical, 'en')), 'x-default')
  }
  let robots = document.querySelector('meta[name="robots"]')
  if (seo.robots) {
    if (!robots) {
      robots = document.createElement('meta')
      robots.setAttribute('name', 'robots')
      document.head.appendChild(robots)
    }
    robots.setAttribute('content', seo.robots)
  } else {
    robots?.remove()
  }
  let script = document.getElementById('nr-jsonld')
  if (seo.jsonLd) {
    if (!script) {
      script = document.createElement('script')
      script.id = 'nr-jsonld'
      script.setAttribute('type', 'application/ld+json')
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(seo.jsonLd)
  } else {
    script?.remove()
  }
}
