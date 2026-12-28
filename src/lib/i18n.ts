import type { Category } from '@/data/portals'

export type Lang = 'en' | 'ne'

const dict = {
  brandNe: { en: 'नेपाल रजिस्ट्री', ne: 'नेपाल रजिस्ट्री' },
  skip: { en: 'Skip to the registry', ne: 'दर्तामा जानुहोस्' },
  navTasks: { en: 'I need to', ne: 'सेवा' },
  navRegistry: { en: 'Registry', ne: 'दर्ता' },
  navMethod: { en: 'Method', ne: 'विधि' },
  search: { en: 'Search', ne: 'खोज' },
  themeToLight: { en: 'Switch to light theme', ne: 'उज्यालो रङमा बदल्नुहोस्' },
  themeToDark: { en: 'Switch to dark theme', ne: 'अँध्यारो रङमा बदल्नुहोस्' },
  langSwitch: { en: 'नेपालीमा हेर्नुहोस्', ne: 'View in English' },

  eyebrow: { en: 'Independent civic directory', ne: 'स्वतन्त्र नागरिक निर्देशिका' },
  heroLine1: { en: 'Every office', ne: 'राज्यका सबै' },
  heroLine2: { en: 'of the Nepali state.', ne: 'कार्यालय, एकै ठाउँमा।' },
  heroEcho: { en: 'राज्यका सबै कार्यालय, एकै ठाउँमा।', ne: 'Every office of the Nepali state.' },
  heroSub: {
    en: 'Official .gov.np portals, searchable in English, नेपाली and romanised Nepali.',
    ne: 'आधिकारिक .gov.np पोर्टलहरू, अंग्रेजी, नेपाली र रोमन नेपालीमा खोज्न सकिने।',
  },
  searchCta: { en: 'Search ministries, services, offices…', ne: 'मन्त्रालय, सेवा, कार्यालय खोज्नुहोस्…' },
  searchCtaShort: { en: 'Search the registry…', ne: 'दर्तामा खोज्नुहोस्…' },
  try: { en: 'Frequent', ne: 'बढी खोजिएका' },
  rail: { en: 'An independent register of .gov.np', ne: '.gov.np को स्वतन्त्र दर्ता' },
  kathmandu: { en: 'Kathmandu', ne: 'काठमाडौं' },
  sealCaption: { en: 'LIVE', ne: 'प्रत्यक्ष' },
  statPortals: { en: 'portals', ne: 'पोर्टल' },
  statLive: { en: 'verified live', ne: 'प्रत्यक्ष प्रमाणित' },
  statProvinces: { en: 'provinces', ne: 'प्रदेश' },

  tasksTitle: { en: 'I need to…', ne: 'मलाई … गर्नु छ' },
  tasksSub: {
    en: 'The errands people come here for most, one tap from the office that handles them.',
    ne: 'मानिसहरू सबैभन्दा बढी खोज्ने काम, सम्बन्धित कार्यालयबाट एक क्लिक टाढा।',
  },

  registryTitle: { en: 'The Registry', ne: 'दर्ता' },
  registrySub: {
    en: 'Official websites across every tier of government, each checked against public records.',
    ne: 'सरकारका सबै तहका आधिकारिक वेबसाइट, प्रत्येक सार्वजनिक अभिलेखसँग जाँचिएको।',
  },
  tabsLabel: { en: 'Categories', ne: 'वर्गहरू' },
  all: { en: 'All', ne: 'सबै' },
  bookmarked: { en: 'Bookmarked', ne: 'बुकमार्क' },
  filterLabel: { en: 'Filter the registry', ne: 'दर्ता छान्नुहोस्' },
  filterPlaceholder: { en: 'Filter by name, service or keyword', ne: 'नाम, सेवा वा शब्दले छान्नुहोस्' },
  noBookmarks: {
    en: 'No bookmarks yet. Tap the heart on any portal to keep it here, on this device.',
    ne: 'अहिलेसम्म बुकमार्क छैन। कुनै पनि पोर्टलको मुटु चिन्ह थिच्नुहोस्।',
  },
  noMatches: { en: 'Nothing in this category matches that filter.', ne: 'यो वर्गमा त्यो खोजसँग मिल्ने केही छैन।' },
  showing: { en: 'Showing', ne: 'देखाइएको' },
  of: { en: 'of', ne: 'मध्ये' },

  verified: { en: 'Verified .gov.np', ne: 'प्रमाणित .gov.np' },
  verifiedHint: { en: 'Answered a live HTTPS check in December 2026', ne: 'डिसेम्बर २०२६ को प्रत्यक्ष HTTPS जाँचमा जवाफ दियो' },
  dnsListed: { en: 'DNS-listed', ne: 'DNS मा सूचीकृत' },
  dnsHint: {
    en: 'Resolves in public DNS with a recent archive snapshot; may block visitors outside Nepal',
    ne: 'सार्वजनिक DNS र हालको आर्काइभमा भेटिन्छ; नेपालबाहिरबाट अवरुद्ध हुन सक्छ',
  },
  copy: { en: 'Copy link', ne: 'लिंक कपी' },
  copied: { en: 'Link copied', ne: 'लिंक कपी भयो' },
  copyFailed: { en: 'Couldn’t copy. Select the address instead.', ne: 'कपी भएन। ठेगाना छानेर कपी गर्नुहोस्।' },
  bookmark: { en: 'Bookmark', ne: 'बुकमार्क' },
  unbookmark: { en: 'Remove bookmark', ne: 'बुकमार्क हटाउनुहोस्' },
  saved: { en: 'Bookmarked', ne: 'बुकमार्क गरियो' },
  removed: { en: 'Bookmark removed', ne: 'बुकमार्क हटाइयो' },
  open: { en: 'Open', ne: 'खोल्नुहोस्' },
  newTab: { en: 'opens in a new tab', ne: 'नयाँ ट्याबमा खुल्छ' },

  paletteLabel: { en: 'Search the registry', ne: 'दर्तामा खोज्नुहोस्' },
  palettePlaceholder: { en: 'Try malpot, लोक सेवा, passport, PAN…', ne: 'मालपोत, loksewa, राहदानी, PAN… खोज्नुहोस्' },
  paletteTasks: { en: 'Common tasks', ne: 'सामान्य काम' },
  paletteResults: { en: 'Portals', ne: 'पोर्टल' },
  paletteEmpty: {
    en: 'No portal matches that yet. Try a department, a service, or a Nepali word.',
    ne: 'मिल्ने पोर्टल भेटिएन। विभाग, सेवा वा नेपाली शब्द प्रयोग गर्नुहोस्।',
  },
  result: { en: 'result', ne: 'नतिजा' },
  results: { en: 'results', ne: 'नतिजा' },
  hintNavigate: { en: 'navigate', ne: 'सार्नुहोस्' },
  hintOpen: { en: 'open', ne: 'खोल्नुहोस्' },
  hintCopy: { en: 'copy link', ne: 'लिंक कपी' },
  hintClose: { en: 'close', ne: 'बन्द' },

  methodEyebrow: { en: 'Method', ne: 'विधि' },
  methodTitle: { en: 'Verified, not assumed.', ne: 'अनुमान होइन, प्रमाणित।' },
  method1Title: { en: 'Only real domains', ne: 'वास्तविक डोमेन मात्र' },
  method1Body: {
    en: 'Every address was resolved in public DNS and matched to an Internet Archive snapshot. Nothing is guessed or invented.',
    ne: 'हरेक ठेगाना सार्वजनिक DNS मा भेटिएको र इन्टरनेट आर्काइभसँग मिलाइएको छ। केही पनि अनुमान गरिएको छैन।',
  },
  method2Title: { en: 'Live checks, labelled honestly', ne: 'प्रत्यक्ष जाँच, इमानदार चिन्ह' },
  method2Body: {
    en: 'Portals that answered a live HTTPS request carry the brass Verified seal. The rest sit behind the national data centre, which often blocks visitors abroad, so they are marked DNS-listed.',
    ne: 'प्रत्यक्ष HTTPS जाँचमा जवाफ दिने पोर्टलमा पित्तलको प्रमाणित छाप छ। बाँकी राष्ट्रिय डाटा सेन्टरमा छन्, जसले विदेशबाट पहुँच रोक्न सक्छ, त्यसैले DNS मा सूचीकृत लेखिएको छ।',
  },
  method3Title: { en: 'Search the way you speak', ne: 'बोलेजस्तै खोज्नुहोस्' },
  method3Body: {
    en: '“nagrikta”, “नागरिकता” and “citizenship” land on the same office. Spelling variants and typos are folded together.',
    ne: '“nagrikta”, “नागरिकता” र “citizenship” एउटै कार्यालयमा पुग्छन्। हिज्जेका भिन्नता र टाइपो मिलाइन्छन्।',
  },

  footShortcuts: { en: 'Keyboard', ne: 'किबोर्ड' },
  scSearch: { en: 'Open search', ne: 'खोज खोल्नुहोस्' },
  scMove: { en: 'Move between portals', ne: 'पोर्टलहरूबीच सर्नुहोस्' },
  scBookmark: { en: 'Bookmark focused portal', ne: 'छानिएको पोर्टल बुकमार्क' },
  scCopy: { en: 'Copy focused link', ne: 'छानिएको लिंक कपी' },
  scClose: { en: 'Close dialogs', ne: 'संवाद बन्द' },
  footExplore: { en: 'Explore', ne: 'हेर्नुहोस्' },
  footDisclaimerTitle: { en: 'Independent', ne: 'स्वतन्त्र' },
  footDisclaimer: {
    en: 'NepalRegistry is an independent civic directory. It is not operated by, affiliated with, or endorsed by the Government of Nepal. Official sites end in .gov.np; check the address bar before you sign in or pay.',
    ne: 'नेपाल रजिस्ट्री एक स्वतन्त्र नागरिक निर्देशिका हो। यो नेपाल सरकारद्वारा सञ्चालित, सम्बद्ध वा समर्थित होइन। आधिकारिक साइटहरू .gov.np मा अन्त्य हुन्छन्; लगइन वा भुक्तानी गर्नुअघि ठेगाना जाँच्नुहोस्।',
  },
  footChecked: { en: 'Links checked December 2026', ne: 'लिंकहरू डिसेम्बर २०२६ मा जाँचिएको' },
  footSource: { en: 'Source on GitHub', ne: 'GitHub मा स्रोत' },
} satisfies Record<string, Record<Lang, string>>

export type Key = keyof typeof dict

export const translate = (lang: Lang) => (key: Key) => dict[key][lang]

export const categoryLabel: Record<Category, Record<Lang, string>> = {
  ministry: { en: 'Ministries', ne: 'मन्त्रालयहरू' },
  service: { en: 'Citizen Services', ne: 'नागरिक सेवा' },
  constitutional: { en: 'Constitutional & Judicial', ne: 'संवैधानिक निकाय' },
  province: { en: 'Provincial Governments', ne: 'प्रदेश सरकार' },
}

const DEVANAGARI_DIGITS = '०१२३४५६७८९'

export const num = (n: number, lang: Lang) =>
  lang === 'ne' ? String(n).replace(/\d/g, (d) => DEVANAGARI_DIGITS[Number(d)]) : String(n)
