import type { IconName } from '../components/Icons'

export interface Task {
  id: string
  portalId: string
  icon: IconName
  en: string
  ne: string
}

export const tasks: Task[] = [
  { id: 'passport', portalId: 'passport', icon: 'passport', en: 'Renew passport', ne: 'राहदानी नवीकरण' },
  { id: 'pan', portalId: 'ird-taxpayer', icon: 'receipt', en: 'Check PAN / tax', ne: 'प्यान / कर जाँच' },
  { id: 'license', portalId: 'dotm', icon: 'car', en: 'Driving licence', ne: 'सवारी चालक अनुमतिपत्र' },
  { id: 'loksewa', portalId: 'psc', icon: 'briefcase', en: 'Lok Sewa exams', ne: 'लोक सेवा परीक्षा' },
  { id: 'land', portalId: 'dolma', icon: 'map', en: 'Land records', ne: 'जग्गा अभिलेख' },
  { id: 'visa', portalId: 'immigration', icon: 'plane', en: 'Visa & immigration', ne: 'भिसा तथा अध्यागमन' },
]
