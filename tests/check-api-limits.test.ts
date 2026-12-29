import { it, expect } from 'vitest'
import { rows } from './register'
import { parseCompanies } from '../src/data/validateCompanies'
import { csvText } from './register'
import { createSearchEngine } from '../src/search/searchEngine'
import { summarize } from '../src/data/insights'
import { explore } from '../src/data/explore'

it('rejects untallied records and reconciles totals independently', () => {
  const data = parseCompanies(csvText)
  const engine = createSearchEngine(data.companies)
  const stats = explore(data.companies, engine, { query: '' })
  expect(stats.total).toEqual(rows.length)
  expect(stats.statuses).toEqual(summarize(data.companies).statuses)
  expect(stats.scope.counts.flatMap((b) => b.values).reduce((a, b) => a + b, 0)).toEqual(rows.length)
})
