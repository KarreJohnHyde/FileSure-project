import { inRange, type Bounds } from './ranges.js'
import type { Company, Facets } from './types.js'

export interface Filters extends Bounds {
  state?: string | undefined
  status?: string | undefined
}

const inState = (c: Company, { state }: Filters) => !state || c.state === state
const hasStatus = (c: Company, { status }: Filters) => !status || c.status === status

export const passes = (company: Company, filters: Filters) =>
  inRange(company, filters) && inState(company, filters) && hasStatus(company, filters)

function count(values: string[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return counts
}

/** Each option's count assumes the other filter stays on, so the number is what choosing it would show. */
export function countFacets(companies: readonly Company[], filters: Filters): Facets {
  return {
    states: count(companies.filter((c) => inRange(c, filters) && hasStatus(c, filters)).map((c) => c.state)),
    statuses: count(companies.filter((c) => inRange(c, filters) && inState(c, filters)).map((c) => c.status)),
  }
}
