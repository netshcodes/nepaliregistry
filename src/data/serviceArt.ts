/** Service ids with a still in public/service-art. `true` means a matching -loop.webp exists. */
export const SERVICE_ART: Record<string, boolean> = {
  'driving-licence': true,
  'voter-registration': true,
  'company-registration': false,
  'passport-application': true,
  'lok-sewa-application': true,
  'foreign-employment-permit': false,
  'foreign-employment-complaint': false,
  'document-attestation': true,
  'mobile-registration': false,
  'tims-card': false,
  'national-park-ticket': false,
  'farmer-registration': true,
  'medical-entrance': false,
  'trademark-registration': true,
  'hello-sarkar': true,
}

export const hasServiceArt = (id: string) => id in SERVICE_ART
