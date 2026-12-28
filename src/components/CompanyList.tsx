import { useState } from 'react'
import type { SearchParams } from '../hooks/useSearchParams'
import type { RelatedCompanies } from '../search/related'
import type { Company, HitGroup, SearchHit } from '../search/types'
import { formatCount, plural } from '../utils/format'
import { CompanyRow } from './CompanyRow'
import { moveBetweenRows } from './rowFocus'

const PAGE = 25

interface CompanyListProps {
  hits: SearchHit[]
  grouped: boolean
  filtered: boolean
  findRelated: (company: Company) => RelatedCompanies
  onGoTo: (target: Partial<SearchParams>) => void
}

interface GroupContext {
  size: number
  isFirst: boolean
  isOnly: boolean
  filtered: boolean
}

/**
 * Headings appear only where they tell the reader something the rows do not.
 * With a filter on, a count would understate how many companies share the name.
 */
function groupHeading(group: HitGroup, { size, isFirst, isOnly, filtered }: GroupContext): string | null {
  switch (group) {
    case 'name':
      if (size === 1 && isOnly) return null
      return size > 1 && !filtered ? `${formatCount(size)} companies have this name` : 'Same name'
    case 'former_name':
      return filtered
        ? 'Used to have this name'
        : `${plural(size, 'company', 'companies')} used to have this name`
    case 'similar':
      return isFirst ? null : 'Similar names'
    default:
      return null
  }
}

function splitIntoGroups(hits: SearchHit[], grouped: boolean) {
  const groups: { group: HitGroup; hits: SearchHit[] }[] = []
  for (const hit of hits) {
    const last = groups.at(-1)
    if (last && (!grouped || last.group === hit.group)) last.hits.push(hit)
    else groups.push({ group: hit.group, hits: [hit] })
  }
  return groups
}

export function CompanyList({ hits, grouped, filtered, findRelated, onGoTo }: CompanyListProps) {
  const [limit, setLimit] = useState(PAGE)
  const sizeOf = (group: HitGroup) => hits.filter((h) => h.group === group).length
  const remaining = hits.length - limit

  return (
    <div onKeyDown={moveBetweenRows}>
      <div className="columns" aria-hidden="true">
        <span>Company</span>
        <span>State</span>
        <span>Incorporated</span>
        <span>Paid-up capital</span>
        <span>Status</span>
      </div>
      {splitIntoGroups(hits.slice(0, limit), grouped).map(({ group, hits: rows }, i) => {
        const heading = grouped
          ? groupHeading(group, {
              size: sizeOf(group),
              isFirst: i === 0,
              isOnly: sizeOf(group) === hits.length,
              filtered,
            })
          : null
        return (
          <section key={group} className="group">
            {heading && (
              <h2 className="group__heading">
                {heading}
                {group === 'name' && rows.length > 1 && (
                  <span className="group__hint">Compare the state, date and number to pick yours.</span>
                )}
              </h2>
            )}
            <ul className="companies">
              {rows.map((hit) => (
                <CompanyRow key={hit.company.companyNumber} hit={hit} findRelated={findRelated} onGoTo={onGoTo} />
              ))}
            </ul>
          </section>
        )
      })}
      {remaining > 0 && (
        <div className="more">
          <p>
            Showing {formatCount(limit)} of {formatCount(hits.length)}
          </p>
          <button type="button" className="button button--quiet" onClick={() => setLimit(limit + PAGE)}>
            Show {Math.min(PAGE, remaining)} more
          </button>
        </div>
      )}
    </div>
  )
}
