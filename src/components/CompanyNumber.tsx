import { readCompanyNumber } from '../search/companyNumber'
import type { Company } from '../search/types'

interface CompanyNumberProps {
  id?: string
  company: Company
  /** Positions to mark as different from what was typed */
  differences?: readonly number[]
}

/**
 * The number spaced into its real parts, with state and year stressed because
 * that is where companies with the same name usually differ. The spacing is
 * only visual: selecting and copying gives the plain 21 characters.
 */
export function CompanyNumber({ id, company, differences = [] }: CompanyNumberProps) {
  return (
    <span id={id} className="number" translate="no">
      {readCompanyNumber(company).map(({ text, start, label }) => (
        <span key={label} data-part={label}>
          {[...text].map((char, i) => (differences.includes(start + i) ? <mark key={i}>{char}</mark> : char))}
        </span>
      ))}
    </span>
  )
}
