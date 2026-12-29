import type { Analysis } from './explore'
import { addBounds, rangeError } from '../search/ranges'
import type { SearchParams } from '../hooks/useSearchParams'
import type { SearchResponse } from '../search/types'
import type { Detail, SearchPage } from './contracts'

export const apiEnabled = import.meta.env.MODE === 'api' || import.meta.env.VITE_DIRECTORY === 'api'

/** The service understood the request and refused it, so trying again cannot help. */
export class RejectedRequest extends Error {}

async function get<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]) })
  if (response.status === 400) throw new RejectedRequest()
  if (!response.ok) throw new Error('Request failed')
  const body: unknown = await response.json()
  if (!body || typeof body !== 'object') throw new Error('Invalid response')
  return body as T
}

export async function getCompany(cin: string, signal: AbortSignal) {
  const detail = await get<Detail>('/api/companies/' + encodeURIComponent(cin), signal)
  if (
    detail?.company?.companyNumber !== cin ||
    !detail.related ||
    Object.keys(detail.related).length !== 3 ||
    !Object.values(detail.related).every((group) => Array.isArray(group) && group.every(validCompany))
  )
    throw new Error('Invalid company details')
  return detail
}

export async function searchPage(
  params: SearchParams,
  page: number,
  signal: AbortSignal,
): Promise<SearchResponse> {
  const { query, state, status, sort } = params
  const input = new URLSearchParams({ q: query.trim(), state, status, sort, page: String(page) })
  addBounds(input, params)
  const result = await get<SearchPage>('/api/companies/search?' + input, signal)
  verifyPage(result, page)
  return {
    ...result,
    facets: { states: new Map(result.facets.states), statuses: new Map(result.facets.statuses) },
    hits: result.hits.map((hit) => ({ ...hit, matchedWords: new Set(hit.matchedWords) })),
  }
}

import type { Company } from '../search/types'
import { STATUSES } from '../search/types'
import { PAGE_SIZE } from './contracts'

function validCompany(c: Company) {
  return (
    !!c &&
    typeof c.name === 'string' &&
    !!c.name &&
    /^[A-Z0-9]{21}$/.test(c.companyNumber) &&
    typeof c.state === 'string' &&
    STATUSES.includes(c.status) &&
    typeof c.incorporated === 'string' &&
    (c.formerName === null || typeof c.formerName === 'string') &&
    Number.isSafeInteger(c.paidUpCapital)
  )
}

function counts(value: unknown) {
  return (
    Array.isArray(value) &&
    value.every(
      (pair) =>
        Array.isArray(pair) &&
        pair.length === 2 &&
        typeof pair[0] === 'string' &&
        Number.isSafeInteger(pair[1]) &&
        pair[1] >= 0,
    )
  )
}

function verifyPage(data: SearchPage, page: number) {
  if (
    !Array.isArray(data.hits) ||
    data.page !== page ||
    data.pageSize !== PAGE_SIZE ||
    !Number.isInteger(data.total) ||
    data.total < 0 ||
    data.total > 600 ||
    typeof data.outcome !== 'string' ||
    !counts(data.facets?.states) ||
    !counts(data.facets?.statuses) ||
    data.hits.length !== Math.min(PAGE_SIZE, Math.max(0, data.total - (page - 1) * PAGE_SIZE)) ||
    !Array.isArray(data.suggestions) ||
    !data.hits.every((h) => validCompany(h?.company) && Array.isArray(h.matchedWords))
  )
    throw new Error('Invalid directory response')
}

export async function loadInsights(signal: AbortSignal, params: Partial<SearchParams> = {}): Promise<Analysis> {
  const { query = '', state = '', status = '' } = params
  if (rangeError(params)) throw new RejectedRequest()
  if (!apiEnabled) {
    const [{ loadCompanies }, { explore }, { createSearchEngine }] = await Promise.all([
      import('./loadCompanies'),
      import('./explore'),
      import('../search/searchEngine'),
    ])
    const { companies, issues } = await loadCompanies(signal)
    if (issues.length || !companies.length) throw new Error('Incomplete register')
    return explore(companies, createSearchEngine(companies), { ...params, query })
  }
  const input = new URLSearchParams()
  if (query.trim()) input.set('q', query.trim())
  if (state) input.set('state', state)
  if (status) input.set('status', status)
  addBounds(input, params)
  const result = await get<Analysis>('/api/insights' + (input.size ? '?' + input : ''), signal)
  assertInsights(result)
  return result
}

function assertInsights(data: Analysis) {
  const invalid = () => new Error('Invalid insights')
  if (
    !Number.isInteger(data.total) ||
    data.total < 0 ||
    !Array.isArray(data.records) ||
    data.records.length !== data.total ||
    !data.records.every(validCompany) ||
    new Set(data.records.map((c) => c.companyNumber)).size !== data.total
  )
    throw invalid()
  const entries = [data.states, data.statuses, data.years, data.capital]
  const sum = (items: readonly (readonly unknown[])[]) => items.reduce((n, row) => n + Number(row.at(-1)), 0)
  if (
    !entries.every((items) => counts(items) && sum(items) === data.total) ||
    !counts(data.sharing) ||
    sum(data.sharing) !== data.distinct ||
    !Array.isArray(data.cross) ||
    sum(data.cross) !== data.total ||
    !Array.isArray(data.medians) ||
    ![data.shared, data.distinct, data.groups, data.former].every(Number.isSafeInteger) ||
    !Number.isFinite(data.median) ||
    !Array.isArray(data.annual) ||
    !Array.isArray(data.bands) ||
    !Array.isArray(data.scope?.counts) ||
    !Array.isArray(data.scope?.totals) ||
    data.scope.counts.some(
      (row) =>
        typeof row?.name !== 'string' ||
        !Array.isArray(row.values) ||
        row.values.length !== STATUSES.length ||
        !row.values.every(Number.isSafeInteger),
    ) ||
    data.scope.totals.some((row) => typeof row?.label !== 'string' || !Number.isSafeInteger(row.count)) ||
    data.annual.some((row) => !Array.isArray(row) || row.length !== 2 || !row.every(Number.isSafeInteger)) ||
    data.bands.some((b) => typeof b?.label !== 'string' || !Number.isSafeInteger(b.count) || !b.filter) ||
    !data.medians.every(([label, value]) => typeof label === 'string' && Number.isFinite(value)) ||
    data.bands.reduce((sum, b) => sum + b.count, 0) !== data.total ||
    sum(data.annual) !== data.total ||
    (data.total > 0 &&
      ![data.min, data.max, data.mean, data.q1, data.q3, data.firstYear, data.lastYear].every(Number.isFinite))
  )
    throw invalid()
}
