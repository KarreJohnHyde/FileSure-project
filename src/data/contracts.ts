import type { SearchResponse, SearchHit, Company } from '../search/types.js'
import type { RelatedCompanies } from '../search/related.js'

export const PAGE_SIZE = 25

export interface SearchPage extends Omit<SearchResponse, 'hits' | 'facets'> {
  hits: (Omit<SearchHit, 'matchedWords'> & { matchedWords: string[]; namesakes: number })[]
  facets: { states: [string, number][]; statuses: [string, number][] }
  total: number
  page: number
  pageSize: number
  pages: number
}

export interface Detail {
  company: Company
  related: RelatedCompanies
}
