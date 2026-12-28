import type { Category } from '@/data/portals'

export type Lang = 'en' | 'ne'

const dict = {
  brand: { en: 'Nepali Registry', ne: 'नेपाली रजिस्ट्री' },
  brandNe: { en: 'नेपाली रजिस्ट्री', ne: 'नेपाली रजिस्ट्री' },
  home: { en: 'Nepali Registry home', ne: 'नेपाली रजिस्ट्री गृहपृष्ठ' },
  skip: { en: 'Skip to content', ne: 'सामग्रीमा जानुहोस्' },
  menu: { en: 'Menu', ne: 'मेनु' },
  close: { en: 'Close', ne: 'बन्द' },
  navHome: { en: 'Home', ne: 'गृहपृष्ठ' },
  navRegistry: { en: 'Registry', ne: 'दर्ता' },
  navBookmarks: { en: 'Bookmarks', ne: 'बुकमार्क' },
  navMethod: { en: 'Method', ne: 'विधि' },
  needTo: { en: 'I need to…', ne: 'मलाई … छ' },
  needToLabel: { en: 'I need to: search services and offices', ne: 'मलाई चाहिन्छ: सेवा र कार्यालय खोज्नुहोस्' },
  theme: { en: 'Theme', ne: 'रङ' },
  language: { en: 'Language', ne: 'भाषा' },
  search: { en: 'Search', ne: 'खोज' },
  themeToLight: { en: 'Switch to light theme', ne: 'उज्यालो रङमा बदल्नुहोस्' },
  themeToDark: { en: 'Switch to dark theme', ne: 'अँध्यारो रङमा बदल्नुहोस्' },
  langSwitch: { en: 'नेपालीमा हेर्नुहोस्', ne: 'View in English' },

  heroTitle: { en: 'Namaste, Nepal', ne: 'नमस्ते, नेपाल' },
  heroSub: { en: 'Every official government website, one search away.', ne: 'सबै सरकारी वेबसाइट, एउटै खोजमा।' },
  searchLabel: { en: 'Search ministries, services and offices', ne: 'मन्त्रालय, सेवा र कार्यालय खोज्नुहोस्' },
  tryPrefix: { en: 'Try', ne: 'खोज्नुहोस्' },
  browseAll: { en: 'Browse all portals', ne: 'सबै पोर्टल हेर्नुहोस्' },
  statPortals: { en: 'portals', ne: 'पोर्टल' },
  statLive: { en: 'verified live', ne: 'प्रत्यक्ष प्रमाणित' },
  statProvinces: { en: 'provinces', ne: 'प्रदेश' },

  tasksTitle: { en: 'I need to…', ne: 'मलाई … गर्नु छ' },
  tasksSub: {
    en: 'The errands people come here for most, one tap from the office that handles them.',
    ne: 'मानिसहरू सबैभन्दा बढी खोज्ने काम, सम्बन्धित कार्यालयबाट एक क्लिक टाढा।',
  },

  featPassportBadge: { en: 'Online', ne: 'अनलाइन' },
  featPassportTitle: { en: 'Renew your passport.\nStart online.', ne: 'राहदानी नवीकरण।\nअनलाइनबाट सुरु।' },
  featPassportCta: { en: 'Fill the form', ne: 'फाराम भर्नुहोस्' },
  featPassportMore: { en: 'Department of Passports', ne: 'राहदानी विभाग' },
  featSearchBadge: { en: 'Bilingual', ne: 'द्विभाषी' },
  featSearchTitle: { en: 'Type it how you say it.\nमालपोत or malpot.', ne: 'जसरी बोल्नुहुन्छ, त्यसरी लेख्नुहोस्।\nमालपोत वा malpot।' },
  featSearchCta: { en: 'Open search', ne: 'खोज खोल्नुहोस्' },

  ctaEyebrow: { en: 'The registry', ne: 'दर्ता' },
  ctaTitle: { en: 'Every ministry, service and province, in one list.', ne: 'सबै मन्त्रालय, सेवा र प्रदेश, एउटै सूचीमा।' },
  ctaBody: {
    en: 'Filter by category, bookmark the offices you use, and copy any address in a tap.',
    ne: 'वर्गअनुसार छान्नुहोस्, प्रयोग गर्ने कार्यालय बुकमार्क गर्नुहोस्, र ठेगाना एक क्लिकमा कपी गर्नुहोस्।',
  },
  ctaButton: { en: 'Open the registry', ne: 'दर्ता खोल्नुहोस्' },
  methodLink: { en: 'How we verify', ne: 'हामी कसरी जाँच्छौं' },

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
  methodSub: {
    en: 'How the directory is compiled, checked and kept honest.',
    ne: 'यो निर्देशिका कसरी बनाइन्छ, जाँचिन्छ र इमानदार राखिन्छ।',
  },
  method1Title: { en: 'Only real domains', ne: 'वास्तविक डोमेन मात्र' },
  method1Body: {
    en: 'Every address was resolved in public DNS and matched to an Internet Archive snapshot. Nothing is guessed or invented.',
    ne: 'हरेक ठेगाना सार्वजनिक DNS मा भेटिएको र इन्टरनेट आर्काइभसँग मिलाइएको छ। केही पनि अनुमान गरिएको छैन।',
  },
  method2Title: { en: 'Live checks, labelled honestly', ne: 'प्रत्यक्ष जाँच, इमानदार चिन्ह' },
  method2Body: {
    en: 'Portals that answered a live HTTPS request carry the green Verified badge. The rest sit behind the national data centre, which often blocks visitors abroad, so they are marked DNS-listed.',
    ne: 'प्रत्यक्ष HTTPS जाँचमा जवाफ दिने पोर्टलमा हरियो प्रमाणित चिन्ह छ। बाँकी राष्ट्रिय डाटा सेन्टरमा छन्, जसले विदेशबाट पहुँच रोक्न सक्छ, त्यसैले DNS मा सूचीकृत लेखिएको छ।',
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
    en: 'Nepali Registry is an independent civic directory. It is not operated by, affiliated with, or endorsed by the Government of Nepal. Official sites end in .gov.np; check the address bar before you sign in or pay.',
    ne: 'नेपाली रजिस्ट्री एक स्वतन्त्र नागरिक निर्देशिका हो। यो नेपाल सरकारद्वारा सञ्चालित, सम्बद्ध वा समर्थित होइन। आधिकारिक साइटहरू .gov.np मा अन्त्य हुन्छन्; लगइन वा भुक्तानी गर्नुअघि ठेगाना जाँच्नुहोस्।',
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
