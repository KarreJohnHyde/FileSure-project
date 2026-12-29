import type { SearchParams } from '../hooks/useSearchParams'
import type { SearchResponse } from '../search/types'
import type { Detail, SearchPage } from './contracts'

export const apiEnabled = import.meta.env.MODE === 'api' || import.meta.env.VITE_DIRECTORY === 'api'

async function get<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error('Request failed')
  return response.json()
}

export function getCompany(cin: string, signal: AbortSignal) {
  return get<Detail>('/api/companies/' + encodeURIComponent(cin), signal)
}

export async function searchPage(
  params: SearchParams,
  page: number,
  signal: AbortSignal,
): Promise<SearchResponse> {
  const { query, state, status, sort } = params
  const input = new URLSearchParams({ q: query, state, status, sort, page: String(page) })
  const result = await get<SearchPage>('/api/companies/search?' + input, signal)
  return {
    ...result,
    facets: { states: new Map(result.facets.states), statuses: new Map(result.facets.statuses) },
    hits: result.hits.map((hit) => ({ ...hit, matchedWords: new Set(hit.matchedWords) })),
  }
}
