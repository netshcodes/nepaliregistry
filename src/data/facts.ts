/**
 * Facts about an office or a service that a reader needs before applying: required documents,
 * fees and processing time. Each fact is shown only when it has a source.
 *
 * `sourceUrl` is the official page the fact was read from, and `checkedOn` is the date that
 * page was read, as YYYY-MM-DD. A fact missing either is treated as unpublished.
 *
 * Keys are an office id, a service slug, or a subdomain portal id. Service and subdomain
 * facts are shown on the office page that lists that service.
 * Do not add a value without a source.
 * A section with no sourced fact is omitted from the office page.
 */
export interface FactRow {
  labelEn: string
  labelNe: string
  valueEn: string
  valueNe: string
}

export interface SourcedFact {
  valueEn: string
  valueNe: string
  sourceUrl: string
  checkedOn: string
  /** A longer list, such as a fee table, shown collapsed under `valueEn`. */
  rows?: FactRow[]
  noteEn?: string
  noteNe?: string
}

export interface PageFacts {
  documents: SourcedFact[]
  fees: SourcedFact[]
  processingTime: SourcedFact[]
  /** Label for a collapsed group that holds the fee tables. */
  feeTables?: { en: string; ne: string }
}

const CHECKED = '2026-12-28'

const fact = (sourceUrl: string, valueEn: string, valueNe: string, rows?: FactRow[]): SourcedFact => ({
  valueEn,
  valueNe,
  sourceUrl,
  checkedOn: CHECKED,
  ...(rows ? { rows } : {}),
})

const NE_DIGITS = '०१२३४५६७८९'
const toNe = (s: string) => s.replace(/\d/g, (d) => NE_DIGITS[Number(d)])

/** 100000 as "1,00,000", the grouping used on the official fee tables. */
function rupees(n: number): string {
  const digits = String(n)
  if (digits.length <= 3) return digits
  const head = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',')
  return `${head},${digits.slice(-3)}`
}

const rs = (n: number) => ({ valueEn: `Rs ${rupees(n)}`, valueNe: `रु. ${toNe(rupees(n))}` })

const row = (labelEn: string, labelNe: string, amount: number): FactRow => ({ labelEn, labelNe, ...rs(amount) })

/* ---------- Driving licence ---------- */

const EDL_DIRECTIVE = 'https://tmolicense.lumbini.gov.np/policies/8'

const LICENCE_CLASSES: Record<string, [string, string]> = {
  A: ['A · Motorcycle, scooter, moped', 'A · मोटरसाइकल, स्कुटर, मोपेड'],
  B: ['B · Car, jeep, delivery van', 'B · कार, जिप, डेलिभरी भ्यान'],
  C: ['C · Tempo, autorickshaw', 'C · टेम्पो, अटोरिक्सा'],
  C1: ['C1 · E-rickshaw', 'C1 · ई-रिक्सा'],
  D: ['D · Power tiller', 'D · पावर टिलर'],
  E: ['E · Tractor, trailer tractor', 'E · ट्र्याक्टर, ट्रेलर ट्र्याक्टर'],
  F: ['F · Minibus, minitruck', 'F · मिनीबस, मिनीट्रक'],
  G: ['G · Truck, bus, lorry', 'G · ट्रक, बस, लरी'],
  K: ['K · Scooter, moped', 'K · स्कुटर, मोपेड'],
  L: ['L · Scooter', 'L · स्कुटर'],
  M: ['M · Moped', 'M · मोपेड'],
  N: ['N · Motorcycle', 'N · मोटरसाइकल'],
  heavy: ['H to J5 · Heavy vehicles', 'H देखि J5 · भारी सवारी'],
  heavySome: ['H2, I1, I2, I3, J1, J2, J3 · Heavy vehicles', 'H2, I1, I2, I3, J1, J2, J3 · भारी सवारी'],
  gRenewal: ['G · Truck, bus, lorry (renewal only)', 'G · ट्रक, बस, लरी (नवीकरण मात्र)'],
}

/**
 * Licence fees from each provincial EDL fee table for fiscal year 2083/84. Rows the tables
 * print as 0.00, and the 60000 new-licence figure for category G on the Sudurpashchim table,
 * are left out.
 */
function licenceFees(host: string, en: string, ne: string, fees: Record<string, number>): SourcedFact {
  const rows = Object.entries(fees).map(([key, amount]) => row(LICENCE_CLASSES[key][0], LICENCE_CLASSES[key][1], amount))
  const amounts = Object.values(fees)
  const low = rupees(Math.min(...amounts))
  const high = rupees(Math.max(...amounts))
  return {
    ...fact(`https://edlvrs.${host}.gov.np/edl/fees`, `${en}: Rs ${low}–${high}`, `${ne}: रु. ${toNe(low)}–${toNe(high)}`, rows),
    noteEn: 'Fiscal year 2083/84. New licence and renewal cost the same unless marked.',
    noteNe: 'आर्थिक वर्ष २०८३/८४। छुट्टै नलेखिएको ठाउँमा नयाँ अनुमतिपत्र र नवीकरणको शुल्क उही हो।',
  }
}

const STANDARD = { A: 3000, B: 4000, C: 4000, C1: 4000, D: 4000, E: 5000, F: 5000, G: 6000, heavy: 6000, K: 3000 }
const TWO_WHEEL = { L: 3000, M: 3000, N: 3000 }

/* ---------- Company registration ---------- */

const OCR_REVENUE = 'https://ocr.gov.np/pages/revenue/'
const OCR_REGISTRATION = 'https://ocr.gov.np/pages/registration/'
const OCR_CHARTER = 'https://giwmscdnone.gov.np/media/pdf_upload/1672203210_630272392_citizen%20charter_qupig9i.pdf'

function capitalBands(bands: Array<[number, number, number]>, above: [number, string, string]): FactRow[] {
  const rows = bands.map(([from, to, fee]) =>
    from === 0
      ? row(`Capital up to Rs ${rupees(to)}`, `पुँजी रु. ${toNe(rupees(to))} सम्म`, fee)
      : row(`Rs ${rupees(from)} to Rs ${rupees(to)}`, `रु. ${toNe(rupees(from))} देखि रु. ${toNe(rupees(to))}`, fee),
  )
  const [limit, en, ne] = above
  rows.push({ labelEn: `Above Rs ${rupees(limit)}`, labelNe: `रु. ${toNe(rupees(limit))} भन्दा माथि`, valueEn: en, valueNe: ne })
  return rows
}

const CRORE = 10_000_000
const LAKH = 100_000

const privateBands = capitalBands(
  [
    [0, LAKH, 1000],
    [LAKH + 1, 5 * LAKH, 4500],
    [5 * LAKH + 1, 25 * LAKH, 9500],
    [25 * LAKH + 1, CRORE, 16000],
    ...Array.from({ length: 9 }, (_, i): [number, number, number] => [(i + 1) * CRORE + 1, (i + 2) * CRORE, 19000 + i * 3000]),
  ],
  [10 * CRORE, 'Rs 30 per extra Rs 1 lakh', 'थप प्रति रु. १ लाखमा रु. ३०'],
)

const publicBands = capitalBands(
  [
    [0, CRORE, 15000],
    [CRORE + 1, 10 * CRORE, 40000],
    [10 * CRORE + 1, 20 * CRORE, 70000],
    [20 * CRORE + 1, 30 * CRORE, 100000],
    [30 * CRORE + 1, 40 * CRORE, 130000],
    [40 * CRORE + 1, 50 * CRORE, 160000],
  ],
  [50 * CRORE, 'Rs 3,000 per extra Rs 1 crore', 'थप प्रति रु. १ करोडमा रु. ३,०००'],
)

/* ---------- Voter registration ---------- */

const VOTER_PAGE = 'https://election.gov.np/np/page/register-to-vote'
const VOTER_NOTICE = 'https://election.gov.np/admin/public//storage/Press%20Release/Press%20Release%202083-08-28.pdf'

export const facts: Record<string, PageFacts> = {
  'driving-licence': {
    feeTables: { en: 'Licence fees by province: Rs 3,000–7,000', ne: 'प्रदेशअनुसार अनुमतिपत्र शुल्क: रु. ३,०००–७,०००' },
    documents: [
      fact(
        'https://edlvrs.koshi.gov.np/edl',
        'National identity card (NID), required for every driving-licence service.',
        'राष्ट्रिय परिचयपत्र (NID), सबै सवारी चालक अनुमतिपत्र सेवाका लागि अनिवार्य।',
      ),
      fact(
        EDL_DIRECTIVE,
        'Identity is checked with the Nagarik App QR code or your national ID number.',
        'Nagarik App को QR कोड वा राष्ट्रिय परिचयपत्र नम्बरबाट पहिचान जाँचिन्छ।',
      ),
      fact(
        EDL_DIRECTIVE,
        'A medical fitness result from a listed doctor, before the application is submitted.',
        'आवेदन पेस गर्नुअघि सूचीकृत चिकित्सकको स्वास्थ्य परीक्षण नतिजा।',
      ),
      fact(
        EDL_DIRECTIVE,
        'Foreign and diplomatic applicants have their own document lists in the directive.',
        'विदेशी र कूटनीतिक आवेदकका लागि निर्देशिकामा छुट्टै कागजात सूची छ।',
      ),
    ],
    fees: [
      licenceFees('koshi', 'Koshi', 'कोशी', STANDARD),
      licenceFees('madhesh', 'Madhesh', 'मधेश', { ...STANDARD, B: 5000, G: 7000, heavy: 7000, ...TWO_WHEEL }),
      licenceFees('bagamati', 'Bagmati', 'बागमती', STANDARD),
      licenceFees('gandaki', 'Gandaki', 'गण्डकी', { ...STANDARD, ...TWO_WHEEL }),
      licenceFees('lumbini', 'Lumbini', 'लुम्बिनी', STANDARD),
      licenceFees('karnali', 'Karnali', 'कर्णाली', { ...STANDARD, ...TWO_WHEEL }),
      licenceFees('sudurpashchim', 'Sudurpashchim', 'सुदूरपश्चिम', {
        A: 3000,
        B: 4000,
        C: 4000,
        C1: 4000,
        E: 5000,
        F: 5000,
        gRenewal: 6000,
        heavySome: 6000,
        K: 3000,
      }),
    ],
    processingTime: [
      fact(
        EDL_DIRECTIVE,
        'The office generally approves or rejects an online application within 48 hours.',
        'कार्यालयले अनलाइन निवेदन सामान्यतया ४८ घण्टाभित्र स्वीकृत वा अस्वीकृत गर्छ।',
      ),
      fact(EDL_DIRECTIVE, 'Exam results are entered in the system within 48 hours.', 'परीक्षाको नतिजा ४८ घण्टाभित्र प्रणालीमा प्रविष्ट गरिन्छ।'),
      fact(
        EDL_DIRECTIVE,
        'Probable exam dates are published at least 15 days ahead.',
        'सम्भावित परीक्षा मिति कम्तीमा १५ दिनअघि प्रकाशित गरिन्छ।',
      ),
    ],
  },
  'voter-registration': {
    documents: [
      fact(
        VOTER_NOTICE,
        'With a national identity card, you can register fully online.',
        'राष्ट्रिय परिचयपत्र भए अनलाइनबाटै नाम दर्ता गर्न सकिन्छ।',
      ),
      fact(
        VOTER_NOTICE,
        'With a citizenship certificate, apply online and then visit the election office for photo and biometrics.',
        'नागरिकताको प्रमाणपत्रका आधारमा अनलाइन निवेदन दिएपछि फोटो र बायोमेट्रिकका लागि निर्वाचन कार्यालय जानुपर्छ।',
      ),
      fact(
        VOTER_PAGE,
        'If your address differs from the one on your citizenship: a migration certificate, or a marriage registration certificate.',
        'ठेगाना नागरिकतामा भएको भन्दा फरक भए बसाइँसराइको प्रमाणपत्र वा विवाह दर्ताको प्रमाणपत्र।',
      ),
    ],
    fees: [fact(VOTER_PAGE, 'No fee is charged for the photograph.', 'फोटोका लागि कुनै शुल्क लाग्दैन।')],
    processingTime: [],
  },
  'company-registration': {
    documents: [
      fact(OCR_REGISTRATION, 'Application form (Annex 1).', 'निवेदन (अनुसूची १)।'),
      fact(OCR_REGISTRATION, 'Memorandum and articles of association.', 'प्रबन्धपत्र र नियमावली।'),
      fact(OCR_REGISTRATION, 'Certified copies of the founders’ citizenship certificates.', 'संस्थापकहरूको नागरिकता प्रमाणपत्रको प्रमाणित प्रतिलिपि।'),
      fact(
        OCR_REGISTRATION,
        'Any unanimous or pre-incorporation agreement among the founders.',
        'संस्थापकहरूबीचको सर्वसम्मत वा पूर्वसहमति सम्झौता, भएमा।',
      ),
      fact(OCR_REGISTRATION, 'Prior approval or licence, if another body requires one.', 'अन्य निकायले माग गरेमा पूर्वस्वीकृति वा इजाजतपत्र।'),
    ],
    fees: [
      fact(
        OCR_REVENUE,
        'Fees follow the OCR revenue table set by Nepal Gazette notice (volume 57, number 7, 2064/02/14).',
        'शुल्क नेपाल राजपत्रको सूचना (खण्ड ५७, संख्या ७, २०६४/०२/१४) अनुसारको कार्यालयको राजस्व तालिकामा आधारित छ।',
      ),
      fact(OCR_REVENUE, 'Private company: from Rs 1,000', 'प्राइभेट कम्पनी: रु. १,००० देखि', privateBands),
      fact(OCR_REVENUE, 'Public company: from Rs 15,000', 'पब्लिक कम्पनी: रु. १५,००० देखि', publicBands),
      fact(OCR_REVENUE, 'Other company types', 'अन्य प्रकारका कम्पनी', [
        row('Non-profit company', 'मुनाफा वितरण नगर्ने कम्पनी', 15000),
        row('Liaison office', 'सम्पर्क कार्यालय', 50000),
        row('Foreign branch, investment not stated', 'विदेशी शाखा, लगानी नखुलेको', 100000),
        {
          labelEn: 'Foreign branch, investment stated',
          labelNe: 'विदेशी शाखा, लगानी खुलेको',
          valueEn: 'Same as a public company',
          valueNe: 'पब्लिक कम्पनी सरह',
        },
      ]),
    ],
    processingTime: [
      fact(
        OCR_CHARTER,
        '2 days for name reservation and 2 days for registration, when the documents are complete.',
        'कागजात पूरा भएमा नाम स्वीकृतिका लागि २ दिन र दर्ताका लागि २ दिन।',
      ),
    ],
  },
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Facts that have both a source URL and a checked date. Anything else stays unpublished. */
export type FactField = 'documents' | 'fees' | 'processingTime'

export function publishedFacts(slug: string, field: FactField): SourcedFact[] {
  const list = facts[slug]?.[field] ?? []
  return list.filter((f) => f.sourceUrl.startsWith('http') && ISO_DATE.test(f.checkedOn) && f.valueEn.trim() && f.valueNe.trim())
}
