import { describe, expect, it } from 'vitest'
import { DatasetError, parseCompanies } from '../src/data/validateCompanies'
import { csvText, rows } from './register'

const HEADER = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr'
const GOOD = 'U63241UP2023PTC100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-07-22,Strike Off,14200000'

describe('the supplied company list', () => {
  const { companies, issues } = parseCompanies(csvText)

  it('loads all 600 rows without a problem', () => {
    expect(companies).toHaveLength(600)
    expect(issues).toEqual([])
  })

  it('keeps every field exactly as supplied', () => {
    companies.forEach((company, i) => {
      const row = rows[i]!
      expect(company).toEqual({
        companyNumber: row.company_number,
        name: row.name,
        formerName: row.old_name === '' ? null : row.old_name,
        state: row.state,
        incorporated: row.incorporated,
        status: row.status,
        paidUpCapital: Number(row.paid_up_capital_inr),
      })
    })
  })

  it('has the shape the project was designed around', () => {
    expect(new Set(companies.map((c) => c.companyNumber)).size).toBe(600)
    expect(new Set(companies.map((c) => c.name)).size).toBe(424)
    expect(companies.filter((c) => c.formerName)).toHaveLength(90)
    expect(new Set(companies.map((c) => c.state)).size).toBe(10)
    const byStatus = Object.groupBy(companies, (c) => c.status)
    expect(Object.fromEntries(Object.entries(byStatus).map(([k, v]) => [k, v!.length]))).toEqual({
      Active: 339,
      Amalgamated: 91,
      'Strike Off': 85,
      'Under Liquidation': 85,
    })
  })
})

describe('a damaged company list', () => {
  it('fails loudly when a column is missing', () => {
    expect(() => parseCompanies('company_number,name\nU1,Test')).toThrow(DatasetError)
  })

  it('fails loudly when a web page comes back instead of the CSV', () => {
    expect(() => parseCompanies('<!doctype html><html><body>Not found</body></html>')).toThrow(DatasetError)
  })

  it('fails loudly when the file has no rows', () => {
    expect(() => parseCompanies(HEADER)).toThrow(DatasetError)
  })

  it.each([
    ['a malformed company number', GOOD.replace('U63241UP2023PTC100000', 'U63241')],
    ['a missing name', GOOD.replace('Chandika Textiles Private Limited', '')],
    ['an impossible date', GOOD.replace('2023-07-22', '2023-02-31')],
    ['an unknown status', GOOD.replace('Strike Off', 'Asleep')],
    ['a negative capital', GOOD.replace('14200000', '-5')],
    ['a missing cell', GOOD.replace(',14200000', '')],
  ])('reports %s with its line number and keeps the good rows', (_label, badRow) => {
    const other = GOOD.replace('PTC100000', 'PTC100001')
    const { companies, issues } = parseCompanies([HEADER, badRow, other].join('\n'))
    expect(companies.map((c) => c.companyNumber)).toEqual(['U63241UP2023PTC100001'])
    expect(issues).toHaveLength(1)
    expect(issues[0]!.line).toBe(2)
  })

  it('reports a repeated company number instead of showing it twice', () => {
    const { companies, issues } = parseCompanies([HEADER, GOOD, GOOD].join('\n'))
    expect(companies).toHaveLength(1)
    expect(issues[0]!.problem).toMatch(/repeated/i)
  })
})
