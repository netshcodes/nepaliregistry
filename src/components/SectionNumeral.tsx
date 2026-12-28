const DIGITS = '०१२३४५६७८९'

/** Oversized outlined Devanagari section number, cropped by the page edge. */
export function SectionNumeral({ n }: { n: number }) {
  return (
    <span aria-hidden="true" className="section-numeral pointer-events-none absolute right-0 top-12 select-none font-deva-display leading-none md:top-16">
      {DIGITS[0]}
      {DIGITS[n]}
    </span>
  )
}
