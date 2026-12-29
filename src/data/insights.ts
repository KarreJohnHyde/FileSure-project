import { STATUSES, type Company } from '../search/types.js'

type Bucket = [label: string, count: number]
type Cell = [state: string, status: string, count: number]

function countBy(labels: string[]): Bucket[] {
  const counts = new Map<string, number>()
  for (const label of labels) counts.set(label, (counts.get(label) ?? 0) + 1)
  return [...counts]
}

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const upper = Math.floor(sorted.length / 2)
  const lower = Math.floor((sorted.length - 1) / 2)
  return (sorted[lower]! + sorted[upper]!) / 2
}

/** "1985–89". One year holds too few companies to compare, and a decade hides the ends of the list. */
function fiveYears(date: string): string {
  const year = Number(date.slice(0, 4))
  const start = year - (year % 5)
  return `${start}–${String(start + 4).slice(2)}`
}

/** Equal steps, so that a taller column always means more companies and never a wider band. */
const CRORE = 1e7
const CAPITAL_BANDS: [label: string, below: number][] = [
  ['Under 1 crore', CRORE],
  ['1 to <2 crore', 2 * CRORE],
  ['2 to <3 crore', 3 * CRORE],
  ['3 to <4 crore', 4 * CRORE],
  ['4 crore and above', Infinity],
]

const byCount = (a: Bucket, b: Bucket) => b[1] - a[1] || a[0].localeCompare(b[0])

export function summarize(companies: readonly Company[]) {
  const names = countBy(companies.map((c) => c.name))
  const shared = names.filter(([, n]) => n > 1)
  const states = countBy(companies.map((c) => c.state)).sort(byCount)
  const count = (test: (c: Company) => boolean) => companies.filter(test).length

  return {
    total: companies.length,
    former: count((c) => c.formerName !== null && c.formerName !== ''),
    distinct: names.length,
    groups: shared.length,
    shared: shared.reduce((sum, [, n]) => sum + n, 0),
    states,
    statuses: countBy(companies.map((c) => c.status)).sort(byCount),
    years: countBy(companies.map((c) => fiveYears(c.incorporated))).sort(([a], [b]) => a.localeCompare(b)),
    capital: CAPITAL_BANDS.map(([label, below], i): Bucket => {
      const from = i === 0 ? 0 : CAPITAL_BANDS[i - 1]![1]
      return [label, count((c) => c.paidUpCapital >= from && c.paidUpCapital < below)]
    }),
    /** How many names are used by one company, by two, and so on */
    sharing: countBy(names.map(([, n]) => String(n))).sort(([a], [b]) => Number(a) - Number(b)),
    /** Every state with every status, zeros included */
    cross: states.flatMap(([state]) =>
      STATUSES.map((status): Cell => [state, status, count((c) => c.state === state && c.status === status)]),
    ),
    median: median(companies.map((c) => c.paidUpCapital)),
    medians: STATUSES.map((status): Bucket => [
      status,
      median(companies.filter((c) => c.status === status).map((c) => c.paidUpCapital)),
    ]),
  }
}

export type Insights = ReturnType<typeof summarize>
