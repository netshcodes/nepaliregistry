import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { num, type Lang } from '../i18n'
import { useRouter, Link } from '../lib/router'
import { useApp } from '../state'
import { Header, MobileRegistryLink } from './Header'
import { Icon } from './Icons'
import source from '../data/mapSource.json'
import { fold, normalize } from '../lib/fuzzy'
import { localizedPath } from '../lib/langPath'
import './LocalMap.css'

type Name = Record<Lang, string>
type Place = Name & { type?: Name; wards?: number; host?: string }
type Places = Record<string, Place>
type Layer = { size: [number, number]; regions: Record<string, [string, number, number]> }
type Layers = Record<string, Layer>
type Destinations = (string | null)[]
type OldWards = Record<string, Destinations>
type HistoryData = Record<string, Record<string, Record<string, OldWards>>>

function subscribe(fn: () => void) {
  window.addEventListener('hashchange', fn)
  return () => window.removeEventListener('hashchange', fn)
}

// Country, district and historical layers load independently, only when needed.
function useData<T,>(file: string) {
  const { t } = useApp()
  const [result, setResult] = useState<{ file: string; data?: T }>()
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (!file) return
    const abort = new AbortController()
    fetch(`/map/${file}.json`, { signal: abort.signal })
      .then(response => {
        if (!response.ok) throw Error(response.statusText)
        return response.json()
      })
      .then(record => {
        if (!record?.data) throw Error(file)
        if (!abort.signal.aborted) setResult({ file, data: record.data })
      })
      .catch(() => { if (!abort.signal.aborted) setResult({ file }) })
    return () => abort.abort()
  }, [file, attempt])
  const current = result?.file === file ? result : undefined
  const status = <p role="status" className="map-status">
    {current ? <>{t('mapError')} <button onClick={() => { setResult(undefined); retry(attempt + 1) }}>{t('mapRetry')}</button></> : t('mapLoading')}
  </p>
  return { data: current?.data, status }
}

function useNames(places: Places) {
  const { lang, t } = useApp()
  const name = (id: string) => {
    if (!id) return t('mapCountry')
    if (id.length === 7) return t('mapWard') + ' ' + num(Number(id.slice(5)), lang)
    return places[id][lang]
  }
  const fullName = (id: string) => [name(id), places[id]?.type?.[lang]].filter(Boolean).join(' ')
  return { name, fullName }
}

function CopyAddress({ places, id }: { places: Places; id: string }) {
  const { lang, t } = useApp()
  const { name, fullName } = useNames(places)
  const [state, setState] = useState<'ready' | 'copied' | 'manual'>('ready')
  const address = [id.length === 7 && name(id), fullName(id.slice(0, 5)), name(id.slice(0, 3)), name(id[0]), t('mapCountry')]
  const url = new URL(localizedPath('/map', lang), source.url)
  url.hash = id
  const text = address.filter(Boolean).join(', ') + '\n' + source.publisher + ' · ' + url.href

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('manual')
    }
  }

  return <div className="map-copy" aria-live="polite">
    <button onClick={copy}><Icon name={state === 'copied' ? 'check' : 'copy'} size={16} />
      {state === 'copied' ? t('mapCopied') : t('mapCopy')}
    </button>
    {state === 'manual' && <label>{t('copyFailed')}
      <textarea readOnly value={text} onFocus={e => e.target.select()} />
    </label>}
  </div>
}

function Website({ place }: { place: Place }) {
  const { t } = useApp()
  return <a className="map-site" href={`https://${place.host}/`} target="_blank" rel="noopener noreferrer">
    <Icon name="globe" /> <span>{t('mapSite')}<small>{place.host}</small></span><Icon name="arrowUpRight" />
  </a>
}

type RegionProps = { places: Places; selected: string }
type Highlight = { active: string; highlight: (id: string) => void }

function Drawing({ layer, selected, places, active, highlight, targets }: RegionProps & Highlight & {
  layer: Layer; targets: string[]
}) {
  const { t, lang } = useApp()
  const { navigate } = useRouter()
  const { name } = useNames(places)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState([0, 0])
  const drag = useRef<{ x: number; y: number; origin: number[]; moved: boolean } | null>(null)
  const [width, height] = layer.size
  const ids = Object.keys(layer.regions).filter(id => !id.endsWith('00')).sort()
  const parks = Object.keys(layer.regions).filter(id => id.endsWith('00'))
  const country = ids[0].length === 1
  const focus = active && layer.regions[active] ? active : selected.length === 7 ? selected : ''
  const rescale = (factor: number) => {
    setZoom(factor)
    setPan(factor === 1 ? [0, 0] : pan.map(value => value * (factor - 1) / (zoom - 1 || 1)))
  }

  return <div className="map-canvas">
    <svg className="map-drawing" data-edition={source.edition} viewBox={`-32 -32 ${width + 64} ${height + 64}`} aria-hidden="true"
      style={{ touchAction: zoom > 1 ? 'none' : 'pan-y', cursor: zoom > 1 ? 'grab' : undefined }}
      onPointerDown={e => {
        drag.current = { x: e.clientX, y: e.clientY, origin: pan, moved: false }
      }}
      onPointerMove={e => {
        const start = drag.current
        if (zoom === 1 || !start) return
        const delta = [e.clientX - start.x, e.clientY - start.y]
        if (!start.moved && Math.hypot(...delta) < 5) return
        start.moved = true
        e.currentTarget.setPointerCapture(e.pointerId)
        const bounds = e.currentTarget.getBoundingClientRect()
        const units = Math.max((width + 64) / bounds.width, (height + 64) / bounds.height)
        setPan(delta.map((d, i) => {
          const max = ((i ? height : width) + 64) * (zoom - 1) / 2
          return Math.max(-max, Math.min(max, start.origin[i] + d * units))
        }))
      }}
      onPointerCancel={() => { drag.current = null }}
      onPointerUp={() => { drag.current = null }}
      onPointerLeave={() => { highlight(''); drag.current = null }}>
      <metadata>{source.publisher} · {source.url} · {source.edition}</metadata>
      <g style={{ transformOrigin: 'center', transform: `translate(${pan[0]}px, ${pan[1]}px) scale(${zoom})`, transformBox: 'view-box' }}>
        {parks.map(id => <path key={id} d={layer.regions[id][0]} className="map-park" />)}
        {ids.map((id, i) => {
          const [path, x, y] = layer.regions[id]
          const marked = id === focus || targets.some(target => target.startsWith(id))
          const label = num(id.length === 7 ? Number(id.slice(5)) : i + 1, lang)
          return <g key={id} className={`map-region shade-${i % 7} ${marked ? 'is-active' : ''}`}
            onPointerEnter={() => highlight(id)} onPointerLeave={() => highlight('')}
            onClick={() => { if (!drag.current?.moved) navigate('#' + id) }}>
            <title>{name(id)}</title>
            <path d={path} />
            {country && <text x={x} y={y} className="province-name">{name(id)}</text>}
            <text x={x} y={y} className={country ? 'province-number' : undefined}>{label}</text>
          </g>
        })}
      </g>
    </svg>
    <div className="map-compass" aria-hidden="true">N<svg width="18" height="26" viewBox="0 0 18 26">
      <path d="M9 0 18 26 9 20Z" fill="currentColor" /><path d="M9 0 0 26 9 20Z" fill="var(--crimson)" />
    </svg></div>
    <div className="map-tools">
      <button aria-label={t('mapZoomIn')} disabled={zoom >= 4} onClick={() => rescale(zoom + 1)}><Icon name="plus" /></button>
      <button aria-label={t('mapZoomOut')} disabled={zoom <= 1} onClick={() => rescale(zoom - 1)}><Icon name="minus" /></button>
      <button aria-label={t('mapFit')} onClick={() => rescale(1)}><Icon name="fit" /></button>
    </div>
    <a className="local-map-credit" href={source.url} target="_blank" rel="noopener noreferrer">{source.publisher}</a>
    {focus && <span className="map-tooltip">{name(focus)}</span>}
  </div>
}

function FormerWards({ records, selected }: { records: HistoryData; selected: string }) {
  const { t, lang } = useApp()
  const matches = useMemo(() => Object.entries(records).map(([year, districts]) => {
    const rows = []
    for (const [district, areas] of Object.entries(districts)) {
      for (const [area, wards] of Object.entries(areas)) {
        const old = Object.keys(wards).filter(w => wards[w].includes(selected))
        if (old.length) rows.push({ district, area, old })
      }
    }
    return { year, rows }
  }), [records, selected])

  return <div className="map-reverse">
    <h3>{t('mapWard')} {num(+selected.slice(5), lang)} · {t('mapOld')}</h3>
    {matches.map(({ year, rows }) => <div key={year}>
      <strong>{num(+year, lang)}</strong>
      {!rows.length && <p>{t('mapNoHistory')}</p>}
      {rows.map(({ district, area, old }) => <p key={district + area}>{area} · {t('mapWard')}{' '}
        {old.map(w => <Link key={w} href={'#' + new URLSearchParams({ old: year, district, area, ward: w })}>
          {num(+w, lang)}
        </Link>)}
      </p>)}
    </div>)}
  </div>
}

function searchPlaces(places: Places, query: string) {
  // Accept a trailing ward number in either script, with or without the word "ward".
  const text = normalize(query).replace(/[०-९]/g, digit => String(digit.charCodeAt(0) - 0x966))
  const match = /(?:^| )(?:(?:ward|वडा) *)?(\d+)$/.exec(text)
  const number = match ? Number(match[1]) : null
  const phrase = match ? text.slice(0, match.index) : text
  const needle = fold(phrase)
  if (!needle && number === null) return []
  const results: string[] = []
  for (const [id, place] of Object.entries(places)) {
    if (number !== null && (!place.wards || number < 1 || number > place.wards)) continue
    if (needle && ![place.en, place.ne].some(label => fold(normalize(label)).includes(needle))) continue
    results.push(number === null ? id : id + String(number).padStart(2, '0'))
  }
  return results
}

function Browse({ places, selected, active, highlight, historyData }: RegionProps & Highlight & { historyData?: HistoryData }) {
  const { lang, t } = useApp()
  const { name, fullName } = useNames(places)
  const [query, setQuery] = useState('')
  const level = selected.length
  const local = selected.slice(0, 5)
  const place = places[local]
  const filter = query.trim().toLowerCase()
  const options = useMemo(() => {
    if (filter) return searchPlaces(places, filter)
    const nextLevel = level === 0 ? 1 : level + 2
    return Object.keys(places).filter(id => id.startsWith(selected) && id.length === nextLevel)
  }, [places, selected, level, filter])
  const title = !level ? t('mapProvinces') : level === 1 ? t('mapDistricts') : t('mapLocals')
  const context = (id: string) => id.length === 1 ? t('mapProvince')
    : id.length === 3 ? t('mapDistrict') + ' · ' + name(id[0]) : name(id.slice(0, 3)) + ' · ' + name(id[0])

  return <>
    <label className="map-search" data-edition={source.edition}>
      <Icon name="search" size={19} />
      <input type="search" value={query} onChange={e => setQuery(e.target.value)}
        aria-label={t('mapSearch')} placeholder={t('mapPlaceholder')} />
    </label>
    {!filter && level >= 5 ? <>
      <h2>{fullName(local)}</h2>
      <Website place={place} />
      <CopyAddress id={selected} places={places} key={lang} />
      {level === 7 && historyData && <FormerWards records={historyData} selected={selected} />}
      <div className="map-wards" role="group" aria-label={t('mapWards')}>
        {Array.from({ length: place.wards! }, (_, i) => {
          const id = local + String(i + 1).padStart(2, '0')
          return <Link key={id} href={'#' + id} aria-label={name(id)} aria-current={id === selected ? 'location' : undefined}
            className={id === active ? 'is-active' : ''} onPointerEnter={() => highlight(id)} onPointerLeave={() => highlight('')}
            onFocus={() => highlight(id)} onBlur={() => highlight('')}>{num(i + 1, lang)}</Link>
        })}
      </div>
    </> : <>
      {!filter && <h2>{title} <small>{num(options.length, lang)}</small></h2>}
      {filter === source.edition ? (
        <p className="map-edition" role="status">
          <a href={source.url}>{source.publisher}</a> · {t('mapEdition')} <code>{source.edition}</code>
        </p>
      ) : !options.length && <p role="status">{t('noMatches')}</p>}
      <div className="map-list" key={filter}>
        {options.map((id, i) => <Link key={id} href={'#' + id} className={active === id ? 'is-active' : ''}
          onPointerEnter={() => highlight(id)} onPointerLeave={() => highlight('')} onClick={() => setQuery('')}
          onFocus={() => highlight(id)} onBlur={() => highlight('')}>
          {!filter && <span className={'map-key shade-' + (i % 7)}><span className={level ? undefined : 'province-number'}>{num(i + 1, lang)}</span></span>}
          <span>
            {id.length === 7 && name(id.slice(0, 5)) + ' · '}{name(id)}
            {filter && <small>{context(id)}</small>}
            {!filter && places[id].type && <small>{places[id].type[lang]}</small>}
          </span>
          <Icon name="arrowRight" size={17} />
        </Link>)}
      </div>
    </>}
  </>
}

function Lookup({ places, records, params, destinations }: {
  places: Places; records: HistoryData; params: URLSearchParams; destinations: Destinations
}) {
  const { t, lang } = useApp()
  const { name, fullName } = useNames(places)
  const { navigate } = useRouter()
  const year = params.get('old') === '2014' ? '2014' : '2011'
  const district = params.get('district') || ''
  const area = params.get('area') || ''
  const ward = params.get('ward') || ''
  const districts = records[year]
  const areas = districts[district] || {}
  const wards = areas[area] || {}
  const matches = destinations.filter(id => id !== null)
  function change(old: string, district = '', area = '', ward = '') {
    const next = new URLSearchParams({ old })
    if (district) next.set('district', district)
    if (area) next.set('area', area)
    if (ward) next.set('ward', ward)
    navigate('#' + next)
  }
  return <div className="map-lookup">
    <p>{t('mapOldHint')}</p>
    <label>{t('mapYear')}
      <select value={year} onChange={e => change(e.target.value)}>
        {Object.keys(records).map(y => <option value={y} key={y}>{num(+y, lang)}</option>)}
      </select>
    </label>
    <label>{t('mapOldDistrict')}
      <select value={district} onChange={e => change(year, e.target.value)}>
        <option value="">{t('mapChoose')}</option>
        {Object.keys(districts).sort().map(x => <option key={x}>{x}</option>)}
      </select>
    </label>
    <label>{t('mapOldPlace')}
      <select disabled={!district} value={area} onChange={e => change(year, district, e.target.value)}>
        <option value="">{t('mapChoose')}</option>
        {Object.keys(areas).sort().map(x => <option key={x}>{x}</option>)}
      </select>
    </label>
    <label>{t('mapOldWard')}
      <select disabled={!area} value={ward} onChange={e => change(year, district, area, e.target.value)}>
        <option value="">{t('mapChoose')}</option>
        {Object.keys(wards).map(x => <option key={x} value={x}>{num(+x, lang)}</option>)}
      </select>
    </label>
    {area && !ward && <p className="map-preview">{t('mapPreview')}</p>}
    {ward && <div className="map-results" aria-live="polite">
      {matches.length > 0 && <h3>{t('mapResult')}</h3>}
      {matches.length > 1 && <p>{t('mapSplit')}</p>}
      {(!destinations.length || destinations.includes(null)) && <p>{t('mapUnknown')}</p>}
      {matches.map(id => <div key={id}>
        <Link href={'#' + id}><span>{fullName(id.slice(0, 5))} · {name(id)}
          <small>{name(id.slice(0, 3))} · {name(id[0])}</small></span><Icon name="arrowRight" /></Link>
        <Website place={places[id.slice(0, 5)]} />
        <CopyAddress id={id} places={places} key={lang} />
      </div>)}
    </div>}
  </div>
}

function Explorer({ places }: { places: Places }) {
  const { t } = useApp()
  const { name } = useNames(places)
  const hash = useSyncExternalStore(subscribe, () => location.hash.slice(1), () => '')
  const params = new URLSearchParams(hash)
  const old = params.has('old')
  const history = useData<HistoryData>(old || /^\d{7}$/.test(hash) ? 'history' : '')
  const [hover, setHover] = useState({ hash: '', id: '' })
  const active = hover.hash === hash ? hover.id : ''
  const highlight = (id: string) => setHover({ hash, id })
  const year = params.get('old') === '2014' ? '2014' : '2011'
  const area = history.data?.[year]?.[params.get('district') || '']?.[params.get('area') || '']
  const ward = params.get('ward')
  const rows = ward ? area?.[ward] : Object.values(area ?? {}).flat()
  const destinations: Destinations = Array.isArray(rows) ? [...new Set(rows)] : []
  const targets = old ? destinations.filter(code => code !== null) : []
  // Show all matches on the most detailed layer they share, including splits across local levels.
  const common = [7, 5, 3, 1].find(n => targets.every(code => code.slice(0, n) === targets[0].slice(0, n)))
  const id = old ? targets[0]?.slice(0, common ?? 0) || '' : hash
  const validWard = /^\d{7}$/.test(id) && +id.slice(5) >= 1 && +id.slice(5) <= (places[id.slice(0, 5)]?.wards ?? 0)
  const selected = Object.hasOwn(places, id) || validWard ? id : ''
  const parent = selected.slice(0, 5)
  const layers = useData<Layers>(parent.length < 3 ? 'country' : parent.slice(0, 3))
  const layer = layers.data?.[parent]
  const crumbs = [0, 1, 3, 5, 7].filter(n => n <= selected.length).map(n => selected.slice(0, n))
  const shared = { places, selected, active, highlight }

  return <>
    <div className="map-heading">
      <h1>{t('mapTitle')}</h1>
      <nav className="map-mode" aria-label={t('mapTitle')}>
        <Link href={'#' + (selected || 'nepal')} aria-current={!old ? 'page' : undefined}><Icon name="map" size={18} />{t('mapBrowse')}</Link>
        <Link href="#old=2011" aria-current={old ? 'page' : undefined}><Icon name="history" size={18} />{t('mapLookup')}</Link>
      </nav>
    </div>
    <div className="map-body">
      <div className="map-stage">
        <nav className="map-breadcrumb" aria-label={t('mapBrowse')} aria-live="polite">
          {crumbs.map(k => <Link key={k} href={'#' + (k || 'nepal')} aria-current={k === selected ? 'location' : undefined}>{name(k)}</Link>)}
        </nav>
        {layer ? <Drawing key={parent} layer={layer} targets={targets} {...shared} /> : layers.status}
      </div>
      <section className="map-side" data-edition={source.edition} key={old ? 'old' : selected} aria-label={old ? t('mapLookup') : t('mapBrowse')}>
        {old ? history.data ? <Lookup places={places} records={history.data} params={params} destinations={destinations} /> : history.status
          : <><Browse {...shared} historyData={history.data} />{validWard && !history.data && history.status}</>}
      </section>
    </div>
  </>
}

export function LocalMap() {
  const { t } = useApp()
  const places = useData<Places>('places')
  return <div className="hero-wrap">
    <div className="hero-panel map-page">
      <Header />
      <div className="map-inner">
        {places.data ? <Explorer places={places.data} /> : <><h1>{t('mapTitle')}</h1>{places.status}</>}
        <details className="map-credits">
          <summary>{t('mapCredits')}</summary>
          <p>{t('mapNote')}</p>
          <a href="https://github.com/Lalitgis/nepalboundaries">Lalit BC</a> ·{' '}
          <a href="https://github.com/Suraj1127/nepal_wards_mapping">World Bank</a> ·{' '}
          <a href="https://github.com/ritushishir/nepali-canonical">Nepali Canonical</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) ·{' '}
          <a href="https://github.com/openknowledgenp/local-level-website-details">Open Knowledge Nepal</a> ·{' '}
          <a href="https://gpo.gov.np/pages/postal-code-1259614658/">GPO</a>
        </details>
        <MobileRegistryLink />
      </div>
    </div>
  </div>
}
