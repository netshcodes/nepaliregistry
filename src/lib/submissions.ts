import { useCallback, useEffect, useMemo, useState } from 'react'
import { portalById, portals, type Portal } from '../data/portals'
import { pageHref, parentOf, rootOffice } from './pages'
import {
  APPROVED_PREFIX,
  approvedId,
  isCategory,
  isVerification,
  parseGovLink,
  type ApprovedSubmission,
  type PendingSubmission,
  type SubmissionError,
} from './submission'

export type ListedPortal = Portal & { checkedOn?: string }

export class ApiError extends Error {
  code: SubmissionError
  constructor(code: SubmissionError) {
    super(code)
    this.code = code
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, { ...init, headers: { accept: 'application/json', ...init.headers } })
  } catch {
    throw new ApiError('unavailable')
  }
  if (!res.headers.get('content-type')?.includes('application/json')) throw new ApiError('unavailable')
  const body = (await res.json().catch(() => null)) as (T & { error?: SubmissionError }) | null
  if (!body) throw new ApiError('unavailable')
  if (!res.ok) throw new ApiError(body.error ?? 'unavailable')
  return body
}

export const errorCode = (e: unknown): SubmissionError => (e instanceof ApiError ? e.code : 'unavailable')

const isText = (v: unknown): v is string => typeof v === 'string'
const isDay = (v: unknown): v is string => isText(v) && /^\d{4}-\d{2}-\d{2}$/.test(v)

function safeUrl(url: unknown): string | null {
  const link = parseGovLink(url)
  return link.ok ? link.url : null
}

function toPending(x: PendingSubmission): PendingSubmission | null {
  const url = safeUrl(x?.url)
  if (!url || !Number.isInteger(x.id) || !isText(x.name) || !isText(x.desc) || !isDay(x.submittedOn)) return null
  return { id: x.id, url, name: x.name, desc: x.desc, submittedOn: x.submittedOn }
}

function toPortal(x: ApprovedSubmission): ListedPortal | null {
  const url = safeUrl(x?.url)
  if (!url || !Number.isInteger(x.id) || !isCategory(x.category) || !isVerification(x.verified) || !isDay(x.reviewedOn)) return null
  if (![x.nameEn, x.nameNe, x.descEn, x.descNe].every(isText)) return null
  const host = new URL(url).hostname.replace(/^www\./, '')
  return {
    id: approvedId(x.id),
    url,
    category: x.category,
    verified: x.verified,
    nameEn: x.nameEn,
    nameNe: x.nameNe,
    descEn: x.descEn,
    descNe: x.descNe,
    keywords: [host.split('.')[0]],
    checkedOn: x.reviewedOn,
  }
}

export const isApproved = (id: string) => id.startsWith(APPROVED_PREFIX)

/** The office page an approved submission belongs on when it is a subdomain of a listed office. */
export function ownerOf(portal: Portal): Portal | undefined {
  const parent = parentOf({ ...portal, url: new URL(portal.url).origin })
  return parent ? rootOffice(parent) : undefined
}

export function entryHref(portal: Portal): string {
  if (!isApproved(portal.id)) return pageHref(portal.id)
  const owner = ownerOf(portal)
  return `/registry/${owner ? owner.id : portal.id}`
}

export type SubmissionsStatus = 'loading' | 'ready' | 'unavailable'

export interface SubmissionsState {
  status: SubmissionsStatus
  pending: PendingSubmission[]
  approved: ListedPortal[]
  directory: ListedPortal[]
  find: (id: string) => ListedPortal | undefined
  refresh: () => Promise<void>
}

/** Loads visitor submissions after mount, so the prerendered directory stays as it was. */
export function useSubmissions(): SubmissionsState {
  const [status, setStatus] = useState<SubmissionsStatus>('loading')
  const [pending, setPending] = useState<PendingSubmission[]>([])
  const [approved, setApproved] = useState<ListedPortal[]>([])

  const refresh = useCallback(async () => {
    try {
      const body = await api<{ pending: PendingSubmission[]; approved: ApprovedSubmission[] }>('/api/submissions')
      setPending((body.pending ?? []).map(toPending).filter((x): x is PendingSubmission => !!x))
      setApproved((body.approved ?? []).map(toPortal).filter((x): x is ListedPortal => !!x))
      setStatus('ready')
    } catch {
      setStatus((s) => (s === 'ready' ? s : 'unavailable'))
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return useMemo(() => {
    const extra = new Map(approved.map((p) => [p.id, p]))
    return {
      status,
      pending,
      approved,
      directory: approved.length ? [...portals, ...approved] : portals,
      find: (id: string) => portalById.get(id) ?? extra.get(id),
      refresh,
    }
  }, [status, pending, approved, refresh])
}
