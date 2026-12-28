import { describe, expect, it } from 'vitest'
import { parseCompanies } from '../src/data/validateCompanies'
import { groupHits } from '../src/search/groupHits'
import { createSearchEngine } from '../src/search/searchEngine'
import { csvText, numbersWhere, rows } from './register'

const engine = createSearchEngine(parseCompanies(csvText).companies)
const sections = (query: string) =>
  groupHits(engine.search({ query }).hits).map(({ group, legalForm, hits }) => ({
    group,
    legalForm,
    numbers: hits.map((h) => h.company.companyNumber),
  }))

// Read from the CSV by plain text, not with the search's own word handling.
const isPrivate = (name: string) => / (Private|Pvt) /.test(name)
const withoutEnding = (name: string) => name.replace(/ ((Private|Pvt) )?(Limited|Ltd)$/, '').replace(/[()]/g, '')
const bareNames = [...new Set(rows.map((r) => withoutEnding(r.name)))]
const inBothForms = bareNames.filter((bare) => {
  const same = rows.filter((r) => withoutEnding(r.name) === bare)
  return same.some((r) => isPrivate(r.name)) && same.some((r) => !isPrivate(r.name))
})

describe('sections of the result list', () => {
  it('never puts Limited and Private Limited companies in one section, for all 46 names in both forms', () => {
    expect(inBothForms).toHaveLength(46)
    for (const bare of inBothForms) {
      const named = sections(bare).filter((s) => s.group === 'name')
      expect(named.map((s) => s.legalForm), bare).toEqual(['Private Limited', 'Limited'])
      const [privateOnes, limitedOnes] = named
      const inCsv = (wantPrivate: boolean) =>
        numbersWhere((r) => withoutEnding(r.name) === bare && isPrivate(r.name) === wantPrivate)
      expect([...privateOnes!.numbers].sort(), bare).toEqual(inCsv(true))
      expect([...limitedOnes!.numbers].sort(), bare).toEqual(inCsv(false))
    }
  })

  it('separates former names the same way', () => {
    const former = sections('Harbourly Electricals').filter((s) => s.group === 'former_name')
    expect(former.map((s) => [s.legalForm, [...s.numbers].sort()])).toEqual([
      ['Private Limited', numbersWhere((r) => /^Harbourly Electricals (Private Limited|Pvt Ltd)$/.test(r.old_name))],
      ['Limited', numbersWhere((r) => /^Harbourly Electricals Limited$/.test(r.old_name))],
    ])
  })

  it('names no legal form when a name has only one', () => {
    expect(sections('Kaveriya Trading').map((s) => [s.group, s.legalForm, s.numbers.length])).toEqual([
      ['name', null, 5],
      ['similar', null, 1],
    ])
  })

  it('shows each section once and loses no company, whatever state is added to the name', () => {
    for (const bare of bareNames) {
      for (const state of ['Rajasthan', 'Kerala', 'Delhi']) {
        const query = `${bare} ${state}`
        const found = sections(query)
        expect(new Set(found.map((s) => `${s.group} ${s.legalForm}`)).size, query).toBe(found.length)
        expect(found.flatMap((s) => s.numbers), query).toHaveLength(engine.search({ query }).hits.length)
      }
    }
  })
})
