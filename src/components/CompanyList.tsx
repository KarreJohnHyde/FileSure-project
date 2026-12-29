import { PAGE_SIZE as PAGE } from '../data/contracts'
import { useEffect, useState } from 'react'
import type { SearchParams } from '../hooks/useSearchParams'
import type { RelatedCompanies } from '../search/related'
import { groupHits, type HitSection } from '../search/groupHits'
import type { Company, SearchHit } from '../search/types'
import { formatCount, plural } from '../utils/format'
import { CompanyRow } from './CompanyRow'
import { focusRow, moveBetweenRows } from './rowFocus'

interface CompanyListProps {
  total: number
  hits: SearchHit[]
  grouped: boolean
  filtered: boolean
  onMore?: (() => void) | undefined
  fetching?: boolean | undefined
  findRelated?: ((company: Company) => RelatedCompanies) | undefined
  onGoTo: (target: Partial<SearchParams>) => void
}

interface SectionContext {
  isFirst: boolean
  isOnly: boolean
  filtered: boolean
}

/**
 * Headings appear only where they tell the reader something the rows do not.
 * With a filter on, a count would understate how many companies share the name.
 */
function sectionHeading(section: HitSection, { isFirst, isOnly, filtered }: SectionContext): string | null {
  const { group, legalForm } = section
  const size = section.hits.length
  switch (group) {
    case 'name':
      if (size === 1 && isOnly) return null
      if (legalForm) {
        return filtered
          ? `Same name, ${legalForm}`
          : plural(size, `${legalForm} company has this name`, `${legalForm} companies have this name`)
      }
      return size > 1 && !filtered ? `${formatCount(size)} companies have this name` : 'Same name'
    case 'former_name': {
      const asForm = legalForm ? ` as ${legalForm}` : ''
      return filtered
        ? `Used to have this name${asForm}`
        : `${plural(size, 'company', 'companies')} used to have this name${asForm}`
    }
    case 'similar':
      return isFirst ? null : 'Similar names'
    default:
      return null
  }
}

/** The first `limit` companies, still in their sections. Headings keep counting the whole section. */
function takeFirst(sections: HitSection[], limit: number) {
  let taken = 0
  return sections.flatMap((section) => {
    const rows = section.hits.slice(0, Math.max(0, limit - taken))
    taken += section.hits.length
    return rows.length > 0 ? [{ section, rows }] : []
  })
}

export function CompanyList({
  hits,
  total,
  onMore,
  fetching,
  grouped,
  filtered,
  findRelated,
  onGoTo,
}: CompanyListProps) {
  const [localLimit, setLimit] = useState(PAGE)
  const limit = onMore ? hits.length : localLimit
  const sections: HitSection[] = grouped ? groupHits(hits) : [{ group: 'listed', legalForm: null, hits }]
  const firstToCompare = sections.find((s) => s.group === 'name' && s.hits.length > 1)
  const remaining = total - limit
  const partialPage = total > hits.length

  useEffect(() => {
    if (limit > PAGE) focusRow(Math.floor((limit - 1) / PAGE) * PAGE)
  }, [limit])

  return (
    <div onKeyDown={moveBetweenRows}>
      <div className="columns" aria-hidden="true">
        <span>Company</span>
        <span>State</span>
        <span>Incorporated</span>
        <span>Paid-up capital</span>
        <span>Status</span>
      </div>
      {takeFirst(sections, limit).map(({ section, rows }, i) => {
        const heading = sectionHeading(section, {
          isFirst: i === 0,
          isOnly: sections.length === 1,
          filtered: filtered || partialPage,
        })
        return (
          <section key={`${section.group} ${section.legalForm}`} className="group">
            {heading && (
              <h2 className="group__heading">
                {heading}
                {section === firstToCompare && (
                  <span className="group__hint">Compare the state, date and number to pick yours.</span>
                )}
              </h2>
            )}
            <ul className="companies">
              {rows.map((hit) => (
                <CompanyRow
                  key={hit.company.companyNumber}
                  hit={hit}
                  findRelated={findRelated}
                  onGoTo={onGoTo}
                />
              ))}
            </ul>
          </section>
        )
      })}
      {remaining > 0 && (
        <div className="more">
          <p>
            Showing {formatCount(limit)} of {formatCount(total)}
          </p>
          <button
            type="button"
            className="button button--quiet"
            aria-disabled={fetching}
            onClick={fetching ? undefined : (onMore ?? (() => setLimit(limit + PAGE)))}
          >
            {fetching ? 'Loading...' : `Show ${Math.min(PAGE, remaining)} more`}
          </button>
        </div>
      )}
    </div>
  )
}
