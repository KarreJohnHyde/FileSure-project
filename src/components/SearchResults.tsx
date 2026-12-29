import { Loading } from './LoadStates'
import type { RelatedCompanies } from '../search/related'
import type { Company, SearchResponse } from '../search/types'
import type { SearchParams } from '../hooks/useSearchParams'
import { formatCount } from '../utils/format'
import { CompanyList } from './CompanyList'
import { Filters } from './Filters'
import { NoResults } from './NoResults'
import { ReadingNotes } from './ReadingNotes'
import { describeResults } from './describeResults'

export interface SearchResultsProps {
  params: SearchParams
  response: SearchResponse
  pending?: boolean
  onMore?: (() => void) | undefined
  fetching?: boolean | undefined
  findRelated?: ((company: Company) => RelatedCompanies) | undefined
  unreadableRows: number
  onChange: (change: Partial<SearchParams>) => void
  onGoTo: (target: Partial<SearchParams>) => void
}

export function SearchResults(props: SearchResultsProps) {
  const { params, response, findRelated, unreadableRows, onChange, onGoTo } = props
  const hasHits = response.hits.length > 0
  const filtersUseful = hasHits || response.outcome === 'hidden_by_filters'

  return (
    <>
      <div className="result-bar">
          <div role="status" className={hasHits ? undefined : 'visually-hidden'}>
            {hasHits ? (
              <h2 className="summary">{describeResults(response, params)}</h2>
            ) : (
              describeResults(response, params)
            )}
          </div>
      {filtersUseful && (
        <Filters params={params} facets={response.facets} showClear={hasHits} onChange={onChange} />
      )}

      </div>
      {props.pending ? (
        <Loading />
      ) : (
        <>

          {hasHits && <ReadingNotes response={response} typed={params.query.trim()} />}
          {unreadableRows > 0 && (
            <p className="note note--warn">
              {formatCount(unreadableRows)} of the rows in the company list could not be read and are not
              shown.
            </p>
          )}

          {hasHits ? (
            <CompanyList
              // A new search starts from the top with everything closed.
              key={JSON.stringify(params)}
              hits={response.hits}
              total={response.total ?? response.hits.length}
              onMore={props.onMore}
              fetching={props.fetching}
              grouped={params.sort === 'relevance'}
              filtered={params.state !== '' || params.status !== ''}
              findRelated={findRelated}
              onGoTo={onGoTo}
            />
          ) : (
            <NoResults params={params} response={response} onChange={onChange} onGoTo={onGoTo} />
          )}
        </>
      )}
    </>
  )
}
