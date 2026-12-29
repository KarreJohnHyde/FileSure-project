import { findByNumber, stateCode } from './companyNumber.js'
import { countFacets, passes } from './filters.js'
import { toWords } from './normalize.js'
import { parseQuery, type NameQuery } from './parseQuery.js'
import { compareNeutrally, rankNames, type IndexedCompany, type RankedNames } from './rankNames.js'
import type { Company, SearchHit, SearchRequest, SearchResponse, SortOrder } from './types.js'
import { createVocabulary, WEIGHT, type Vocabulary } from './vocabulary.js'

export interface SearchEngine {
  search(request: SearchRequest): SearchResponse
}

type Found = Omit<SearchResponse, 'unfilteredTotal' | 'facets'>

const NOTHING: Omit<Found, 'outcome'> = {
  hits: [],
  readAsNumber: null,
  correctedQuery: null,
  ignoredWords: [],
  partial: false,
  suggestions: [],
}

const NO_WORDS: ReadonlySet<string> = new Set()
const titleCase = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

const SORTS: Record<Exclude<SortOrder, 'relevance'>, (a: Company, b: Company) => number> = {
  name: compareNeutrally,
  newest: (a, b) => b.incorporated.localeCompare(a.incorporated) || compareNeutrally(a, b),
  oldest: (a, b) => a.incorporated.localeCompare(b.incorporated) || compareNeutrally(a, b),
}

/** The search as it was understood, if any word had to be corrected. */
function describeCorrection(query: NameQuery, { matches }: RankedNames): string | null {
  const readAs = matches[0]?.readAs
  if (!readAs || ![...readAs.values()].some((m) => m.kind === 'spelling')) return null
  return query.words
    .filter((word) => readAs.has(word))
    .map((word) => {
      const match = readAs.get(word)!
      return titleCase(match.kind === 'prefix' ? word.text : match.term)
    })
    .join(' ')
}

/** Single words from a failed search that would each find something on their own. */
function suggestWords(query: NameQuery, index: readonly IndexedCompany[], vocabulary: Vocabulary) {
  const terms = new Set(
    query.words.flatMap((w) => (w.matches.length === 1 ? [w.matches[0]!.term] : [])),
  )
  return [...terms]
    .filter((term) => vocabulary.weightOf(term) >= WEIGHT.descriptive)
    .map((term) => ({
      query: titleCase(term),
      count: index.filter((e) => e.name.includes(term) || e.formerName?.includes(term)).length,
    }))
}

export function createSearchEngine(companies: readonly Company[]): SearchEngine {
  const index: IndexedCompany[] = companies.map((company) => ({
    company,
    name: toWords(company.name),
    formerName: company.formerName ? toWords(company.formerName) : null,
  }))
  const vocabulary = createVocabulary(index.flatMap((e) => (e.formerName ? [e.name, e.formerName] : [e.name])))
  const states = new Map(companies.map((c) => [stateCode(c.companyNumber).toLowerCase(), c.state]))
  const alphabetical = [...companies].sort(compareNeutrally)

  function listAll(): Found {
    const hits = alphabetical.map((company): SearchHit => ({
      company,
      group: 'listed',
      matchedOn: null,
      legalForm: null,
      matchedWords: NO_WORDS,
      numberDifferences: [],
    }))
    return { ...NOTHING, outcome: 'browse', hits }
  }

  function findNumber(value: string): Found {
    const hits = findByNumber(companies, value).map(({ company, group, differences }): SearchHit => ({
      company,
      group,
      matchedOn: 'company_number',
      legalForm: null,
      matchedWords: NO_WORDS,
      numberDifferences: differences,
    }))
    return { ...NOTHING, outcome: hits.length > 0 ? 'results' : 'no_match', hits, readAsNumber: value }
  }

  function findName(query: NameQuery): Found {
    const ranked = rankNames(query, index, vocabulary)
    if (ranked.matches.length === 0) {
      return { ...NOTHING, outcome: 'no_match', suggestions: suggestWords(query, index, vocabulary) }
    }
    const hits = ranked.matches.map((match): SearchHit => ({
      company: match.company,
      group: match.sameName ? (match.matchedOn === 'former_name' ? 'former_name' : 'name') : 'similar',
      matchedOn: match.matchedOn,
      legalForm: match.matchedOn ? match.legalForm : null,
      matchedWords: new Set([...match.readAs.values()].map((m) => m.term)),
      numberDifferences: [],
    }))
    return {
      ...NOTHING,
      outcome: 'results',
      hits,
      correctedQuery: describeCorrection(query, ranked),
      ignoredWords: ranked.ignoredWords,
      partial: ranked.partial,
    }
  }

  function find(text: string): Found {
    const query = parseQuery(text, vocabulary, states)
    switch (query.kind) {
      case 'empty':
        return listAll()
      case 'number':
        return findNumber(query.value)
      case 'name':
        return findName(query)
      default:
        return { ...NOTHING, outcome: query.kind }
    }
  }

  return {
    search({ query, state, status, sort = 'relevance', ...ranges }) {
      const found = find(query)
      const filters = { state, status, ...ranges }
      const hits = found.hits.filter((h) => passes(h.company, filters))
      if (sort !== 'relevance') hits.sort((a, b) => SORTS[sort](a.company, b.company))
      const hidden = hits.length === 0 && found.hits.length > 0
      return {
        ...found,
        outcome: hidden ? 'hidden_by_filters' : found.outcome,
        hits,
        unfilteredTotal: found.hits.length,
        facets: countFacets(found.hits.map((h) => h.company), filters),
      }
    },
  }
}
