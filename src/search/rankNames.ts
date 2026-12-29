import type { NameQuery, QueryWord } from './parseQuery.js'
import type { Company, LegalForm } from './types.js'
import { LEGAL_WORDS, type MatchKind, type Vocabulary, type WordMatch } from './vocabulary.js'

export interface IndexedCompany {
  company: Company
  name: string[]
  formerName: string[] | null
}

export interface NameMatch {
  company: Company
  matchedOn: 'name' | 'former_name' | null
  score: number
  /** Share of the required words found, by weight. 1 means all of them. */
  coverage: number
  /** The whole name matches, allowing for spelling: a namesake, not a near twin. */
  sameName: boolean
  legalForm: LegalForm | null
  /** Identical to what was typed, punctuation included */
  literal: boolean
  /** Register words that each typed word was read as */
  readAs: Map<QueryWord, WordMatch>
}

/** Below half, what is left of the search is too generic to be worth showing. */
const MIN_COVERAGE = 0.5
/** Just enough to put today's holder of a name above a company that gave it up. */
const FORMER_NAME_FACTOR = 0.995
const WRONG_ORDER_PENALTY = 0.005
const CONTEXT_WEIGHT = 1

const legalFormOf = (nameWords: readonly string[]): LegalForm | null =>
  nameWords.includes('private') ? 'Private Limited' : nameWords.includes('limited') ? 'Limited' : null

/** Keeps namesakes of one legal form together, the far more common Private Limited first. */
const formOrder = ({ sameName, legalForm }: NameMatch) => (sameName && legalForm !== 'Private Limited' ? 1 : 0)

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

function pairWords(query: NameQuery, nameWords: readonly string[]) {
  const free = new Set(nameWords.keys())
  const pairs: { word: QueryWord; match: WordMatch; position: number }[] = []
  for (const word of query.words) {
    let best: { match: WordMatch; position: number } | null = null
    for (const position of free) {
      const match = word.matches.find((m) => m.term === nameWords[position])
      if (match && (!best || match.similarity > best.match.similarity)) best = { match, position }
    }
    if (!best) continue
    free.delete(best.position)
    pairs.push({ word, ...best })
  }
  return { pairs, unmatchedNameWords: [...free].map((i) => nameWords[i]!) }
}

const isWholeWord = (kind: MatchKind, typed: string, term: string) =>
  kind !== 'prefix' || term.length - typed.length <= 1

function scoreName(query: NameQuery, company: Company, nameWords: readonly string[], vocabulary: Vocabulary) {
  const { pairs, unmatchedNameWords } = pairWords(query, nameWords)

  const required = sum(query.words.filter((w) => w.required).map((w) => w.weight))
  const requiredFound = sum(pairs.filter((p) => p.word.required).map((p) => p.word.weight))

  const context = [
    query.state === null ? null : company.state === query.state,
    query.year === null ? null : company.incorporated.startsWith(query.year),
  ].filter((v) => v !== null)
  const contextWeight = context.length * CONTEXT_WEIGHT
  const contextFound = context.filter(Boolean).length * CONTEXT_WEIGHT

  // How well the typed words were matched...
  const quality =
    (sum(pairs.map((p) => p.word.weight * p.match.similarity)) + contextFound) /
    (sum(query.words.map((w) => w.weight)) + contextWeight)

  // ...and how much of the name they account for. The legal ending only counts
  // against a name if the search mentioned one.
  const mentionsLegal = pairs.some((p) => LEGAL_WORDS.has(p.match.term))
  const leftOver = unmatchedNameWords.filter((w) => mentionsLegal || !LEGAL_WORDS.has(w))
  const found = sum(pairs.map((p) => vocabulary.weightOf(p.match.term)))
  const completeness = found / (found + sum(leftOver.map((w) => vocabulary.weightOf(w))) || 1)

  const inOrder = pairs.every((p, i) => i === 0 || p.position > pairs[i - 1]!.position)

  const typedLimitedNotPrivate =
    pairs.some((p) => p.match.term === 'limited' && p.match.kind !== 'prefix') && leftOver.includes('private')
  const sameName =
    pairs.length > 0 &&
    pairs.length === query.words.length &&
    leftOver.every((w) => LEGAL_WORDS.has(w)) &&
    !typedLimitedNotPrivate &&
    pairs.every((p) => LEGAL_WORDS.has(p.match.term) || isWholeWord(p.match.kind, p.word.text, p.match.term))

  return {
    score: quality * (0.8 + 0.2 * completeness) - (inOrder ? 0 : WRONG_ORDER_PENALTY),
    coverage: required === 0 ? 1 : requiredFound / required,
    sameName,
    legalForm: legalFormOf(nameWords),
    readAs: new Map(pairs.map((p) => [p.word, p.match])),
  }
}

function matchCompany(query: NameQuery, entry: IndexedCompany, vocabulary: Vocabulary): NameMatch {
  const { company } = entry
  const current: NameMatch = {
    company,
    matchedOn: query.words.length > 0 ? 'name' : null,
    literal: company.name.toLowerCase() === query.literal,
    ...scoreName(query, company, entry.name, vocabulary),
  }
  if (!company.formerName || !entry.formerName || query.words.length === 0) return current
  const former: NameMatch = {
    company,
    matchedOn: 'former_name',
    literal: company.formerName.toLowerCase() === query.literal,
    ...scoreName(query, company, entry.formerName, vocabulary),
  }
  former.score *= FORMER_NAME_FACTOR
  return former.coverage > current.coverage ||
    (former.coverage === current.coverage && former.score > current.score)
    ? former
    : current
}

/**
 * Same score: alphabetical, then oldest first. The number settles the rest.
 * Status plays no part, so nobody is steered to an active company without being told.
 */
export function compareNeutrally(a: Company, b: Company): number {
  return (
    a.name.localeCompare(b.name, 'en') ||
    a.incorporated.localeCompare(b.incorporated) ||
    a.companyNumber.localeCompare(b.companyNumber)
  )
}

export interface RankedNames {
  matches: NameMatch[]
  ignoredWords: string[]
  partial: boolean
}

export function rankNames(
  query: NameQuery,
  index: readonly IndexedCompany[],
  vocabulary: Vocabulary,
): RankedNames {
  const unknown = query.words.filter((w) => w.matches.length === 0).map((w) => w.text)
  let all = index.map((entry) => matchCompany(query, entry, vocabulary))
  if (query.words.length === 0) {
    // Only a state or year was typed, so it has to match.
    all = all.filter((m) => m.score > 0.99 * Math.max(...all.map((x) => x.score)) && m.score > 0)
  }

  // Keep the companies that have the most of what was asked for, and only those:
  // one that has every word makes one that is missing a word irrelevant.
  const best = Math.max(...all.map((m) => m.coverage))
  if (best < MIN_COVERAGE) return { matches: [], ignoredWords: [], partial: false }

  const matches = all
    .filter((m) => m.coverage === best)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.sameName) - Number(a.sameName) ||
        Number(b.literal) - Number(a.literal) ||
        formOrder(a) - formOrder(b) ||
        compareNeutrally(a.company, b.company),
    )
  const everyKnownWordFound = query.words.every(
    (w) => !w.required || w.matches.length === 0 || matches[0]!.readAs.has(w),
  )
  return { matches, ignoredWords: everyKnownWordFound ? unknown : [], partial: !everyKnownWordFound }
}
