import { CompareToggle } from './Selection'
import { ChevronDown } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import type { SearchParams } from '../hooks/useSearchParams'
import { toWords } from '../search/normalize'
import type { RelatedCompanies } from '../search/related'
import type { Company, SearchHit } from '../search/types'
import { formatCapital, formatDate, plural } from '../utils/format'
import { RemoteDetails } from './RemoteDetails'
import { CompanyDetails } from './CompanyDetails'
import { CompanyNumber } from './CompanyNumber'
import { CopyButton } from './CopyButton'

interface CompanyRowProps {
  hit: SearchHit
  findRelated?: ((company: Company) => RelatedCompanies) | undefined
  onGoTo: (target: Partial<SearchParams>) => void
}

/** Lightens the words the search did not ask for, so near twins stand apart. */
function NameText({ name, matched }: { name: string; matched: ReadonlySet<string> | null }) {
  if (!matched || matched.size === 0) return name
  return name.split(' ').map((word, i) => {
    const isMatched = toWords(word).some((w) => matched.has(w))
    return (
      <span key={i} className={isMatched ? undefined : 'name__other'}>
        {i > 0 && ' '}
        {word}
      </span>
    )
  })
}

export function CompanyRow({ hit, findRelated, onGoTo }: CompanyRowProps) {
  const { company, matchedOn, matchedWords, group, numberDifferences } = hit
  const [open, setOpen] = useState(false)
  const id = useId()
  const related = useMemo(() => findRelated?.(company), [findRelated, company])

  // Under "5 companies have this name" the reader already knows.
  const namesakes = group === 'name' ? 0 : (hit.namesakes ?? related?.sameName.length ?? 0)

  return (
    <li
      className="company"
      data-open={open}
      data-cin={company.companyNumber}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault()
          setOpen(false)
          event.currentTarget.querySelector<HTMLButtonElement>('[data-row]')?.focus()
        }
      }}
    >
      <span
        className="monogram"
        data-colour={(company.name.codePointAt(0)! + company.name.length) % 6}
        aria-hidden="true"
      >
        {company.name
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase()}
      </span>
      <div className="company__identity">
        <h3 className="company__name">
          <button
            type="button"
            data-row
            aria-expanded={open}
            aria-controls={`${id}-details`}
            aria-describedby={`${id}-number ${id}-facts`}
            onClick={() => setOpen((current) => !current)}
          >
            <NameText name={company.name} matched={matchedOn === 'name' ? matchedWords : null} />
          </button>
        </h3>
        {company.formerName && (
          <p className={matchedOn === 'former_name' ? 'company__former is-match' : 'company__former'}>
            Formerly <span>{company.formerName}</span>
          </p>
        )}
        <p className="company__number">
          <CompanyNumber id={`${id}-number`} company={company} differences={numberDifferences} />
          <CopyButton text={company.companyNumber} label={`Copy number ${company.companyNumber}`} />{' '}
          <CompareToggle company={company} />
        </p>
        {namesakes > 0 && (
          <p className="company__namesakes">
            {plural(namesakes, 'other company has', 'other companies have')} this name
          </p>
        )}
      </div>
      <dl className="facts" id={`${id}-facts`}>
        <div className="facts__state">
          <dt>State</dt>
          <dd>{company.state}</dd>
        </div>
        <div className="facts__date">
          <dt>Incorporated</dt>
          <dd>{formatDate(company.incorporated)}</dd>
        </div>
        <div className="facts__capital">
          <dt>Paid-up capital</dt>
          <dd>{formatCapital(company.paidUpCapital)}</dd>
        </div>
        <div className="facts__status">
          <dt>Status</dt>
          <dd>
            <span className="status" data-status={company.status}>
              {company.status}
            </span>
          </dd>
        </div>
      </dl>
      <ChevronDown className="company__chevron" aria-hidden="true" />
      <div id={`${id}-details`} className="company__details" hidden={!open}>
        {open && (
          <button
            type="button"
            className="back-row"
            onClick={(e) => {
              setOpen(false)
              e.currentTarget.closest('li')?.querySelector<HTMLButtonElement>('[data-row]')?.focus()
            }}
          >
            Back to results
          </button>
        )}
        {open &&
          (related ? (
            <CompanyDetails company={company} related={related} onGoTo={onGoTo} />
          ) : (
            <RemoteDetails cin={company.companyNumber} onGoTo={onGoTo} />
          ))}
      </div>
    </li>
  )
}
