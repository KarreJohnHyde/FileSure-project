import { editDistance, prefixDistance } from './editDistance.js'

/**
 * How much a word tells you about which company is meant.
 * - distinctive: opens a company name ("Manthan"), or is unknown to the register
 * - descriptive: the line of business ("Logistics")
 * - india, legal: near-identical companies differ by these, so they affect the
 *   order of results but never exclude a company
 */
export const WEIGHT = { distinctive: 2, descriptive: 1, india: 0.3, legal: 0.1 } as const
export const LEGAL_WORDS: ReadonlySet<string> = new Set(['private', 'limited'])

export type MatchKind = 'exact' | 'prefix' | 'spelling'
export interface WordMatch {
  term: string
  kind: MatchKind
  /** 1 for the same word, falling as the two drift apart */
  similarity: number
}

export interface Vocabulary {
  has(word: string): boolean
  weightOf(term: string): number
  /** Every register word that `typed` could stand for; empty when nothing is close. */
  lookup(typed: string): WordMatch[]
}

/** Edits we forgive: none for tiny words, more as words get longer. */
const editsAllowed = (length: number) => (length < 4 ? 0 : length < 6 ? 1 : length < 9 ? 2 : 3)
const editsAllowedWhileTyping = (length: number) => (length < 5 ? 0 : length < 8 ? 1 : 2)

/**
 * The register's 600 names are built from about 40 words. Correcting a typed
 * word against those, instead of comparing whole names, means "Logstics" is
 * fixed once and a correctly spelt word is never confused with another.
 */
export function createVocabulary(names: readonly (readonly string[])[]): Vocabulary {
  const weights = new Map<string, number>()
  for (const words of names) {
    words.forEach((word, position) => {
      const weight = LEGAL_WORDS.has(word)
        ? WEIGHT.legal
        : word === 'india'
          ? WEIGHT.india
          : position === 0
            ? WEIGHT.distinctive
            : WEIGHT.descriptive
      weights.set(word, Math.max(weight, weights.get(word) ?? 0))
    })
  }
  const terms = [...weights.keys()].sort()

  function closestSpellings(typed: string): WordMatch[] {
    const candidates = terms.flatMap((term) => {
      const whole = editDistance(typed, term)
      if (whole <= editsAllowed(typed.length)) return [{ term, cost: whole }]
      const partial = prefixDistance(typed, term)
      // Half an edit dearer, so a finished word wins over an unfinished one.
      if (partial <= editsAllowedWhileTyping(typed.length)) return [{ term, cost: partial + 0.5 }]
      return []
    })
    const cheapest = Math.min(...candidates.map((c) => c.cost))
    return candidates
      .filter((c) => c.cost === cheapest)
      .map(({ term, cost }) => ({ term, kind: 'spelling', similarity: 0.92 - 0.07 * cost }))
  }

  function lookup(typed: string): WordMatch[] {
    if (weights.has(typed)) return [{ term: typed, kind: 'exact', similarity: 1 }]

    const completions = terms.filter((term) => term.startsWith(typed))
    if (completions.length > 0) {
      return completions.map((term) => ({
        term,
        kind: 'prefix',
        similarity: 0.93 + 0.05 * (typed.length / term.length),
      }))
    }

    const spellings = closestSpellings(typed)
    if (spellings.length > 0) return spellings

    // "infrastructure" for Infra, "agrotech" for Agro
    return terms
      .filter((term) => term.length >= 4 && typed.startsWith(term))
      .map((term) => ({ term, kind: 'spelling', similarity: 0.7 }))
  }

  return {
    has: (word) => weights.has(word),
    weightOf: (term) => weights.get(term) ?? WEIGHT.distinctive,
    lookup,
  }
}
