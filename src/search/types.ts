import type { Bounds } from './ranges.js'
export const STATUSES = ['Active', 'Under Liquidation', 'Strike Off', 'Amalgamated'] as const
export type Status = (typeof STATUSES)[number]

export interface Company {
  companyNumber: string
  name: string
  formerName: string | null
  state: string
  /** ISO date, e.g. 1997-10-23 */
  incorporated: string
  status: Status
  /** Whole rupees */
  paidUpCapital: number
}

export type SortOrder = 'relevance' | 'name' | 'newest' | 'oldest'

export interface SearchRequest extends Bounds {
  query: string
  state?: string | undefined
  status?: string | undefined
  sort?: SortOrder | undefined
}

/**
 * Why a company is in the list, strongest first. The page turns these into
 * headings, so an approximate match can never look like an exact one.
 */
export type HitGroup =
  | 'number' // the exact company number
  | 'near_number' // a number one or two characters away
  | 'part_number' // contains the digits typed
  | 'name' // carries this name today
  | 'former_name' // used to carry this name
  | 'similar' // shares the words, but is a different name
  | 'listed' // no search text: the company is simply in the list

/** How a company name ends. The two are different kinds of company. */
export type LegalForm = 'Private Limited' | 'Limited'

export interface SearchHit {
  company: Company
  group: HitGroup
  matchedOn: 'company_number' | 'name' | 'former_name' | null
  /** Ending of the matched name, when the match is on a name */
  legalForm: LegalForm | null
  /** Words of the matched name that the search accounts for, in normalised form */
  namesakes?: number
  matchedWords: ReadonlySet<string>
  /** Positions in the company number that differ from what was typed */
  numberDifferences: readonly number[]
}

export type Outcome =
  | 'browse' // nothing typed
  | 'results'
  | 'hidden_by_filters' // the search matched, the filters removed everything
  | 'no_match'
  | 'too_long'
  | 'too_generic' // only "Private Limited" and the like
  | 'unsearchable' // no letters or digits we can compare

export interface Facets {
  states: ReadonlyMap<string, number>
  statuses: ReadonlyMap<string, number>
}

export interface SearchResponse {
  /** Full count when the service returns a page. */
  total?: number
  outcome: Outcome
  hits: SearchHit[]
  /** Matches before the state and status filters */
  unfilteredTotal: number
  facets: Facets
  /** Set when the text was treated as a company number, or part of one */
  readAsNumber: string | null
  /** The spelling actually searched for, when it differs from what was typed */
  correctedQuery: string | null
  /** Words left out because no company name contains anything like them */
  ignoredWords: string[]
  /** True when no company has every word, so these are only the closest */
  partial: boolean
  /** Shorter searches that do return something */
  suggestions: { query: string; count: number }[]
}
