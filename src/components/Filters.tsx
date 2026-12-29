import { clearBounds, hasBounds } from '../search/ranges'
import { FilterControls } from './FilterControls'
import type { SearchParams } from '../hooks/useSearchParams'
import { STATUSES, type Facets } from '../search/types'
import { formatCount } from '../utils/format'

interface FiltersProps {
  params: SearchParams
  facets: Facets
  /** Off when the page below already offers it */
  showClear: boolean
  onChange: (change: Partial<SearchParams>) => void
}

interface FilterProps {
  id: string
  label: string
  anyLabel: string
  value: string
  options: string[]
  counts: ReadonlyMap<string, number>
  onChange: (value: string) => void
}

function Filter({ id, label, anyLabel, value, options, counts, onChange }: FilterProps) {
  // Keep the current choice in the list even when the search leaves it with nothing.
  const shown = value && !options.includes(value) ? [value, ...options] : options
  return (
    <div className="filter">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        title={value || anyLabel}
        value={value}
        data-active={value !== ''}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{anyLabel}</option>
        {shown.map((option) => (
          <option key={option} value={option}>
            {option} ({formatCount(counts.get(option) ?? 0)})
          </option>
        ))}
      </select>
    </div>
  )
}

export function Filters({ params, facets, showClear, onChange }: FiltersProps) {
  const hasFilter = hasBounds(params) || params.state !== '' || params.status !== ''
  return (
    <FilterControls params={params} apply={onChange} canClear={showClear}>
      {(params, onChange, mobile) => (
        <>
          <Filter
            id="state"
            label="State"
            anyLabel="All states"
            value={params.state}
            options={[...facets.states.keys()].sort()}
            counts={facets.states}
            onChange={(state) => onChange({ state })}
          />
          <Filter
            id="status"
            label="Status"
            anyLabel="All statuses"
            value={params.status}
            options={STATUSES.filter((s) => facets.statuses.has(s))}
            counts={facets.statuses}
            onChange={(status) => onChange({ status })}
          />
          <div className="filter filter--sort">
            <label htmlFor="sort">Sort by</label>
            <select
              id="sort"
              value={params.sort}
              onChange={(e) => onChange({ sort: e.target.value as SearchParams['sort'] })}
            >
              <option value="relevance">{params.query.trim() ? 'Best match' : 'Name A–Z'}</option>
              {params.query.trim() !== '' && <option value="name">Name A–Z</option>}
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>
          {hasFilter && !mobile && showClear && (
            <button
              type="button"
              className="link-button"
              onClick={() => onChange({ state: '', status: '', ...clearBounds })}
            >
              Clear filters
            </button>
          )}
        </>
      )}
    </FilterControls>
  )
}
