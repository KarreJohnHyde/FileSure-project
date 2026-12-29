import { describe, it, expect } from 'vitest'
import { parseCompanies } from '../src/data/validateCompanies'
import { createSearchEngine } from '../src/search/searchEngine'
import { summarize } from '../src/data/insights'
import { capitalBands, choose, explore, quantile, percent } from '../src/data/explore'
import { passes } from '../src/search/filters'
import { STATUSES } from '../src/search/types'
import { csvText, rows } from './register'
import { directory } from '../server/directory'

const { companies } = parseCompanies(csvText)
const engine = createSearchEngine(companies)
const register = directory(companies)
const states = [...new Set(rows.map((row) => row.state))]
const names = new Map<string, number>()
for (const r of rows) names.set(r.name, (names.get(r.name) ?? 0) + 1)
const scope = { query: '', yearFrom: '1995', yearTo: '2019', capitalMin: '5000000', capitalMax: '29999999' }
const ref = rows.filter(
  (r) =>
    Number(r.incorporated.slice(0, 4)) >= 1995 &&
    Number(r.incorporated.slice(0, 4)) <= 2019 &&
    Number(r.paid_up_capital_inr) >= 5e6 &&
    Number(r.paid_up_capital_inr) < 3e7,
)
const sorted = (rows: readonly { company_number: string }[]) => rows.map((r) => r.company_number).sort()
describe('dataset discovery', () => {
  it('coordinates every state and status including empty intersections', () => {
    for (const state of states)
      for (const status of STATUSES) {
        const params = { ...scope, state, status }
        const expected = ref.filter((r) => r.state === state && r.status === status)
        const group = explore(companies, engine, params)
        expect(group.records.map((c) => c.companyNumber).sort()).toEqual(sorted(expected))
        expect(
          engine
            .search(params)
            .hits.map((h) => h.company.companyNumber)
            .sort(),
        ).toEqual(sorted(expected))
        expect(group.total).toBe(expected.length)
        expect(group.cross.find(([s, k]) => s === state && k === status)?.[2] ?? 0).toBe(expected.length)
        expect(group.annual.reduce((sum, [, n]) => sum + n, 0)).toBe(expected.length)
        expect(group.bands.reduce((sum, b) => sum + b.count, 0)).toBe(expected.length)
        expect(group.distinct).toBe(new Set(expected.map((r) => r.name)).size)
      }
  })
  it('checks every geographic cell, every duplicate, annual totals and namesakes by CIN', () => {
    const group = explore(companies, engine, { query: '' })
    expect(group.cross).toHaveLength(states.length * STATUSES.length)
    for (const [s, k, n] of group.cross)
      expect(n).toBe(rows.filter((r) => r.state === s && r.status === k).length)
    for (const [year, n] of group.annual)
      expect(n).toBe(rows.filter((r) => r.incorporated.startsWith(String(year))).length)
    expect(group.records).toHaveLength(rows.length)
    expect(group.groups).toBe([...names.values()].filter((n) => n > 1).length)
    const repeated = rows.filter((r) => names.get(r.name)! > 1)
    expect(group.shared).toBe(repeated.length)
    const pair = repeated.filter((r) => r.name === repeated[0]!.name).slice(0, 2)
    expect(
      choose(
        companies,
        pair.map((x) => x.company_number),
      ),
    ).toHaveLength(2)
    expect(choose(companies, [pair[0]!.company_number, pair[0]!.company_number])).toHaveLength(1)
    expect(
      choose(
        companies,
        rows.slice(0, 7).map((r) => r.company_number),
      ),
    ).toHaveLength(4)
  })
  it('computes continuous percentiles on unsorted data and handles absence', () => {
    expect(quantile([], 0.5)).toBeNull()
    expect(quantile([4, 1, 3, 2], 0.25)).toBe(1.75)
    expect(quantile([1, 4, 3, 2], 0.75)).toBe(3.25)
    expect(quantile([5], 0.5)).toBe(5)
    expect(percent(2, 0)).toBe('0.0%')
    const data = explore(companies, engine, { query: '', state: 'Atlantis' })
    expect(data.mean).toBeNull()
    expect(data.total).toBe(0)
    expect(data.bands.every((b) => !b.count)).toBe(true)
    expect(summarize([]).median).toBe(0)
  })
  it('matches independent INR amounts, dates and unrounded average', () => {
    const data = explore(companies, engine, { query: '' })
    const sorted = rows.map((r) => Number(r.paid_up_capital_inr)).sort((a, b) => a - b)
    const values = rows.map((r) => Number(r.incorporated.substring(0, 4)))
    expect(data.min).toBe(sorted[0])
    expect(data.max).toBe(sorted.at(-1))
    expect(data.mean).toBeCloseTo(sorted.reduce((a, b) => a + b, 0) / rows.length, 6)
    expect(data.median).toBe((sorted[299]! + sorted[300]!) / 2)
    expect(data.firstYear).toBe(Math.min(...values))
    expect(data.lastYear).toBe(Math.max(...values))
  })
  it('uses non-overlapping whole-rupee edges and inclusive URL maxima', () => {
    for (const value of [
      0,
      4999999,
      5000000,
      9999999,
      10000000,
      19999999,
      20000000,
      3e7,
      4e7,
      49999999,
      5e7,
      Number.MAX_SAFE_INTEGER,
    ]) {
      const bands = capitalBands([value])
      expect(bands.filter((b) => b.count)).toHaveLength(1)
      const band = bands.find((b) => b.count)!
      expect(passes({ ...companies[0]!, paidUpCapital: value }, band.filter)).toBe(true)
      if (band.filter.capitalMax)
        expect(
          passes({ ...companies[0]!, paidUpCapital: Number(band.filter.capitalMax) + 1 }, band.filter),
        ).toBe(false)
    }
    expect(capitalBands([5e6])[1]?.count).toBe(1)
    expect(capitalBands([5e7]).at(-1)?.count).toBe(1)
  })
  it('matches fuzzy search, former names and single CIN results before pagination', () => {
    for (const query of [
      rows[0]!.company_number,
      rows.find((r) => r.old_name)!.old_name,
      rows[1]!.name.slice(1),
      '𝟙',
      '!!!',
      'gzzz qfff',
    ]) {
      const data = explore(companies, engine, { query })
      expect(data.records.map((c) => c.companyNumber)).toEqual(
        engine.search({ query }).hits.map((h) => h.company.companyNumber),
      )
      expect(data.statuses.reduce((sum, [, n]) => sum + n, 0)).toBe(data.total)
    }
    const single = explore(companies, engine, { query: rows[0]!.company_number })
    expect(single.total).toBe(1)
    expect(single.min).toBe(single.max)
  })
  it('rejects duplicate, unknown, negative, noninteger, oversized and reversed ranges', () => {
    for (const input of [
      'yearFrom=1980&yearFrom=1980',
      'capitalMin=10&capitalMax=9',
      'yearTo=bogus',
      'yearFrom=2020&yearTo=1999',
      'yearTo=21800',
      'capitalMin=-1',
      'capitalMax=1.2',
      'yearFrom=',
      'capitalMax=100000000000000000000',
      'yearFrom=2001&tag=1',
    ]) {
      expect(() => register.search(new URLSearchParams(input))).toThrow()
      expect(() => register.analyze(new URLSearchParams(input))).toThrow()
    }
    expect(() => register.analyze(new URLSearchParams('page=2'))).toThrow()
    expect(register.analyze(new URLSearchParams('yearFrom=2020&yearTo=2024')).total).toBe(
      rows.filter((r) => r.incorporated >= '2020').length,
    )
  })
})
