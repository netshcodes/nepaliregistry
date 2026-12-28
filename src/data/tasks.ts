export type TaskIcon = 'passport' | 'receipt' | 'car' | 'briefcase' | 'map' | 'plane'

export interface Task {
  id: string
  portalId: string
  icon: TaskIcon
  en: string
  ne: string
  noteEn: string
  noteNe: string
}

export const tasks: Task[] = [
  {
    id: 'passport',
    portalId: 'passport',
    icon: 'passport',
    en: 'Renew passport',
    ne: 'राहदानी नवीकरण',
    noteEn: 'Fill the e-passport form and book a biometrics slot.',
    noteNe: 'ई-राहदानी फाराम भर्नुहोस् र बायोमेट्रिक समय लिनुहोस्।',
  },
  {
    id: 'pan',
    portalId: 'ird-taxpayer',
    icon: 'receipt',
    en: 'Check PAN / tax',
    ne: 'प्यान / कर जाँच',
    noteEn: 'Register a PAN, file returns, verify a taxpayer.',
    noteNe: 'प्यान दर्ता, कर विवरण र करदाता जाँच।',
  },
  {
    id: 'license',
    portalId: 'dotm',
    icon: 'car',
    en: 'Driving licence',
    ne: 'सवारी चालक अनुमतिपत्र',
    noteEn: 'Apply online, renew, and check trial dates.',
    noteNe: 'अनलाइन आवेदन, नवीकरण र परीक्षा मिति।',
  },
  {
    id: 'loksewa',
    portalId: 'psc',
    icon: 'briefcase',
    en: 'Lok Sewa exams',
    ne: 'लोक सेवा परीक्षा',
    noteEn: 'Vacancies, exam schedules and results.',
    noteNe: 'विज्ञापन, परीक्षा तालिका र नतिजा।',
  },
  {
    id: 'land',
    portalId: 'dolma',
    icon: 'map',
    en: 'Land records',
    ne: 'जग्गा अभिलेख',
    noteEn: 'Malpot offices, ownership and land revenue.',
    noteNe: 'मालपोत कार्यालय, स्वामित्व र भूमि राजस्व।',
  },
  {
    id: 'visa',
    portalId: 'immigration',
    icon: 'plane',
    en: 'Visa & immigration',
    ne: 'भिसा तथा अध्यागमन',
    noteEn: 'Tourist visas, extensions and arrival forms.',
    noteNe: 'पर्यटक भिसा, म्याद थप र आगमन फाराम।',
  },
]
