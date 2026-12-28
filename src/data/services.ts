/**
 * Services people search for by name, each with the office that runs it and the page where the
 * application starts. Names come from the service sites themselves, checked on 28 December 2026.
 * `office` is a portal id in portals.ts. Services whose pages did not respond that day
 * (e-passport pre-enrolment, PAN registration) are left out until they can be confirmed.
 */
export interface Service {
  id: string
  nameEn: string
  nameNe: string
  office: string
  url: string
  keywords: string[]
}

const s = (id: string, office: string, url: string, nameEn: string, nameNe: string, keywords: string): Service => ({
  id,
  office,
  url,
  nameEn,
  nameNe,
  keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
})

export const services: Service[] = [
  s('driving-licence', 'dotm', 'https://edlvrs.dotm.gov.np',
    'Driving Licence (EDL)', 'सवारी चालक अनुमतिपत्र (EDL)',
    'driving license, driving licence, license renewal, licence renewal, renew license, license, licence, sawari chalak anumati patra, anumati patra, chalak anumati, license form, trail, likhit, सवारी चालक अनुमतिपत्र, चालक अनुमतिपत्र, लाइसेन्स, लाइसेन्स नवीकरण, अनुमतिपत्र नवीकरण, सवारी लाइसेन्स'),
  s('voter-registration', 'election', 'https://applyvr.election.gov.np',
    'Voter Roll Pre-registration and Update', 'मतदाता नामावली प्रि-रजिष्ट्रेशन र अद्यावधिक',
    'voter registration, voter register, register to vote, voter list, voter roll update, new voter, मतदाता दर्ता, मतदाता नामावली, नाम दर्ता, भोटर दर्ता, मतदान दर्ता, nam दर्ता, namawali, namavali, voter namavali, votar'),
  s('company-registration', 'ocr', 'https://camis.ocr.gov.np',
    'Online Company Registration', 'अनलाइन कम्पनी दर्ता',
    'company registration, register a company, company darta, new company, private limited, प्रा. लि., कम्पनी दर्ता, नयाँ कम्पनी, कम्पनी रजिष्ट्रेशन, कम्पनी दर्ता अनलाइन, udyog darta company, firm registration'),
  s('passport-application', 'passport', 'https://nepalpassport.gov.np',
    'Passport Application and Renewal', 'राहदानी आवेदन र नवीकरण',
    'passport renewal, renew passport, passport apply, new passport, e-passport, rahadani nabikaran, rahadani, राहदानी नवीकरण, राहदानी बनाउने, राहदानी, राहदानी फारम'),
  s('lok-sewa-application', 'psc', 'https://psconline1.psc.gov.np',
    'Lok Sewa Online Application', 'लोक सेवा आयोग अनलाइन आवेदन',
    'lok sewa form, loksewa form, lok sewa apply, loksewa online, psc online, admit card, प्रवेश पत्र, लोक सेवा फारम, लोकसेवा फारम, लोक सेवा आवेदन, लोकसेवा अनलाइन, दरखास्त'),
  s('foreign-employment-permit', 'dofe', 'https://feims.dofe.gov.np',
    'Foreign Employment Permit (FEIMS)', 'वैदेशिक रोजगार अनुमति (FEIMS)',
    'labour permit, labor permit, shram swikriti, shram स्वीकृति, re-entry permit, punah shram, foreign employment permit, श्रम स्वीकृति, पुनः श्रम स्वीकृति, वैदेशिक रोजगार अनुमति, लेबर परमिट'),
  s('foreign-employment-complaint', 'dofe', 'https://ujuri.dofe.gov.np',
    'Foreign Employment Complaint', 'वैदेशिक रोजगार उजुरी',
    'foreign employment complaint, manpower fraud, baideshik rojgar ujur, वैदेशिक रोजगार उजुरी, वैदेशिक रोजगार गुनासो, म्यानपावर ठगी, रोजगार सम्झौता उजुरी'),
  s('document-attestation', 'consular', 'https://doc.nepalconsular.gov.np',
    'Document Attestation (NEATS)', 'कागजात प्रमाणीकरण (NEATS)',
    'document attestation, attestation, certificate attestation, pramanikaran, kaagaj pramanikaran, certify documents, प्रमाणीकरण, कागजात प्रमाणीकरण, शैक्षिक प्रमाणपत्र प्रमाणीकरण, सर्जमिन'),
  s('mobile-registration', 'nta', 'https://mdms.nta.gov.np',
    'Mobile Device Registration (MDMS)', 'मोबाइल डिभाइस दर्ता (MDMS)',
    'imei registration, register phone, mobile registration, mdms, imei check, phone from abroad, मोबाइल दर्ता, मोबाइल रजिष्ट्रेशन, आईएमईआई, विदेशबाट ल्याएको मोबाइल'),
  s('tims-card', 'ntb', 'https://tims.ntb.gov.np',
    'Trekking Registration (TIMS)', 'पदयात्रा दर्ता (टिम्स)',
    'tims card, tims, trekking permit, trek registration, Trekkers Information Management System, टिम्स कार्ड, पदयात्रा दर्ता, ट्रेकिङ परमिट'),
  s('national-park-ticket', 'parks-tickets', 'https://onlineticketing.dnpwc.gov.np',
    'National Park Entry Ticket', 'राष्ट्रिय निकुञ्ज प्रवेश टिकट',
    'national park ticket, park entry ticket, chitwan park ticket, sagarmatha permit, wildlife reserve ticket, निकुञ्ज टिकट, राष्ट्रिय निकुञ्ज प्रवेश, चितवन निकुञ्ज टिकट, निकुञ्ज अनुमति'),
  s('farmer-registration', 'farmer-registration', 'https://farmer.moald.gov.np',
    'Farmer Registration', 'किसान सूचीकरण',
    'farmer registration, farmer id, kisan card, kisan suchikaran, farmer listing, किसान सूचीकरण, किसान दर्ता, किसान परिचय पत्र, किसान कार्ड'),
  s('medical-entrance', 'mec-entrance', 'https://entrance.mec.gov.np',
    'Medical Entrance Registration (ERA)', 'चिकित्सा प्रवेश परीक्षा आवेदन (ERA)',
    'medical entrance, mbbs entrance, nursing entrance, mec entrance, entrance registration, cee, चिकित्सा प्रवेश परीक्षा, एमबीबीएस प्रवेश परीक्षा, नर्सिङ प्रवेश परीक्षा, प्रवेश परीक्षा फारम'),
  s('trademark-registration', 'doind', 'https://ipas.doind.gov.np',
    'Trademark and Patent Registration (IPAS)', 'ट्रेडमार्क र पेटेन्ट दर्ता (IPAS)',
    'trademark registration, register trademark, patent registration, trade mark, brand registration, ट्रेडमार्क दर्ता, पेटेन्ट दर्ता, ब्रान्ड दर्ता'),
  s('hello-sarkar', 'opmcm', 'https://gunaso.opmcm.gov.np',
    'Hello Sarkar Complaint', 'हेलो सरकार गुनासो',
    'hello sarkar, government complaint, public grievance, file complaint government, हेलो सरकार, सरकारी गुनासो, गुनासो दर्ता, उजुरी सरकार, 1111'),
]

export const serviceById = new Map(services.map((x) => [x.id, x]))
