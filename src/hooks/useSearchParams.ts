import { addBounds, readBounds, type Bounds } from '../search/ranges'
import { useCallback, useEffect, useState } from 'react'
import { MAX_QUERY_LENGTH } from '../search/parseQuery'
import type { SortOrder } from '../search/types'

export interface SearchParams extends Bounds {
  query: string
  state: string
  status: string
  sort: SortOrder
}

const EMPTY: SearchParams = { query: '', state: '', status: '', sort: 'relevance' }
const SORTS: readonly string[] = ['relevance', 'name', 'newest', 'oldest']

// Browsing is already alphabetical. Keep the default so the next query ranks matches.
function normalizeSort(query: string, sort: string): SortOrder {
  if (!SORTS.includes(sort) || (sort === 'name' && !query.trim())) return 'relevance'
  return sort as SortOrder
}

function read(): SearchParams {
  const url = new URLSearchParams(window.location.search)
  const query = url.get('q') ?? ''
  const sort = url.get('sort') ?? ''
  return {
    ...readBounds(url),
    query,
    state: url.get('state') ?? '',
    status: url.get('status') ?? '',
    sort: normalizeSort(query, sort),
  }
}

export function toUrl({ query, state, status, sort, ...ranges }: Partial<SearchParams>): string {
  const url = new URLSearchParams()
  // An oversized paste stays in the box but would make a broken link.
  if (query?.trim() && query.trim().length <= MAX_QUERY_LENGTH) url.set('q', query.trim())
  if (state) url.set('state', state)
  if (status) url.set('status', status)
  if (sort && sort !== 'relevance') url.set('sort', sort)
  addBounds(url, ranges)
  const text = url.toString()
  return text ? `?${text}` : window.location.pathname
}

/**
 * Keeps the search in the address bar, so a result can be bookmarked or sent to
 * a colleague. Typing replaces the entry; following a link adds one, so Back works.
 */
export function useSearchParams() {
  const [params, setParams] = useState(read)

  useEffect(() => {
    const onBack = () => setParams(read())
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [])

  const select = useCallback((next: SearchParams) => {
    const path = toUrl(next) + '#insights'
    if (
      path !== location.search + location.hash &&
      path !== location.pathname + location.search + location.hash
    ) {
      window.history.pushState(null, '', path)
      setParams(next)
    }
  }, [])

  const update = useCallback((change: Partial<SearchParams>) => {
    setParams((current) => {
      if (Object.entries(change).every(([key, value]) => current[key as keyof SearchParams] === value))
        return current
      const next = { ...current, ...change }
      return { ...next, sort: normalizeSort(next.query, next.sort) }
    })
  }, [])

  const goTo = useCallback((target: Partial<SearchParams>) => {
    const path = toUrl(target)
    if (
      path !== location.search + location.hash &&
      !(path === location.pathname && !location.search && !location.hash)
    )
      window.history.pushState(null, '', path)
    setParams({ ...EMPTY, ...target })
  }, [])

  useEffect(() => {
    window.history.replaceState(null, '', toUrl(params) + window.location.hash)
  }, [params])

  return { params, update, goTo, select }
}
