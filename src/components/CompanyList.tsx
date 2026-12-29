import { useContext } from 'react'
import { LayoutContext } from './Preferences'
import {ArrowLeft,ArrowRight} from 'lucide-react'
import { PAGE_SIZE as PAGE } from '../data/contracts'
import { useEffect, useRef, useState } from 'react'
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
  /** Asks for the next page when it is not loaded yet, or asks again after a failure */
  onMore?: (() => void) | undefined
  moreFailed?: boolean | undefined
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

interface Range {
  from: number
  to: number
}

/** The companies in the range, still in their sections. Headings keep counting the whole section. */
function takeRange(sections: HitSection[], { from, to }: Range) {
  let start = 0
  return sections.flatMap((section) => {
    const rows = section.hits.slice(Math.max(0, from - start), Math.max(0, to - start))
    start += section.hits.length
    return rows.length > 0 ? [{ section, rows }] : []
  })
}

export function CompanyList({
  hits,
  total,
  onMore,
  moreFailed = false,
  grouped,
  filtered,
  findRelated,
  onGoTo,
}: CompanyListProps) {
  const { layout } = useContext(LayoutContext)
  const [range, setRange] = useState<Range>({ from: 0, to: PAGE })
  // Asked for, but not loaded yet. The current companies stay until it arrives.
  const [wanted, setWanted] = useState<Range>()
  const focusAt = useRef<number>(null)

  if (wanted && hits.length >= Math.min(wanted.to, total)) {
    setRange(wanted)
    setWanted(undefined)
  }

  function show(next: Range, focus: number) {
    focusAt.current = focus
    if (hits.length >= Math.min(next.to, total)) {
      setWanted(undefined)
      setRange(next)
    } else {
      setWanted(next)
      onMore?.()
    }
  }

  // The button that was pressed may be gone, so the first new company takes the keyboard.
  useEffect(() => {
    if (focusAt.current === null) return
    focusRow(focusAt.current)
    focusAt.current = null
  }, [range])

  const sections: HitSection[] = grouped ? groupHits(hits) : [{ group: 'listed', legalForm: null, hits }]
  const firstToCompare = sections.find((s) => s.group === 'name' && s.hits.length > 1)
  const { from, to } = range
  const left = total - to
  const loading = wanted !== undefined && !moreFailed
  const partialPage = left > 0 || from > 0

  return (
    <div className="directory" data-layout={layout} onKeyDown={moveBetweenRows}>
      <div className="columns" aria-hidden="true">
        <span>Company</span>
        <span>State</span>
        <span>Incorporated</span>
        <span>Paid-up capital</span>
        <span>Status</span>
      </div>
      {takeRange(sections, range).map(({ section, rows }) => {
        const heading = sectionHeading(section, {
          isFirst: section === sections[0],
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
      {wanted && moreFailed && (
        <p className="more__error" role="alert">
          The next companies did not load. The ones above are still correct.
        </p>
      )}
      {total > PAGE && (
        <div className="more" aria-busy={loading}>
          <button
            type="button"
            className="button button--quiet"
            aria-label="Previous page"
            disabled={from === 0 || loading}
            onClick={() => show({ from: from - PAGE, to: from }, 0)}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Previous
          </button>
          <p>
            Showing {formatCount(from + 1)}–{formatCount(Math.min(to, total))} of {formatCount(total)}
          </p>
          <button
            type="button"
            className="button button--quiet"
            aria-label="Next page"
            disabled={left <= 0 || loading}
            onClick={() => show({ from: to, to: to + PAGE }, 0)}
          >
            Next
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          {left > 0 && (
            <button
              type="button"
              className="button show-more"
              disabled={loading}
              onClick={() => (wanted ? onMore?.() : show({ from, to: to + PAGE }, to - from))}
            >
              {loading ? 'Loading…' : wanted ? 'Try again' : `Show ${Math.min(PAGE, left)} more`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
