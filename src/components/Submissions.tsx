import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useApp } from '../state'
import { hostOf, portals } from '../data/portals'
import { services } from '../data/services'
import { useFocusTrap } from '../lib/useFocusTrap'
import { LIMITS, cleanText, hostKey, parseGovLink, type PendingSubmission, type SubmissionError } from '../lib/submission'
import { api, errorCode } from '../lib/submissions'
import { Icon } from './Icons'

const KNOWN = new Set([...portals, ...services].map((x) => hostKey(new URL(x.url).hostname)))

const FIELD_OF: Partial<Record<SubmissionError, 'url' | 'name' | 'desc'>> = {
  invalid_url: 'url',
  not_gov_np: 'url',
  duplicate: 'url',
  already_submitted: 'url',
  invalid_name: 'name',
  invalid_desc: 'desc',
}

export function SubmitButton({ onClick, primary = false }: { onClick: () => void; primary?: boolean }) {
  const { t } = useApp()
  return (
    <button type="button" className={`btn submit-btn ${primary ? 'btn-primary' : 'btn-quiet'}`} aria-haspopup="dialog" onClick={onClick}>
      <Icon name="plus" size={16} />
      {t('submitLink')}
    </button>
  )
}

export function SubmitDialog({ onClose, onView }: { onClose: () => void; onView: () => void }) {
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
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    fetchToken().catch((e) => setError(errorCode(e)))
    return () => {
      document.body.style.overflow = prev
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
      setDone(true)
      void submissions.refresh()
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

export function SubmittedList({ formatDate, onSubmit }: { formatDate: (iso: string) => string; onSubmit: () => void }) {
  const { t, submissions } = useApp()
  const { status, pending } = submissions
  return (
    <div className="submitted">
      <div className="submitted-head">
        <p>{t('submittedIntro')}</p>
        <SubmitButton onClick={onSubmit} primary />
      </div>
      {status === 'loading' ? (
        <p className="dir-empty" role="status">{t('loading')}</p>
      ) : status === 'unavailable' ? (
        <p className="dir-empty" role="status">{t('err_unavailable')}</p>
      ) : pending.length === 0 ? (
        <p className="dir-empty">{t('noSubmitted')}</p>
      ) : (
        <ul className="grid" role="list">
          {pending.map((s) => (
            <PendingCard key={s.id} item={s} formatDate={formatDate} />
          ))}
        </ul>
      )}
    </div>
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
