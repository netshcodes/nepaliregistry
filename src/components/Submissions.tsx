import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useApp } from '../state'
import { hostOf, portals } from '../data/portals'
import { services } from '../data/services'
import { useFocusTrap } from '../lib/useFocusTrap'
import { LIMITS, cleanText, hostKey, parseGovLink, type PendingSubmission, type SubmissionError } from '../lib/submission'
import { api, errorCode } from '../lib/submissions'
import { Icon } from './Icons'
import { Both } from './Both'
import { formatCheckDate } from './Directory'

const KNOWN = new Set([...portals, ...services].map((x) => hostKey(new URL(x.url).hostname)))

const FIELD_OF: Partial<Record<SubmissionError, 'url' | 'name' | 'desc'>> = {
  invalid_url: 'url',
  not_gov_np: 'url',
  duplicate: 'url',
  already_submitted: 'url',
  invalid_name: 'name',
  invalid_desc: 'desc',
}

function SubmitDialog({ onClose, onView }: { onClose: () => void; onView: () => void }) {
  const { t, submissions } = useApp()
  const panel = useRef<HTMLDivElement>(null)
  const urlRef = useRef<HTMLInputElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const descRef = useRef<HTMLTextAreaElement>(null)
  const doneRef = useRef<HTMLButtonElement>(null)
  const id = useId()
  const [url, setUrl] = useState('')
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [website, setWebsite] = useState('')
  const [error, setError] = useState<SubmissionError | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const token = useRef<Promise<{ value: string; at: number }> | null>(null)

  useFocusTrap(panel, true, onClose)
  useEffect(() => {
    const root = document.getElementById('root')
    const opener = document.activeElement as HTMLElement | null
    root?.setAttribute('inert', '')
    return () => {
      root?.removeAttribute('inert')
      // The focus trap restores focus before this cleanup lifts inert, so do it again here.
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true })
    }
  }, [])

  const fetchToken = useCallback(() => {
    token.current ??= api<{ token: string }>('/api/submissions/token').then(
      (body) => ({ value: body.token, at: Date.now() }),
      (e) => {
        token.current = null
        throw e
      },
    )
    return token.current
  }, [])

  useEffect(() => {
    urlRef.current?.focus()
    const body = document.body.style
    const prev = { overflow: body.overflow, paddingRight: body.paddingRight }
    const gutter = window.innerWidth - document.documentElement.clientWidth
    body.overflow = 'hidden'
    if (gutter > 0) body.paddingRight = `${gutter}px`
    fetchToken().catch((e) => setError(errorCode(e)))
    return () => {
      body.overflow = prev.overflow
      body.paddingRight = prev.paddingRight
    }
  }, [fetchToken])

  useEffect(() => {
    if (done) doneRef.current?.focus()
  }, [done])

  const show = (code: SubmissionError) => {
    setError(code)
    const field = FIELD_OF[code]
    if (field) ({ url: urlRef, name: nameRef, desc: descRef })[field].current?.focus()
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setError(null)
    const link = parseGovLink(url)
    if (!link.ok) return show(link.error)
    if (KNOWN.has(link.host) || submissions.approved.some((p) => hostKey(new URL(p.url).hostname) === link.host)) return show('duplicate')
    if (cleanText(name, LIMITS.name) === null) return show('invalid_name')
    if (cleanText(desc, LIMITS.desc, { required: false }) === null) return show('invalid_desc')
    setBusy(true)
    try {
      const current = await fetchToken()
      // The server refuses forms filled faster than a person can type.
      const wait = 2_200 - (Date.now() - current.at)
      if (wait > 0) await new Promise((r) => setTimeout(r, wait))
      await api('/api/submissions', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url: link.url, name, desc, website, token: current.value }),
      })
      token.current = null
      await submissions.refresh()
      setDone(true)
    } catch (err) {
      const code = errorCode(err)
      if (code === 'expired') {
        token.current = null
        fetchToken().catch(() => {})
      }
      setBusy(false)
      show(code)
      return
    }
    setBusy(false)
  }

  const field = error ? FIELD_OF[error] : undefined
  const describe = (f: 'url' | 'name' | 'desc', hint?: string) => [hint, field === f ? `${id}-error` : undefined].filter(Boolean).join(' ') || undefined
  const errorFor = (f: 'url' | 'name' | 'desc' | undefined) =>
    error && field === f ? (
      <p className="form-error" id={`${id}-error`} role="alert">
        {t(`err_${error}`)}
      </p>
    ) : null

  return createPortal(
    <div className="submit-layer">
      <div className="palette-scrim" onClick={onClose} />
      <div ref={panel} className="submit-dialog" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}>
        <div className="submit-head">
          <h2 id={`${id}-title`}>{t('submitLink')}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('close')}>
            <Icon name="close" size={18} />
          </button>
        </div>
        {done ? (
          <div className="submit-done">
            <p role="status">
              <Icon name="check" size={18} />
              {t('submitDone')}
            </p>
            <button ref={doneRef} type="button" className="btn btn-primary submit-btn" onClick={onView}>
              {t('submitView')}
            </button>
          </div>
        ) : (
          <form className="form" onSubmit={onSubmit} noValidate>
            <p className="form-intro">{t('submitIntro')}</p>
            <div className="field">
              <label htmlFor={`${id}-url`}>{t('submitUrl')}</label>
              <input
                ref={urlRef}
                id={`${id}-url`}
                type="text"
                inputMode="url"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                maxLength={LIMITS.url}
                placeholder="example.gov.np"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                aria-invalid={field === 'url' || undefined}
                aria-describedby={describe('url', `${id}-hint`)}
              />
              <p className="field-hint" id={`${id}-hint`}>
                {t('submitUrlHint')}
              </p>
              {errorFor('url')}
            </div>
            <div className="field">
              <label htmlFor={`${id}-name`}>{t('submitName')}</label>
              <input
                ref={nameRef}
                id={`${id}-name`}
                type="text"
                autoComplete="off"
                required
                maxLength={LIMITS.name}
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={field === 'name' || undefined}
                aria-describedby={describe('name')}
              />
              {errorFor('name')}
            </div>
            <div className="field">
              <label htmlFor={`${id}-desc`}>{t('submitDesc')}</label>
              <textarea
                ref={descRef}
                id={`${id}-desc`}
                rows={3}
                maxLength={LIMITS.desc}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                aria-invalid={field === 'desc' || undefined}
                aria-describedby={describe('desc')}
              />
              {errorFor('desc')}
            </div>
            <div className="form-trap" aria-hidden="true">
              <label htmlFor={`${id}-website`}>Website</label>
              <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            {errorFor(undefined)}
            <button type="submit" className="btn btn-primary submit-btn" aria-disabled={busy || undefined}>
              {busy ? t('submitSending') : t('submitSend')}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  )
}

function LinkArt() {
  return (
    <svg className="feat-art link-art" viewBox="0 0 220 220" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="la-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f6fd6" />
          <stop offset="1" stopColor="#0b3a85" />
        </linearGradient>
      </defs>
      <g transform="rotate(7 110 110)">
        <rect x="34" y="40" width="156" height="132" rx="18" fill="rgba(0,12,31,.18)" transform="translate(8 10)" />
        <rect x="34" y="40" width="156" height="132" rx="18" fill="#ffffff" />
        <path d="M52 40h120a18 18 0 0 1 18 18v12H34V58a18 18 0 0 1 18-18Z" fill="url(#la-card)" />
        <circle cx="54" cy="55" r="4" fill="#ffffff" opacity=".8" />
        <circle cx="68" cy="55" r="4" fill="#ffffff" opacity=".6" />
        <circle cx="82" cy="55" r="4" fill="#ffffff" opacity=".4" />
        <rect x="50" y="86" width="124" height="26" rx="13" fill="#e6eefb" />
        <text x="112" y="103.5" textAnchor="middle" fill="#0b3a85" fontFamily="ui-monospace, Menlo, Consolas, monospace" fontSize="13" fontWeight="600">.gov.np</text>
        <rect x="50" y="126" width="92" height="9" rx="4.5" fill="#c9d6ea" />
        <rect x="50" y="144" width="64" height="9" rx="4.5" fill="#dbe4f2" />
      </g>
      <circle cx="172" cy="164" r="28" fill="url(#la-card)" stroke="#ffffff" strokeWidth="4" />
      <path d="M172 152v24M160 164h24" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

const scrollBehavior = (): ScrollBehavior => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')

/** Below the registry: a card that opens the submit form, then the links awaiting verification. */
export function SubmissionsSection() {
  const { lang, submissions } = useApp()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const button = useRef<HTMLButtonElement>(null)
  const pending = submissions.pending

  useEffect(() => {
    const fromHash = () => {
      if (location.hash !== '#submit') return
      history.replaceState(null, '', '#submit-link')
      document.getElementById('submit-link')?.scrollIntoView({ behavior: 'instant', block: 'center' })
      button.current?.focus({ preventScroll: true })
      setOpen(true)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  const view = () => {
    setOpen(false)
    requestAnimationFrame(() => {
      const section = document.getElementById('pending')
      section?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
      document.getElementById('pending-heading')?.focus({ preventScroll: true })
    })
  }

  return (
    <>
      <section className="section featured submit-feature" id="submit-link" aria-labelledby="submit-link-title">
        <article className="feat-card submit-card" data-reveal>
          <div className="feat-copy">
            <span className="badge stack">
              <Both k="submitBadge" />
            </span>
            <h2 className="feat-title stack" id="submit-link-title">
              <Both k="submitTitle" />
            </h2>
            <div className="feat-actions">
              <button ref={button} type="button" className="btn btn-primary btn-lg submit-open" aria-haspopup="dialog" onClick={() => setOpen(true)}>
                <span className="stack">
                  <Both k="submitLink" />
                </span>
              </button>
            </div>
          </div>
          <LinkArt />
        </article>
      </section>
      {pending.length > 0 && (
        <section className="section pending-section" id="pending" aria-labelledby="pending-heading">
          <div className="section-head">
            <h2 className="pending-title stack" id="pending-heading" tabIndex={-1}>
              <Both k="pendingTitle" />
            </h2>
            <p className="section-sub stack">
              <Both k="submittedIntro" />
            </p>
          </div>
          <ul className="grid" role="list">
            {pending.map((item) => (
              <PendingCard key={item.id} item={item} formatDate={(iso) => formatCheckDate(iso, lang)} />
            ))}
          </ul>
        </section>
      )}
      {open && <SubmitDialog onClose={close} onView={view} />}
    </>
  )
}

function PendingCard({ item, formatDate }: { item: PendingSubmission; formatDate: (iso: string) => string }) {
  const { t } = useApp()
  return (
    <li className="card pending-card">
      <div className="card-top">
        <span className="badge pending-badge">
          <Icon name="clock" size={14} />
          {t('awaiting')}
        </span>
      </div>
      <h3 className="card-name" dir="auto">{item.name}</h3>
      {item.desc && <p className="card-desc" dir="auto">{item.desc}</p>}
      <p className="card-checked">
        {t('submittedOn')} <time dateTime={item.submittedOn}>{formatDate(item.submittedOn)}</time>
      </p>
      <div className="card-foot">
        <span className="card-host" lang="en">{hostOf(item.url)}</span>
      </div>
    </li>
  )
}
