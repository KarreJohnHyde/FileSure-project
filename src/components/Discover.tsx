import type { SearchParams } from '../hooks/useSearchParams'
import { STATUSES, type Facets } from '../search/types'
import { formatCount } from '../utils/format'
import { EXAMPLES } from './examplesList'

interface DiscoverProps {
  facets: Facets
  onGoTo: (target: Partial<SearchParams>) => void
}

/** For a visitor who has nothing to type yet. It leaves as soon as there is a search. */
export function Discover({ facets, onGoTo }: DiscoverProps) {
  const states = [...facets.states].sort(([a], [b]) => a.localeCompare(b))
  const statuses = STATUSES.filter((status) => facets.statuses.has(status))

  return (
    <section className="discover" id="browse" aria-labelledby="browse-title" tabIndex={-1}>
      <h2 id="browse-title">Other ways to find a company</h2>
      <div className="discover__part discover__part--wide">
        <h3>What you can type</h3>
        <ul className="ways">
          {EXAMPLES.map(({ title, query, why }) => (
            <li key={query}>
              <button type="button" className="way" onClick={() => onGoTo({ query })}>
                <strong>{title}</strong>
                <span className="way__query">{query}</span>
                <span>{why}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="discover__part">
        <h3>Browse by state</h3>
        <ul className="picks">
          {states.map(([state, count]) => (
            <li key={state}>
              <button type="button" className="example" onClick={() => onGoTo({ state })}>
                {state} <span className="example__label">{formatCount(count)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="discover__part">
        <h3>Browse by status</h3>
        <ul className="picks">
          {statuses.map((status) => (
            <li key={status}>
              <button type="button" className="example" onClick={() => onGoTo({ status })}>
                {status} <span className="example__label">{formatCount(facets.statuses.get(status) ?? 0)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
