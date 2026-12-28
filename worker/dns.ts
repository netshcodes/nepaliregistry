export type DnsResult = 'exists' | 'missing' | 'failed'

const RESOLVERS = ['https://cloudflare-dns.com/dns-query', 'https://dns.google/resolve']
const TYPES = ['A', 'AAAA', 'CNAME'] as const
const RECORD_TYPES = new Set([1, 28, 5])
const TIMEOUT_MS = 3_000

interface DohAnswer {
  Status?: number
  Answer?: { type?: number }[]
}

async function query(resolver: string, host: string, type: string): Promise<DnsResult> {
  try {
    const res = await fetch(`${resolver}?name=${encodeURIComponent(host)}&type=${type}`, {
      headers: { accept: 'application/dns-json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) return 'failed'
    const body = (await res.json()) as DohAnswer
    if (body.Status === 3) return 'missing'
    if (body.Status !== 0) return 'failed'
    return body.Answer?.some((r) => RECORD_TYPES.has(r.type ?? 0)) ? 'exists' : 'missing'
  } catch {
    return 'failed'
  }
}

async function lookup(resolver: string, host: string): Promise<DnsResult> {
  const results = await Promise.all(TYPES.map((type) => query(resolver, host, type)))
  if (results.includes('exists')) return 'exists'
  return results.includes('failed') ? 'failed' : 'missing'
}

/** Whether `host` has an A, AAAA or CNAME record, asked over DNS-over-HTTPS. */
export async function hostExists(host: string, resolvers: string[] = RESOLVERS): Promise<DnsResult> {
  for (const resolver of resolvers) {
    const result = await lookup(resolver, host)
    if (result !== 'failed') return result
  }
  return 'failed'
}
