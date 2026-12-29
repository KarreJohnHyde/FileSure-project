import { explore } from '../src/data/explore.js'
import { rangeKeys, rangeError, readBounds } from '../src/search/ranges.js'
import { createSearchEngine } from '../src/search/searchEngine.js'
import { createRelatedLookup } from '../src/search/related.js'
import { isCompanyNumber } from '../src/search/companyNumber.js'
import { MAX_QUERY_LENGTH } from '../src/search/parseQuery.js'
import type { Company, SortOrder } from '../src/search/types.js'
import { PAGE_SIZE, type SearchPage } from '../src/data/contracts.js'

export class InvalidInput extends Error {}

function positive(value: string, max: number) {
  if (!/^[1-9]\d*$/.test(value) || Number(value) > max) throw new InvalidInput()
  return Number(value)
}

export function directory(companies: Company[]) {
  const engine = createSearchEngine(companies)
  const related = createRelatedLookup(companies)
  const byNumber = new Map(companies.map((c) => [c.companyNumber, c]))
  const states = [...new Set(companies.map((c) => c.state))].sort()
  const statuses: string[] = [...new Set(companies.map((c) => c.status))].sort()
  const sorts = ['relevance', 'name', 'newest', 'oldest']
  function parse(input: URLSearchParams, paging: boolean) {
    const allowed = ['q', 'state', 'status', 'sort', ...rangeKeys, ...(paging ? ['page', 'pageSize'] : [])]
    for (const key of input.keys()) {
      if (!allowed.includes(key) || input.getAll(key).length !== 1) throw new InvalidInput()
    }
    const query = input.get('q') ?? ''
    const state = input.get('state') ?? ''
    const status = input.get('status') ?? ''
    const sort = input.get('sort') ?? 'relevance'

    const limits = readBounds(input)
    if (
      rangeError(limits) ||
      query.length > MAX_QUERY_LENGTH ||
      (state && !states.includes(state)) ||
      (status && !statuses.includes(status)) ||
      !sorts.includes(sort)
    )
      throw new InvalidInput()

    return { query, state, status, sort: sort as SortOrder, ...limits }
  }
  const overview = explore(companies, engine, { query: '' })
  return {
    insights: overview,
    analyze(input: URLSearchParams) {
      return input.size ? explore(companies, engine, parse(input, false)) : overview
    },
    states,
    statuses,
    detail(cin: string) {
      if (!isCompanyNumber(cin)) throw new InvalidInput()
      const company = byNumber.get(cin)
      return company && { company, related: related(company) }
    },
    search(input: URLSearchParams): SearchPage {
      const params = parse(input, true)
      const page = positive(input.get('page') ?? '1', companies.length)
      const pageSize = positive(input.get('pageSize') ?? String(PAGE_SIZE), 100)
      const result = engine.search(params)
      const total = result.hits.length
      const start = (page - 1) * pageSize
      return {
        ...result,
        total,
        page,
        pageSize,
        pages: Math.ceil(total / pageSize),
        facets: { states: [...result.facets.states], statuses: [...result.facets.statuses] },
        hits: result.hits.slice(start, start + pageSize).map((hit) => ({
          ...hit,
          matchedWords: [...hit.matchedWords],
          namesakes: related(hit.company).sameName.length,
        })),
      }
    },
  }
}
