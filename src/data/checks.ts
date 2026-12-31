/**
 * Result of the latest check of each portal, keyed by portal id. A weekly check updates this file.
 *
 * `status`:
 * - `http`: the site answered an HTTP request on `checkedOn`.
 * - `dns`: the name resolves in public DNS, but the site did not answer from outside Nepal on
 *   `checkedOn` (many government sites drop foreign connections).
 * - `unreachable`: the name did not resolve on `checkedOn`.
 *
 * `checkedOn` is the date of that check, as YYYY-MM-DD. Cards show it as the "last verified" date.
 * A portal missing here falls back to the `verified` field in portals.ts and shows no date.
 *
 * Seeded from the checks of 27 December 2026 and the re-checks of 28 December 2026 (the 2026
 * ministry restructuring, the 13 portals added that day, and the corrected addresses).
 */
export type CheckStatus = 'http' | 'dns' | 'unreachable'

export interface Check {
  status: CheckStatus
  checkedOn: string
}

export const checks: Record<string, Check> = {
  'opmcm': { status: 'dns', checkedOn: '2026-12-27' },
  'mof': { status: 'dns', checkedOn: '2026-12-27' },
  'mofa': { status: 'dns', checkedOn: '2026-12-27' },
  'moha': { status: 'http', checkedOn: '2026-12-27' },
  'moest': { status: 'dns', checkedOn: '2026-12-27' },
  'mosti': { status: 'dns', checkedOn: '2026-12-28' },
  'mohp': { status: 'dns', checkedOn: '2026-12-27' },
  'moafe': { status: 'dns', checkedOn: '2026-12-28' },
  'moic': { status: 'dns', checkedOn: '2026-12-28' },
  'moics': { status: 'dns', checkedOn: '2026-12-27' },
  'moewri': { status: 'dns', checkedOn: '2026-12-27' },
  'moid': { status: 'dns', checkedOn: '2026-12-28' },
  'moljpa': { status: 'http', checkedOn: '2026-12-27' },
  'molcfaga': { status: 'dns', checkedOn: '2026-12-28' },
  'mod': { status: 'dns', checkedOn: '2026-12-27' },
  'moless': { status: 'dns', checkedOn: '2026-12-27' },
  'tourism': { status: 'dns', checkedOn: '2026-12-27' },
  'mowcsc': { status: 'dns', checkedOn: '2026-12-27' },
  'npc': { status: 'dns', checkedOn: '2026-12-27' },
  'nepal-portal': { status: 'http', checkedOn: '2026-12-27' },
  'passport': { status: 'http', checkedOn: '2026-12-27' },
  'emrtds': { status: 'http', checkedOn: '2026-12-31' },
  'ird': { status: 'dns', checkedOn: '2026-12-27' },
  'ird-taxpayer': { status: 'http', checkedOn: '2026-12-27' },
  'dotm': { status: 'dns', checkedOn: '2026-12-27' },
  'immigration': { status: 'http', checkedOn: '2026-12-27' },
  'donidcr': { status: 'dns', checkedOn: '2026-12-27' },
  'dolma': { status: 'dns', checkedOn: '2026-12-27' },
  'dos': { status: 'dns', checkedOn: '2026-12-27' },
  'customs': { status: 'dns', checkedOn: '2026-12-27' },
  'dofe': { status: 'dns', checkedOn: '2026-12-27' },
  'feims': { status: 'http', checkedOn: '2026-12-27' },
  'eps-korea': { status: 'http', checkedOn: '2026-12-28' },
  'dofe-ujuri': { status: 'http', checkedOn: '2026-12-28' },
  'ocr': { status: 'dns', checkedOn: '2026-12-27' },
  'doind': { status: 'http', checkedOn: '2026-12-27' },
  'ipas': { status: 'http', checkedOn: '2026-12-28' },
  'nec': { status: 'http', checkedOn: '2026-12-28' },
  'police': { status: 'http', checkedOn: '2026-12-27' },
  'neb': { status: 'http', checkedOn: '2026-12-27' },
  'mec-entrance': { status: 'http', checkedOn: '2026-12-28' },
  'psc-online': { status: 'http', checkedOn: '2026-12-28' },
  'cehrd': { status: 'dns', checkedOn: '2026-12-27' },
  'ssf': { status: 'http', checkedOn: '2026-12-27' },
  'caan': { status: 'http', checkedOn: '2026-12-27' },
  'nso': { status: 'dns', checkedOn: '2026-12-27' },
  'lawcommission': { status: 'dns', checkedOn: '2026-12-27' },
  'dda': { status: 'dns', checkedOn: '2026-12-27' },
  'dohs': { status: 'dns', checkedOn: '2026-12-27' },
  'farmer-registration': { status: 'http', checkedOn: '2026-12-28' },
  'dor': { status: 'http', checkedOn: '2026-12-27' },
  'dhm': { status: 'http', checkedOn: '2026-12-28' },
  'hellosarkar': { status: 'http', checkedOn: '2026-12-28' },
  'itdgo': { status: 'dns', checkedOn: '2026-12-28' },
  'consular': { status: 'dns', checkedOn: '2026-12-27' },
  'neats': { status: 'http', checkedOn: '2026-12-28' },
  'nic': { status: 'dns', checkedOn: '2026-12-27' },
  'nta': { status: 'http', checkedOn: '2026-12-27' },
  'mdms': { status: 'http', checkedOn: '2026-12-28' },
  'ntb': { status: 'http', checkedOn: '2026-12-27' },
  'tims': { status: 'http', checkedOn: '2026-12-28' },
  'parks-tickets': { status: 'http', checkedOn: '2026-12-28' },
  'nea': { status: 'http', checkedOn: '2026-12-27' },
  'fcgo': { status: 'dns', checkedOn: '2026-12-27' },
  'nrb': { status: 'http', checkedOn: '2026-12-27' },
  'sebon': { status: 'http', checkedOn: '2026-12-27' },
  'nia': { status: 'http', checkedOn: '2026-12-27' },
  'president': { status: 'http', checkedOn: '2026-12-28' },
  'parliament': { status: 'http', checkedOn: '2026-12-27' },
  'supremecourt': { status: 'http', checkedOn: '2026-12-27' },
  'election': { status: 'http', checkedOn: '2026-12-27' },
  'psc': { status: 'http', checkedOn: '2026-12-27' },
  'ciaa': { status: 'http', checkedOn: '2026-12-27' },
  'oag': { status: 'http', checkedOn: '2026-12-27' },
  'nhrc': { status: 'http', checkedOn: '2026-12-27' },
  'nwc': { status: 'dns', checkedOn: '2026-12-27' },
  'ndc': { status: 'dns', checkedOn: '2026-12-27' },
  'nnrfc': { status: 'dns', checkedOn: '2026-12-27' },
  'koshi': { status: 'http', checkedOn: '2026-12-27' },
  'madhesh': { status: 'http', checkedOn: '2026-12-27' },
  'bagmati': { status: 'dns', checkedOn: '2026-12-28' },
  'gandaki': { status: 'dns', checkedOn: '2026-12-27' },
  'lumbini': { status: 'http', checkedOn: '2026-12-28' },
  'karnali': { status: 'dns', checkedOn: '2026-12-27' },
  'sudurpashchim': { status: 'dns', checkedOn: '2026-12-28' },
}
