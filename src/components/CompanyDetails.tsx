import type { MouseEvent } from 'react'
import { toUrl, type SearchParams } from '../hooks/useSearchParams'
import { readCompanyNumber } from '../search/companyNumber'
import type { RelatedCompanies } from '../search/related'
import type { Company } from '../search/types'
import { formatCapital, formatDate, formatRupees } from '../utils/format'
import { CompanyNumber } from './CompanyNumber'
import { CopyButton } from './CopyButton'

interface CompanyDetailsProps {
  company: Company
  related: RelatedCompanies
  onGoTo: (target: Partial<SearchParams>) => void
}

export function CompanyDetails({ company, related, onGoTo }: CompanyDetailsProps) {
  const { sameName, nowUsing, formerlyUsing } = related
  const link = new URL(toUrl({ query: company.companyNumber }), window.location.href).href

  return (
    <div className="details">
      <section>
        <h4>What the number tells you</h4>
        <dl className="anatomy">
          {readCompanyNumber(company).map(({ text, label, meaning }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <span className="anatomy__part">{text}</span>
                {meaning !== text && <span className="anatomy__meaning">{meaning}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <Lookalikes title="Other companies with this name" companies={sameName} onGoTo={onGoTo} />
      <Lookalikes
        title={`Now called ${company.formerName}`}
        note="This company gave the name up. These have it today."
        companies={nowUsing}
        onGoTo={onGoTo}
      />
      <Lookalikes
        title={`Used to be called ${company.name}`}
        note="Older papers with this name may belong to these."
        companies={formerlyUsing}
        onGoTo={onGoTo}
      />

      <div className="details__foot">
        <p>Exact paid-up capital: {formatRupees(company.paidUpCapital)}</p>
        <CopyButton text={link} label="Copy link to this company" visibleLabel />
      </div>
    </div>
  )
}

interface LookalikesProps {
  title: string
  note?: string
  companies: Company[]
  onGoTo: (target: Partial<SearchParams>) => void
}

function Lookalikes({ title, note, companies, onGoTo }: LookalikesProps) {
  if (companies.length === 0) return null

  const follow = (event: MouseEvent, query: string) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    onGoTo({ query })
    window.scrollTo({ top: 0 })
  }

  return (
    <section>
      <h4>{title}</h4>
      {note && <p className="details__note">{note}</p>}
      <ul className="lookalikes">
        {companies.map((c) => (
          <li key={c.companyNumber}>
            <a href={toUrl({ query: c.companyNumber })} onClick={(e) => follow(e, c.companyNumber)}>
              <CompanyNumber company={c} />
            </a>
            <span>{c.state}</span>
            <span>{formatDate(c.incorporated)}</span>
            <span className="lookalikes__capital">{formatCapital(c.paidUpCapital)}</span>
            <span className="status" data-status={c.status}>
              {c.status}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
