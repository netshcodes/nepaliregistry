import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useApp } from '../state'
import { hostOf, type Category, type Verification } from '../data/portals'
import { categoryLabel, num } from '../i18n'
import { CATEGORIES, LIMITS, VERIFICATIONS, parseGovLink, type ReviewSubmission, type SubmissionError } from '../lib/submission'
import { api, errorCode } from '../lib/submissions'
import { Shell } from './Detail'
import { formatCheckDate } from './Directory'
import { Icon } from './Icons'

const KEY = 'nr:review'

function storedKey() {
  try {
    return sessionStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

function storeKey(value: string) {
  try {
    if (value) sessionStorage.setItem(KEY, value)
    else sessionStorage.removeItem(KEY)
  } catch {
    /* keep it in memory only */
  }
}

const auth = (key: string) => ({ authorization: `Bearer ${key}` })

/** The owner's review queue at /review. Nothing here is readable without the review key. */
export function Review() {
  const { t, lang, submissions } = useApp()
  const id = useId()
  const [key, setKey] = useState('')
  const [draft, setDraft] = useState('')
  const [items, setItems] = useState<ReviewSubmission[] | null>(null)
  const [error, setError] = useState<SubmissionError | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)

  const signOut = useCallback(() => {
    storeKey('')
    setKey('')
    setItems(null)
    setNotice('')
  }, [])

  const load = useCallback(
    async (secret: string) => {
      setBusy(true)
      setError(null)
      try {
        const body = await api<{ submissions: ReviewSubmission[] }>('/api/review', { headers: auth(secret) })
        storeKey(secret)
        setKey(secret)
        setDraft('')
        setItems(body.submissions)
      } catch (e) {
        const code = errorCode(e)
        if (code === 'unauthorized') signOut()
        setError(code)
      } finally {
        setBusy(false)
      }
    },
    [signOut],
  )

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.append(meta)
    const saved = storedKey()
    if (saved) void load(saved)
    return () => meta.remove()
  }, [load])

  const onSignIn = (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!draft.trim()) return setError('unauthorized')
    void load(draft.trim())
  }

  const act = async (item: ReviewSubmission, action: 'approve' | 'reject', fields?: object): Promise<SubmissionError | null> => {
    try {
      const body = await api<{ submission: ReviewSubmission }>(`/api/review/${item.id}/${action}`, {
        method: 'POST',
        headers: { ...auth(key), 'content-type': 'application/json' },
        body: JSON.stringify(fields ?? {}),
      })
      setItems((list) => list?.map((x) => (x.id === item.id ? body.submission : x)) ?? null)
      setNotice(`${item.name}: ${t(action === 'approve' ? 'reviewDidApprove' : 'reviewDidReject')}`)
      heading.current?.focus()
      void submissions.refresh()
      return null
    } catch (e) {
      const code = errorCode(e)
      if (code === 'unauthorized') {
        signOut()
        setError(code)
      }
      return code
    }
  }

  const groups = (['pending', 'approved', 'rejected'] as const).map((status) => ({
    status,
    label: t(status === 'pending' ? 'reviewPending' : status === 'approved' ? 'reviewApproved' : 'reviewRejected'),
    list: items?.filter((x) => x.status === status) ?? [],
  }))

  return (
    <Shell>
      <article className="detail review" aria-labelledby={`${id}-title`}>
        <h1 id={`${id}-title`} ref={heading} tabIndex={-1} className="review-title">
          {t('reviewTitle')}
        </h1>
        <p className="review-notice" role="status">{notice}</p>
        {!items ? (
          <form className="form review-login" onSubmit={onSignIn} noValidate>
            <div className="field">
              <label htmlFor={`${id}-key`}>{t('reviewKey')}</label>
              <input
                id={`${id}-key`}
                type="password"
                autoComplete="current-password"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-invalid={error === 'unauthorized' || undefined}
                aria-describedby={error ? `${id}-error` : undefined}
              />
            </div>
            {error && (
              <p className="form-error" id={`${id}-error`} role="alert">
                {t(`err_${error}`)}
              </p>
            )}
            <button type="submit" className="btn btn-primary submit-btn" aria-disabled={busy || undefined}>
              {busy ? t('loading') : t('reviewSignIn')}
            </button>
          </form>
        ) : (
          <>
            <button type="button" className="btn btn-quiet submit-btn" onClick={signOut}>
              {t('reviewSignOut')}
            </button>
            {groups.map((g) =>
              g.status !== 'pending' && !g.list.length ? null : (
                <section key={g.status} className="review-group" aria-labelledby={`${id}-${g.status}`}>
                  <h2 id={`${id}-${g.status}`}>
                    {g.label} ({num(g.list.length, lang)})
                  </h2>
                  {g.list.length ? (
                    <ul className="review-list" role="list">
                      {g.list.map((item) => (
                        <ReviewItem key={`${item.id}-${item.status}`} item={item} act={act} />
                      ))}
                    </ul>
                  ) : (
                    <p className="form-intro">{t('reviewNone')}</p>
                  )}
                </section>
              ),
            )}
          </>
        )}
      </article>
    </Shell>
  )
}

const devanagari = (s: string) => /[\u0900-\u097f]/.test(s)

function ReviewItem({
  item,
  act,
}: {
  item: ReviewSubmission
  act: (item: ReviewSubmission, action: 'approve' | 'reject', fields?: object) => Promise<SubmissionError | null>
}) {
  const { t, lang } = useApp()
  const id = useId()
  const [fields, setFields] = useState({
    nameEn: devanagari(item.name) ? '' : item.name,
    nameNe: devanagari(item.name) ? item.name : '',
    descEn: devanagari(item.desc) ? '' : item.desc,
    descNe: devanagari(item.desc) ? item.desc : '',
    category: 'service' as Category,
    verified: 'http' as Verification,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<SubmissionError | null>(null)
  const link = parseGovLink(item.url)
  const set = (k: keyof typeof fields) => (e: { target: { value: string } }) => setFields((f) => ({ ...f, [k]: e.target.value }))

  const run = async (action: 'approve' | 'reject') => {
    if (busy) return
    setBusy(true)
    setError(null)
    const code = await act(item, action, action === 'approve' ? fields : undefined)
    setBusy(false)
    if (code) setError(code)
  }

  const text = (k: 'nameEn' | 'nameNe' | 'descEn' | 'descNe', label: string) => {
    const desc = k.startsWith('desc')
    const props = {
      id: `${id}-${k}`,
      value: fields[k],
      onChange: set(k),
      required: true,
      maxLength: desc ? LIMITS.desc : LIMITS.name,
      lang: k.endsWith('Ne') ? 'ne' : 'en',
    }
    return (
      <div className="field">
        <label htmlFor={props.id}>{label}</label>
        {desc ? <textarea rows={2} {...props} /> : <input type="text" autoComplete="off" {...props} />}
      </div>
    )
  }

  return (
    <li className="review-item">
      <h3 dir="auto">{item.status === 'approved' && item.nameEn ? (lang === 'ne' ? item.nameNe : item.nameEn) : item.name}</h3>
      {link.ok && (
        <a className="review-link" href={link.url} target="_blank" rel="noopener noreferrer nofollow" lang="en">
          {hostOf(link.url)}
          <span className="sr-only" lang={lang}> ({t('opensNewTab')})</span>
          <Icon name="external" size={15} />
        </a>
      )}
      {item.desc && <p className="form-intro" dir="auto">{item.desc}</p>}
      <p className="field-hint">
        {t('submittedOn')} <time dateTime={item.submittedOn}>{formatCheckDate(item.submittedOn, lang)}</time>
      </p>
      {item.status === 'pending' && (
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault()
            void run('approve')
          }}
        >
          <div className="review-fields">
            {text('nameEn', t('reviewNameEn'))}
            {text('nameNe', t('reviewNameNe'))}
            {text('descEn', t('reviewDescEn'))}
            {text('descNe', t('reviewDescNe'))}
            <div className="field">
              <label htmlFor={`${id}-category`}>{t('reviewCategory')}</label>
              <select id={`${id}-category`} value={fields.category} onChange={set('category')}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{categoryLabel[c][lang]}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor={`${id}-verified`}>{t('reviewVerified')}</label>
              <select id={`${id}-verified`} value={fields.verified} onChange={set('verified')}>
                {VERIFICATIONS.map((v) => (
                  <option key={v} value={v}>{t(v === 'http' ? 'httpVerified' : 'dnsVerified')}</option>
                ))}
              </select>
            </div>
          </div>
          {error && <p className="form-error" role="alert">{t(`err_${error}`)}</p>}
          <div className="review-actions">
            <button type="submit" className="btn btn-primary submit-btn" aria-disabled={busy || undefined}>
              {t('reviewApprove')}
            </button>
            <button type="button" className="btn btn-quiet submit-btn" aria-disabled={busy || undefined} onClick={() => void run('reject')}>
              {t('reviewReject')}
            </button>
          </div>
        </form>
      )}
      {item.status === 'approved' && (
        <>
          {error && <p className="form-error" role="alert">{t(`err_${error}`)}</p>}
          <div className="review-actions">
            <button type="button" className="btn btn-quiet submit-btn" aria-disabled={busy || undefined} onClick={() => void run('reject')}>
              {t('reviewRemove')}
              <span className="sr-only">: {item.nameEn}</span>
            </button>
          </div>
        </>
      )}
    </li>
  )
}
