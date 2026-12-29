import { summarize } from './insights.js'
import { type Company, STATUSES, type SearchRequest } from '../search/types.js'
import type { createSearchEngine } from '../search/searchEngine.js'
import { passes } from '../search/filters.js'
import { rangeError } from '../search/ranges.js'

type Engine = ReturnType<typeof createSearchEngine>
export const percent = (n: number, total: number) => (total > 0 ? (100 * n) / total : 0).toFixed(1) + '%'
export function quantile(input: readonly number[], p: number) {
  if (!input.length) return null
  if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError('Invalid quantile')
  const sorted = [...input].sort((a, b) => a - b)
  const at = (sorted.length - 1) * p
  const lo = Math.floor(at)
  const lower = sorted[lo]!
  return lower + (sorted[Math.ceil(at)]! - lower) * (at - lo)
}

export const thresholds = [0, 5e6, 1e7, 2e7, 3e7, 4e7, 5e7] as const
const labels = [
  'Below ₹50 lakh',
  '₹50 lakh to <₹1 crore',
  '₹1 to <₹2 crore',
  '₹2 to <₹3 crore',
  '₹3 to <₹4 crore',
  '₹4 to <₹5 crore',
  '₹5 crore and above',
]

export function capitalBands(amounts: readonly number[]) {
  return thresholds.map((lower, i) => {
    const upper = thresholds[i + 1]
    return {
      label: labels[i]!,
      filter: { capitalMin: String(lower), capitalMax: upper === undefined ? '' : String(upper - 1) },
      count: amounts.filter((value) => value >= lower && (upper === undefined || value < upper)).length,
    }
  })
}

export function choose(companies: readonly Company[], cins: string[]) {
  const index = new Map(companies.map((c) => [c.companyNumber, c]))
  return [...new Set(cins)]
    .flatMap((k) => {
      const c = index.get(k)
      return c ? [c] : []
    })
    .slice(0, 4)
}

function statistics(companies: readonly Company[]) {
  const money = companies.map((c) => c.paidUpCapital)
  const years = companies.map((c) => Number(c.incorporated.slice(0, 4)))
  const times = new Map<number, number>()
  for (const year of years) times.set(year, (times.get(year) ?? 0) + 1)
  const annual = Array.from(times.entries()).sort(([a], [b]) => a - b)
  return {
    ...summarize(companies),
    annual,
    bands: capitalBands(money),
    firstYear: annual.at(0)?.[0] ?? null,
    lastYear: annual.at(-1)?.[0] ?? null,
    min: money.length ? Math.min(...money) : null,
    max: money.length ? Math.max(...money) : null,
    mean: money.length ? money.reduce((a, b) => a + b, 0) / money.length : null,
    q1: quantile(money, 0.25),
    q3: quantile(money, 0.75),
    records: companies,
  }
}

export function explore(all: readonly Company[], engine: Engine, params: SearchRequest) {
  if (rangeError(params)) throw new RangeError('Invalid range')
  const { state, status, ...rest } = params
  const pool = rest.query.trim()
    ? engine.search({ ...rest, state: undefined, status: undefined }).hits.map((h) => h.company)
    : all.filter((c) => passes(c, rest))
  const records = pool.filter((c) => passes(c, { state, status }))
  const availableStates = [...new Set(all.map((c) => c.state))].sort((a, b) => a.localeCompare(b))
  const counts = availableStates
    .map((name) => {
      const values = STATUSES.map((kind) => pool.filter((c) => c.status === kind && c.state === name).length)
      return { name, values, total: values.reduce((n, c) => n + c, 0) }
    })
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
  const totals = STATUSES.map((label, i) => ({ label, count: counts.reduce((n, c) => n + c.values[i]!, 0) }))
  return { ...statistics(records), scope: { counts, totals, size: pool.length } }
}

export type Analysis = ReturnType<typeof explore>
