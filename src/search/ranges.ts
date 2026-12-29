import type { Company } from './types.js'

export const rangeKeys = ['yearFrom', 'yearTo', 'capitalMin', 'capitalMax'] as const
export type Bounds = Partial<Record<(typeof rangeKeys)[number], string | undefined>>
export const clearBounds = { yearFrom: '', yearTo: '', capitalMin: '', capitalMax: '' }

export function hasBounds(p: Bounds) {
  return rangeKeys.some((key) => !!p[key])
}

export function rangeError(p: Bounds): string | null {
  for (const key of rangeKeys) {
    const raw = p[key]
    if (!raw) continue
    if (key.startsWith('year')) {
      if (!/^[1-9]\d{3}$/.test(raw)) return 'Enter a four-digit incorporation year between 1000 and 9999.'
    } else if (!/^\d{1,16}$/.test(raw) || !Number.isSafeInteger(Number(raw))) {
      return 'Enter a non-negative whole number of rupees up to 9,007,199,254,740,991.'
    }
  }
  if (p.yearFrom && p.yearTo && p.yearFrom > p.yearTo) return 'The first year cannot come after the last year.'
  if (p.capitalMin && p.capitalMax && Number(p.capitalMin) > Number(p.capitalMax))
    return 'The minimum capital cannot exceed the maximum.'
  return null
}

export function readBounds(url: URLSearchParams): Bounds {
  const result: Bounds = {}
  for (const key of rangeKeys) {
    if (url.has(key)) result[key] = url.get(key) || 'invalid'
  }
  return result
}

export function addBounds(url: URLSearchParams, params: Bounds) {
  for (const key of rangeKeys) {
    const value = params[key]
    if (value) url.set(key, value.slice(0, 18))
  }
}

export function inRange(c: Company, f: Bounds) {
  const y = c.incorporated.slice(0, 4)
  return (
    (!f.yearFrom || y >= f.yearFrom) &&
    (!f.yearTo || y <= f.yearTo) &&
    (!f.capitalMin || c.paidUpCapital >= Number(f.capitalMin)) &&
    (!f.capitalMax || c.paidUpCapital <= Number(f.capitalMax))
  )
}

export const rupees = (value: number) => '₹' + value.toLocaleString('en-IN', { maximumFractionDigits: 2 })
export function rangeLabels(params: Bounds) {
  const year =
    params.yearFrom || params.yearTo
      ? params.yearFrom === params.yearTo
        ? params.yearFrom
        : [params.yearFrom || 'Start', params.yearTo || 'present'].join('–')
      : ''
  const capital = [
    params.capitalMin ? '≥ ' + rupees(Number(params.capitalMin)) : '',
    params.capitalMax ? '≤ ' + rupees(Number(params.capitalMax)) : '',
  ]
    .filter(Boolean)
    .join(' · ')
  return { year, capital }
}
