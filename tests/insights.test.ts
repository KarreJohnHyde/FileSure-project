import { describe, expect, it } from 'vitest'
import { summarize } from '../src/data/insights'
import { parseCompanies } from '../src/data/validateCompanies'
import { csvText, rows } from './register'

const { companies } = parseCompanies(csvText)
const insights = summarize(companies)
const count = (test: (row: (typeof rows)[number]) => boolean) => rows.filter(test).length
const middle = (values: number[]) => {
  const sorted = values.sort((a, b) => a - b)
  const half = sorted.length / 2
  return sorted.length % 2 ? sorted[Math.floor(half)] : (sorted[half - 1]! + sorted[half]!) / 2
}

describe('insights, worked out again from the CSV', () => {
  it('counts every state, status and pair of the two', () => {
    for (const [state, n] of insights.states) expect(n).toBe(count((r) => r.state === state))
    for (const [status, n] of insights.statuses) expect(n).toBe(count((r) => r.status === status))
    expect(insights.cross).toHaveLength(40)
    for (const [state, status, n] of insights.cross) {
      expect(n).toBe(count((r) => r.state === state && r.status === status))
    }
  })

  it('puts each company in one five-year period, in order', () => {
    expect(insights.years.map(([label]) => label)).toEqual([
      '1985–89', '1990–94', '1995–99', '2000–04', '2005–09', '2010–14', '2015–19', '2020–24',
    ])
    for (const [label, n] of insights.years) {
      const from = Number(label.slice(0, 4))
      expect(n).toBe(count(({ incorporated }) => Number(incorporated.slice(0, 4)) >= from && Number(incorporated.slice(0, 4)) < from + 5))
    }
    expect(insights.years.reduce((sum, [, n]) => sum + n, 0)).toBe(rows.length)
  })

  it('puts an amount on the edge of a band in the higher band', () => {
    const edges = [0, 1e7, 2e7, 3e7, 4e7, Infinity]
    insights.capital.forEach(([, n], i) => {
      expect(n).toBe(count((r) => Number(r.paid_up_capital_inr) >= edges[i]! && Number(r.paid_up_capital_inr) < edges[i + 1]!))
    })
    const edge = summarize([{ ...companies[0]!, paidUpCapital: 1e7 }])
    expect(edge.capital.map(([, n]) => n)).toEqual([0, 1, 0, 0, 0])
  })

  it('finds the middle amount, overall and for each status', () => {
    expect(insights.median).toBe(middle(rows.map((r) => Number(r.paid_up_capital_inr))))
    for (const [status, value] of insights.medians) {
      expect(value).toBe(middle(rows.filter((r) => r.status === status).map((r) => Number(r.paid_up_capital_inr))))
    }
  })

  it('counts names by how many companies use them', () => {
    const uses = new Map<string, number>()
    for (const { name } of rows) uses.set(name, (uses.get(name) ?? 0) + 1)
    for (const [n, names] of insights.sharing) {
      expect(names).toBe([...uses.values()].filter((used) => used === Number(n)).length)
    }
    expect(insights.sharing.reduce((sum, [, names]) => sum + names, 0)).toBe(uses.size)
    expect(insights.sharing.reduce((sum, [n, names]) => sum + Number(n) * names, 0)).toBe(rows.length)
  })

  it('does not fail on an empty list', () => {
    expect(summarize([])).toMatchObject({ total: 0, median: 0, states: [], cross: [] })
  })
})
