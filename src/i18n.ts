import type { Category } from './data/portals'

export type Lang = 'en' | 'ne'

const dict = {
  bannerMore: {
    en: 'Nepali Registry is not run by the Government of Nepal. Official sites end in .gov.np; always check the address bar before you sign in or pay.',
    ne: 'नेपाली रजिस्ट्री नेपाल सरकारद्वारा सञ्चालित होइन। आधिकारिक साइटहरू .gov.np मा अन्त्य हुन्छन्; लगइन वा भुक्तानी गर्नुअघि ठेगाना जाँच गर्नुहोस्।',
  },
  close: { en: 'Close', ne: 'बन्द' },
  independent: { en: 'Independent directory', ne: 'स्वतन्त्र निर्देशिका' },
  browseRegistry: { en: 'Browse the registry', ne: 'दर्ता हेर्नुहोस्' },
  darkMode: { en: 'Dark mode', ne: 'अँध्यारो मोड' },
  matchLabel: { en: 'Try a search in any script', ne: 'कुनै पनि लिपिमा खोजेर हेर्नुहोस्' },
  matchExamples: { en: 'Example searches', ne: 'उदाहरण खोज' },
  pauseDemo: { en: 'Pause demo', ne: 'डेमो रोक्नुहोस्' },
  playDemo: { en: 'Play demo', ne: 'डेमो चलाउनुहोस्' },
  registryShort: { en: 'official websites', ne: 'आधिकारिक वेबसाइट' },
  browseFullRegistry: { en: 'Browse the full registry', ne: 'पूरा दर्ता हेर्नुहोस्' },
  showInRegistry: { en: 'Show in registry', ne: 'दर्तामा हेर्नुहोस्' },
  filterHint: { en: 'Filter the registry, or press Enter to search', ne: 'दर्ता छान्नुहोस्, वा खोज्न Enter थिच्नुहोस्' },
  heroTitle: { en: 'Every office, One registry', ne: 'हरेक कार्यालय, एउटै रजिस्ट्री' },
  heroSub: { en: 'Every official government website, one search away.', ne: 'सबै सरकारी वेबसाइट, एउटै खोजमा।' },
  searchLabel: { en: 'Search government portals', ne: 'सरकारी पोर्टल खोज्नुहोस्' },
  tryPrefix: { en: 'Try', ne: 'खोज्नुहोस्' },
  askAnything: { en: 'Search any office, service or keyword…', ne: 'कुनै कार्यालय, सेवा वा शब्द खोज्नुहोस्…' },
  registry: { en: 'The registry', ne: 'दर्ता' },
  filterLabel: { en: 'Filter this list', ne: 'यो सूची छान्नुहोस्' },
  filterPlaceholder: { en: 'Filter by name or keyword', ne: 'नाम वा शब्दले छान्नुहोस्' },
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
  language: { en: 'Language', ne: 'भाषा' },
  navDirectory: { en: 'Registry', ne: 'दर्ता' },
  navHow: { en: 'Method', ne: 'विधि' },
  navSearch: { en: 'Search', ne: 'खोज' },
  featPassportBadge: { en: 'Online', ne: 'अनलाइन' },
  featPassportTitle: { en: 'Renew your passport.\nStart online.', ne: 'राहदानी नवीकरण।\nअनलाइनबाट सुरु।' },
  featPassportCta: { en: 'Fill the form', ne: 'फाराम भर्नुहोस्' },
  featPassportMore: { en: 'Department of Passports', ne: 'राहदानी विभाग' },
  featSearchBadge: { en: 'Bilingual', ne: 'द्विभाषी' },
  featSearchTitle: { en: 'Type it how you say it.\nमालपोत or malpot.', ne: 'जसरी बोल्नुहुन्छ, त्यसरी लेख्नुहोस्।\nमालपोत वा malpot।' },
  howTitle: { en: 'How it works', ne: 'कसरी काम गर्छ' },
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
  footCenter: { en: 'Every office,\none registry', ne: 'सबै निकाय,\nएउटै दर्ता' },
  footRight: { en: 'Links checked\n27 December 2026', ne: 'लिंक जाँच मिति\n२७ डिसेम्बर २०२६' },
  footStatus: { en: 'live', ne: 'प्रत्यक्ष' },
  footDns: { en: 'DNS-verified', ne: 'DNS-प्रमाणित' },
  source: { en: 'Source code', ne: 'स्रोत कोड' },
  skip: { en: 'Skip to content', ne: 'सामग्रीमा जानुहोस्' },
  registryPageSub: {
    en: 'Every official .gov.np portal, by category. Filter, bookmark and copy any address.',
    ne: 'सबै आधिकारिक .gov.np पोर्टल, वर्गअनुसार। छान्नुहोस्, बुकमार्क गर्नुहोस् र ठेगाना कपी गर्नुहोस्।',
  },
  howPageSub: { en: 'How every address is found, checked and kept honest.', ne: 'हरेक ठेगाना कसरी भेटिन्छ, जाँचिन्छ र इमानदार राखिन्छ।' },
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
