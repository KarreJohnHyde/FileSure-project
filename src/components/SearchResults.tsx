import { hasBounds } from '../search/ranges'
import { SummaryStrip } from './SummaryStrip'
import { Loading } from './LoadStates'
import type { RelatedCompanies } from '../search/related'
import type { Company, SearchResponse } from '../search/types'
import type { SearchParams } from '../hooks/useSearchParams'
import { formatCount } from '../utils/format'
import { CompanyList } from './CompanyList'
import { Discover } from './Discover'
import { Filters } from './Filters'
import { NoResults } from './NoResults'
import { ReadingNotes } from './ReadingNotes'
import { describeResults } from './describeResults'

export interface SearchResultsProps {
  params: SearchParams
  response: SearchResponse
  /** The response still belongs to the previous search. Only its filter counts may show. */
  pending?: boolean
  onMore?: (() => void) | undefined
  moreFailed?: boolean | undefined
  findRelated?: ((company: Company) => RelatedCompanies) | undefined
  unreadableRows: number
  onChange: (change: Partial<SearchParams>) => void
  onGoTo: (target: Partial<SearchParams>) => void
}

export function SearchResults(props: SearchResultsProps) {
  const { params, response, pending = false, findRelated, unreadableRows, onChange, onGoTo } = props
  const hasHits = response.hits.length > 0
  const filtersUseful = hasHits || response.outcome === 'hidden_by_filters'
  const browsing = response.outcome === 'browse' && !params.state && !params.status && !hasBounds(params)

  return (
    <>
      <div className="result-bar">
        <div role="status" className={hasHits || pending ? undefined : 'visually-hidden'}>
          {pending ? (
            <p className="summary summary--pending">Searching…</p>
          ) : hasHits ? (
            <h2 className="summary">{describeResults(response, params)}</h2>
          ) : (
            describeResults(response, params)
          )}
        </div>
        {filtersUseful && (
          <Filters params={params} facets={response.facets} showClear={hasHits} onChange={onChange} />
        )}
      </div>
      {!pending && hasHits && <SummaryStrip response={response} params={params} />}

      {pending ? (
        <Loading />
      ) : (
        <>
          {hasHits && <ReadingNotes response={response} typed={params.query.trim()} />}
          {unreadableRows > 0 && (
            <p className="note note--warn">
              {formatCount(unreadableRows)} of the rows in the company list could not be read and are not shown.
            </p>
          )}

          {hasHits ? (
            <CompanyList
              // A new search starts from the top with everything closed.
              key={JSON.stringify(params)}
              hits={response.hits}
              total={response.total ?? response.hits.length}
              onMore={props.onMore}
              moreFailed={props.moreFailed}
              grouped={params.sort === 'relevance'}
              filtered={!!params.state || !!params.status || hasBounds(params)}
              findRelated={findRelated}
              onGoTo={onGoTo}
            />
          ) : (
            <NoResults params={params} response={response} onChange={onChange} onGoTo={onGoTo} />
          )}
          {hasHits && browsing && <Discover facets={response.facets} onGoTo={onGoTo} />}
        </>
      )}
    </>
  )
}
