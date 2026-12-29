import { editDistance } from './editDistance.js'
import type { Company, HitGroup } from './types.js'

/**
 * A company number (CIN) reads: listing status, 5-digit industry code, state,
 * year, type of company, 6-digit registration number.
 */
const FULL_NUMBER = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/
const FULL_NUMBER_IN_TEXT =
  /\b[LU][\s.-]?\d{5}[\s.-]?[A-Z]{2}[\s.-]?\d{4}[\s.-]?[A-Z]{3}[\s.-]?\d{6}\b/i
const NUMBER_LENGTH = 21
/** Two numbers in this register are never fewer than 5 edits apart, so 2 is unambiguous. */
const MAX_TYPOS = 2

export const isCompanyNumber = (text: string) => FULL_NUMBER.test(text)

export interface NumberPart {
  text: string
  /** Position of the first character in the whole number */
  start: number
  label: string
  meaning: string
}

const OWNERSHIP: Record<string, string> = { PTC: 'Private limited company', PLC: 'Public limited company' }

export const stateCode = (companyNumber: string): string => companyNumber.slice(6, 8)

/** Splits a company number into its six parts, in order. */
export function readCompanyNumber(company: Pick<Company, 'companyNumber' | 'state'>): NumberPart[] {
  const part = (start: number, end: number, label: string, meaning?: string): NumberPart => {
    const text = company.companyNumber.slice(start, end)
    return { text, start, label, meaning: meaning ?? text }
  }
  const listed = company.companyNumber.startsWith('L')
  return [
    part(0, 1, 'Stock exchange', listed ? 'Listed' : 'Not listed'),
    part(1, 6, 'Industry code'),
    part(6, 8, 'State', company.state),
    part(8, 12, 'Year'),
    part(12, 15, 'Type', OWNERSHIP[company.companyNumber.slice(12, 15)]),
    part(15, 21, 'Registration number'),
  ]
}

const compact = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, '')

/** Finds a complete number anywhere in the text, such as a pasted invoice line. */
export function extractCompanyNumber(text: string): string | null {
  const found = FULL_NUMBER_IN_TEXT.exec(text)
  return found ? compact(found[0]) : null
}

/** Recognises text that is, or is part of, a company number rather than a name. */
export function asNumberFragment(text: string): string | null {
  const value = compact(text.replace(/^\s*cin\b(\s*(no|number)\b)?/i, ''))
  const digits = value.replace(/\D/g, '').length
  const mostlyDigits = digits >= 4 && digits / value.length >= 0.4
  // Letter O typed for zero is common, so runs of O do not count as a word.
  const containsWord = /[A-Z]{4,}/.test(value.replace(/O/g, '0'))
  return mostlyDigits && !containsWord && value.length <= NUMBER_LENGTH + MAX_TYPOS ? value : null
}

/** Undo letters typed for digits, only in the positions that must be digits. */
function fixLookalikes(value: string): string {
  if (value.length !== NUMBER_LENGTH) return value
  const digitFor: Record<string, string> = { O: '0', Q: '0', D: '0', I: '1', L: '1', Z: '2', S: '5', B: '8' }
  return [...value]
    .map((char, i) => {
      const mustBeDigit = (i >= 1 && i <= 5) || (i >= 8 && i <= 11) || i >= 15
      return mustBeDigit ? (digitFor[char] ?? char) : char
    })
    .join('')
}

function differences(typed: string, actual: string): number[] {
  if (typed.length === actual.length) {
    return [...actual].flatMap((char, i) => (char === typed[i] ? [] : [i]))
  }
  let i = 0
  while (i < typed.length && typed[i] === actual[i]) i++
  return [Math.min(i, actual.length - 1)]
}

export interface NumberMatch {
  company: Company
  group: Extract<HitGroup, 'number' | 'near_number' | 'part_number'>
  differences: number[]
}

export function findByNumber(companies: readonly Company[], typed: string): NumberMatch[] {
  const exact = companies.filter((c) => c.companyNumber === typed)
  if (exact.length > 0) return exact.map((company) => ({ company, group: 'number', differences: [] }))

  const partial = companies.filter((c) => c.companyNumber.includes(typed))
  if (partial.length > 0) {
    // A match at either end is what people read out; one in the middle is chance.
    const rank = (c: Company) =>
      c.companyNumber.startsWith(typed) ? 0 : c.companyNumber.endsWith(typed) ? 1 : 2
    return partial
      .sort((a, b) => rank(a) - rank(b))
      .map((company) => ({ company, group: 'part_number', differences: [] }))
  }

  if (typed.length < NUMBER_LENGTH - MAX_TYPOS) return []
  const readable = fixLookalikes(typed)
  return companies
    .map((company) => ({ company, distance: editDistance(readable, company.companyNumber) }))
    .filter(({ distance }) => distance <= MAX_TYPOS)
    .sort((a, b) => a.distance - b.distance)
    .map(({ company }) => ({
      company,
      group: 'near_number',
      differences: differences(typed, company.companyNumber),
    }))
}
