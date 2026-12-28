import { asNumberFragment, extractCompanyNumber } from './companyNumber'
import { editDistance } from './editDistance'
import { normalizeText, toWords } from './normalize'
import { repairSpacing } from './spacing'
import { LEGAL_WORDS, WEIGHT, type Vocabulary, type WordMatch } from './vocabulary'

/** The longest name in the register is under 50 characters. */
export const MAX_QUERY_LENGTH = 200

export interface QueryWord {
  text: string
  matches: WordMatch[]
  weight: number
  /** False for "India", "Private" and "Limited", which only affect order. */
  required: boolean
}

export interface NameQuery {
  kind: 'name'
  /** As typed, for telling "Infra (India)" from "Infra India" when both are present */
  literal: string
  words: QueryWord[]
  state: string | null
  year: string | null
}

export type ParsedQuery =
  | { kind: 'empty' | 'too_long' | 'unsearchable' | 'too_generic' }
  | { kind: 'number'; value: string }
  | NameQuery

function takeState(words: string[], states: readonly string[]): string | null {
  for (const state of states) {
    const parts = normalizeText(state).split(' ')
    const start = words.findIndex((_, i) =>
      parts.every((part, j) => {
        const word = words[i + j]
        return word !== undefined && (word === part || (part.length >= 5 && editDistance(word, part) <= 1))
      }),
    )
    if (start >= 0) {
      words.splice(start, parts.length)
      return state
    }
  }
  return null
}

function takeYear(words: string[]): string | null {
  const at = words.findIndex((word) => /^(19|20)\d\d$/.test(word))
  return at >= 0 ? words.splice(at, 1)[0]! : null
}

export function parseQuery(raw: string, vocabulary: Vocabulary, states: readonly string[]): ParsedQuery {
  const text = raw.trim()
  if (text === '') return { kind: 'empty' }

  // A complete number is unambiguous, however much text surrounds it.
  const fullNumber = extractCompanyNumber(text)
  if (fullNumber) return { kind: 'number', value: fullNumber }

  if (text.length > MAX_QUERY_LENGTH) return { kind: 'too_long' }
  if (normalizeText(text) === '') return { kind: 'unsearchable' }

  const fragment = asNumberFragment(text)
  if (fragment) return { kind: 'number', value: fragment }

  const words = toWords(text)
  const state = takeState(words, states)
  const year = takeYear(words)

  const parsed = repairSpacing(words, vocabulary).map((word): QueryWord => {
    const matches = vocabulary.lookup(word)
    const weight = matches.length
      ? Math.max(...matches.map((m) => vocabulary.weightOf(m.term)))
      : WEIGHT.distinctive
    return { text: word, matches, weight, required: weight >= WEIGHT.descriptive }
  })

  const onlyLegalWords = parsed.every((w) => w.matches.length > 0 && w.matches.every((m) => LEGAL_WORDS.has(m.term)))
  if (onlyLegalWords && !state && !year) return { kind: 'too_generic' }

  // "India" on its own is a search for India, not a hint.
  if (!parsed.some((w) => w.required)) {
    for (const word of parsed) word.required = word.weight === WEIGHT.india
  }
  return { kind: 'name', literal: text.toLowerCase(), words: parsed, state, year }
}
