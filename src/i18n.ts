import type { Category } from './data/portals'

export type Lang = 'en' | 'ne'

const dict = {
  bannerMore: {
    en: 'NepaliRegistry is not run by the Government of Nepal. Official sites end in .gov.np; always check the address bar before you sign in or pay.',
    ne: 'NepaliRegistry नेपाल सरकारद्वारा सञ्चालित होइन। आधिकारिक साइटहरू .gov.np मा अन्त्य हुन्छन्; लगइन वा भुक्तानी गर्नुअघि ठेगाना जाँच गर्नुहोस्।',
  },
  primaryNav: { en: 'Sections', ne: 'खण्डहरू' },
  close: { en: 'Close', ne: 'बन्द' },
  heroEyebrow: { en: 'An independent register of Government of Nepal websites', ne: 'नेपाल सरकारका वेबसाइटहरूको स्वतन्त्र दर्ता' },
  heroTitleA: { en: 'Every office of the state,', ne: 'राज्यका सबै कार्यालय,' },
  heroTitleB: { en: 'in one register.', ne: 'एउटै दर्तामा।' },
  heroSub: {
    en: 'Find the right .gov.np portal in English, नेपाली or romanised Nepali, and land on the office that handles it the first time.',
    ne: 'अंग्रेजी, नेपाली वा रोमन नेपालीमा खोज्नुहोस् र पहिलो पटकमै सम्बन्धित कार्यालयको .gov.np पोर्टलमा पुग्नुहोस्।',
  },
  heroNote: { en: 'Not run by the Government of Nepal. Official sites always end in .gov.np.', ne: 'नेपाल सरकारद्वारा सञ्चालित होइन। आधिकारिक साइट सधैं .gov.np मा अन्त्य हुन्छन्।' },
  statPortals: { en: 'Official portals', ne: 'आधिकारिक पोर्टल' },
  statMinistries: { en: 'Ministries', ne: 'मन्त्रालय' },
  statProvinces: { en: 'Provinces', ne: 'प्रदेश' },
  statLanguages: { en: 'Languages, plus romanised', ne: 'भाषा, रोमनसहित' },
  contourLabel: { en: 'Sagarmatha', ne: 'सगरमाथा' },
  contourHeight: { en: '8,849 m', ne: '८,८४९ मि.' },
  searchLabel: { en: 'Search government portals', ne: 'सरकारी पोर्टल खोज्नुहोस्' },
  tryPrefix: { en: 'Try', ne: 'खोज्नुहोस्' },
  needTo: { en: 'I need to…', ne: 'मलाई चाहिएको…' },
  needToSub: { en: 'Jump straight to the portal that handles it.', ne: 'सम्बन्धित पोर्टलमा सिधै जानुहोस्।' },
  registry: { en: 'The register', ne: 'दर्ता' },
  registrySub: { en: 'official websites across every tier of government.', ne: 'सरकारका सबै तहका आधिकारिक वेबसाइटहरू।' },
  filterLabel: { en: 'Filter this list', ne: 'यो सूची छान्नुहोस्' },
  filterPlaceholder: { en: 'Filter by name or keyword', ne: 'नाम वा शब्दले छान्नुहोस्' },
  all: { en: 'All portals', ne: 'सबै पोर्टल' },
  bookmarked: { en: 'Bookmarked', ne: 'बुकमार्क' },
  noBookmarks: { en: 'No bookmarks yet. Press the bookmark icon on any portal to keep it here.', ne: 'अहिलेसम्म बुकमार्क छैन। कुनै पनि पोर्टलको बुकमार्क चिन्ह थिच्नुहोस्।' },
  noMatches: { en: 'Nothing matches that filter.', ne: 'त्यो खोजसँग मिल्ने केही भेटिएन।' },
  bookmark: { en: 'Bookmark', ne: 'बुकमार्क' },
  removeBookmark: { en: 'Remove bookmark', ne: 'बुकमार्क हटाउनुहोस्' },
  copyUrl: { en: 'Copy link', ne: 'लिंक कपी' },
  copied: { en: 'Link copied', ne: 'लिंक कपी भयो' },
  saved: { en: 'Bookmarked', ne: 'बुकमार्क गरियो' },
  removed: { en: 'Bookmark removed', ne: 'बुकमार्क हटाइयो' },
  copyFailed: { en: 'Couldn’t copy. Select the address instead.', ne: 'कपी भएन। ठेगाना छानेर कपी गर्नुहोस्।' },
  liveCheck: { en: 'Responded to a live check', ne: 'प्रत्यक्ष जाँचमा प्रतिक्रिया दियो' },
  dnsCheck: { en: 'Verified in DNS; may block visitors outside Nepal', ne: 'DNS मा प्रमाणित; नेपालबाहिरबाट अवरुद्ध हुन सक्छ' },
  opensNewTab: { en: 'opens in a new tab', ne: 'नयाँ ट्याबमा खुल्छ' },
  paletteLabel: { en: 'Search the registry', ne: 'दर्तामा खोज्नुहोस्' },
  palettePlaceholder: { en: 'Try passport, malpot, लोक सेवा, PAN…', ne: 'राहदानी, मालपोत, loksewa, PAN… खोज्नुहोस्' },
  quickTasks: { en: 'Quick tasks', ne: 'छिटो काम' },
  results: { en: 'Results', ne: 'नतिजा' },
  resultsCount: { en: 'results', ne: 'नतिजा' },
  resultCount: { en: 'result', ne: 'नतिजा' },
  noResults: { en: 'No portal matches that yet. Try a department name, a service, or a Nepali word.', ne: 'मिल्ने पोर्टल भेटिएन। विभागको नाम, सेवा वा नेपाली शब्द प्रयोग गर्नुहोस्।' },
  open: { en: 'Open', ne: 'खोल्नुहोस्' },
  copyShort: { en: 'Copy', ne: 'कपी' },
  closeShort: { en: 'Close', ne: 'बन्द' },
  theme: { en: 'Theme', ne: 'रङ' },
  system: { en: 'System', ne: 'प्रणाली' },
  light: { en: 'Light', ne: 'उज्यालो' },
  dark: { en: 'Dark', ne: 'अँध्यारो' },
  language: { en: 'Language', ne: 'भाषा' },
  navHome: { en: 'Home', ne: 'गृहपृष्ठ' },
  navTasks: { en: 'Tasks', ne: 'काम' },
  navDirectory: { en: 'Register', ne: 'दर्ता' },
  navBookmarks: { en: 'Bookmarks', ne: 'बुकमार्क' },
  navHow: { en: 'Method', ne: 'विधि' },
  navSearch: { en: 'Search', ne: 'खोज' },
  shortcuts: { en: 'Shortcuts', ne: 'सर्टकट' },
  scSearch: { en: 'Search', ne: 'खोज' },
  scCards: { en: 'Move between portals', ne: 'पोर्टलहरूबीच सर्नुहोस्' },
  scBookmark: { en: 'Bookmark focused portal', ne: 'छानिएको पोर्टल बुकमार्क' },
  scCopy: { en: 'Copy focused link', ne: 'छानिएको लिंक कपी' },
  featPassportBadge: { en: 'Online', ne: 'अनलाइन' },
  featPassportTitle: { en: 'Renew your passport.\nStart online.', ne: 'राहदानी नवीकरण।\nअनलाइनबाट सुरु।' },
  featPassportCta: { en: 'Fill the form', ne: 'फाराम भर्नुहोस्' },
  featPassportMore: { en: 'Department of Passports', ne: 'राहदानी विभाग' },
  featSearchBadge: { en: 'Bilingual', ne: 'द्विभाषी' },
  featSearchTitle: { en: 'Type it how you say it.\nमालपोत or malpot.', ne: 'जसरी बोल्नुहुन्छ, त्यसरी लेख्नुहोस्।\nमालपोत वा malpot।' },
  featSearchCta: { en: 'Open search', ne: 'खोज खोल्नुहोस्' },
  howTitle: { en: 'How the register is kept', ne: 'दर्ता कसरी राखिन्छ' },
  how1Title: { en: 'Only official addresses.', ne: 'आधिकारिक ठेगाना मात्र।' },
  how1Body: {
    en: 'Every entry points at a government domain, checked against public DNS and the Internet Archive. Sites that answered our live check carry a green mark.',
    ne: 'हरेक प्रविष्टि सरकारी डोमेनमा जोडिएको छ, सार्वजनिक DNS र इन्टरनेट आर्काइभमा जाँच गरिएको। प्रत्यक्ष जाँचमा प्रतिक्रिया दिने साइटमा हरियो चिन्ह छ।',
  },
  how2Title: { en: 'Search the way you speak.', ne: 'बोलेजस्तै खोज्नुहोस्।' },
  how2Body: {
    en: 'English, Devanagari and romanised Nepali all work, and so do typos. “nagrikta”, “नागरिकता” and “citizenship” all land on the same office.',
    ne: 'अंग्रेजी, देवनागरी र रोमन नेपाली सबै चल्छन्, टाइपो पनि। “nagrikta”, “नागरिकता” र “citizenship” एउटै कार्यालयमा पुग्छन्।',
  },
  how3Title: { en: 'Your bookmarks stay yours.', ne: 'तपाईंका बुकमार्क तपाईंकै।' },
  how3Body: {
    en: 'Bookmarks, theme and language live in your browser. Nothing is collected, and there is no account to create.',
    ne: 'बुकमार्क, रङ र भाषा तपाईंको ब्राउजरमै रहन्छन्। कुनै जानकारी सङ्कलन हुँदैन, खाता बनाउनु पर्दैन।',
  },
  footLeft: { en: 'Independent civic project.\nNot affiliated with the Government of Nepal.', ne: 'स्वतन्त्र नागरिक परियोजना।\nनेपाल सरकारसँग आबद्ध छैन।' },
  footAbout: {
    en: 'A bilingual register of official Government of Nepal websites, kept by hand and checked against public DNS.',
    ne: 'नेपाल सरकारका आधिकारिक वेबसाइटहरूको द्विभाषी दर्ता, हातैले राखिएको र सार्वजनिक DNS मा जाँचिएको।',
  },
  footRegister: { en: 'Register status', ne: 'दर्ताको अवस्था' },
  footChecked: { en: 'Links checked 27 December 2026', ne: 'लिंक जाँच मिति २७ डिसेम्बर २०२६' },
  footStatus: { en: 'live', ne: 'प्रत्यक्ष' },
  footDns: { en: 'DNS-verified', ne: 'DNS-प्रमाणित' },
  source: { en: 'Source code', ne: 'स्रोत कोड' },
  skip: { en: 'Skip to directory', ne: 'निर्देशिकामा जानुहोस्' },
} as const

export type Key = keyof typeof dict

export const translate = (lang: Lang) => (key: Key) => dict[key][lang]

export const categoryLabel: Record<Category, { en: string; ne: string; short: { en: string; ne: string } }> = {
  ministry: { en: 'Ministries', ne: 'मन्त्रालयहरू', short: { en: 'Ministry', ne: 'मन्त्रालय' } },
  service: { en: 'Citizen Services', ne: 'नागरिक सेवा', short: { en: 'Service', ne: 'सेवा' } },
  constitutional: { en: 'Constitutional & Judicial Bodies', ne: 'संवैधानिक निकाय', short: { en: 'Constitutional', ne: 'संवैधानिक' } },
  province: { en: 'Provincial Governments', ne: 'प्रदेश सरकार', short: { en: 'Province', ne: 'प्रदेश' } },
}

const NE_DIGITS = '०१२३४५६७८९'
export const num = (n: number, lang: Lang) =>
  lang === 'ne' ? String(n).replace(/\d/g, (d) => NE_DIGITS[Number(d)]) : String(n)

export const numPad = (n: number, lang: Lang, width = 2) => num(n, lang).padStart(width, lang === 'ne' ? '०' : '0')
