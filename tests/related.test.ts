import { describe, expect, it } from 'vitest'
import { parseCompanies } from '../src/data/validateCompanies'
import { createRelatedLookup } from '../src/search/related'
import { csvText, numbersWhere } from './register'

const { companies } = parseCompanies(csvText)
const related = createRelatedLookup(companies)
const byNumber = (n: string) => companies.find((c) => c.companyNumber === n)!
const list = (found: { companyNumber: string }[]) => found.map((c) => c.companyNumber).sort()

describe('look-alikes', () => {
  it('lists the other four Manthan Logistics companies', () => {
    const { sameName } = related(byNumber('U16488TG1997PTC100685'))
    expect(list(sameName)).toEqual(
      numbersWhere((r) => r.name === 'Manthan Logistics Private Limited' && r.company_number !== 'U16488TG1997PTC100685'),
    )
  })

  it('warns when a former name now belongs to a different company', () => {
    const { nowUsing } = related(byNumber('U16488TG1997PTC100685'))
    expect(list(nowUsing)).toEqual(numbersWhere((r) => r.name === 'Harbourly Electricals Private Limited'))
    expect(nowUsing.length).toBeGreaterThan(0)
  })

  it('warns the other way round too', () => {
    const holder = companies.find((c) => c.name === 'Harbourly Electricals Private Limited')!
    expect(list(related(holder).formerlyUsing)).toContain('U16488TG1997PTC100685')
  })
})
