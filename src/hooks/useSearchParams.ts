import { useCallback, useEffect, useState } from 'react'
import { MAX_QUERY_LENGTH } from '../search/parseQuery'
import type { SortOrder } from '../search/types'

export interface SearchParams {
  query: string
  state: string
  status: string
  sort: SortOrder
}

const EMPTY: SearchParams = { query: '', state: '', status: '', sort: 'relevance' }
const SORTS: readonly string[] = ['relevance', 'name', 'newest', 'oldest']

function read(): SearchParams {
  const url = new URLSearchParams(window.location.search)
  const sort = url.get('sort') ?? ''
  return {
    query: url.get('q') ?? '',
    state: url.get('state') ?? '',
    status: url.get('status') ?? '',
    sort: SORTS.includes(sort) ? (sort as SortOrder) : 'relevance',
  }
}

export function toUrl({ query, state, status, sort }: Partial<SearchParams>): string {
  const url = new URLSearchParams()
  // An oversized paste stays in the box but would make a broken link.
  if (query?.trim() && query.length <= MAX_QUERY_LENGTH) url.set('q', query.trim())
  if (state) url.set('state', state)
  if (status) url.set('status', status)
  if (sort && sort !== 'relevance') url.set('sort', sort)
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

  const update = useCallback((change: Partial<SearchParams>) => {
    setParams((current) => ({ ...current, ...change }))
  }, [])

  const goTo = useCallback((target: Partial<SearchParams>) => {
    window.history.pushState(null, '', toUrl(target))
    setParams({ ...EMPTY, ...target })
  }, [])

  useEffect(() => {
    window.history.replaceState(null, '', toUrl(params))
  }, [params])

  return { params, update, goTo }
}
