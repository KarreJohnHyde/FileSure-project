import { describe, expect, it } from 'vitest'
import { parseCompanies } from '../src/data/validateCompanies'
import { createSearchEngine } from '../src/search/searchEngine'
import type { SearchRequest } from '../src/search/types'
import { csvText, numbersWhere, rows } from './register'

const engine = createSearchEngine(parseCompanies(csvText).companies)
const search = (query: string, rest: Partial<SearchRequest> = {}) => engine.search({ query, ...rest })
const numbers = (query: string, rest?: Partial<SearchRequest>) =>
  search(query, rest).hits.map((h) => h.company.companyNumber)
const names = (query: string) => search(query).hits.map((h) => h.company.name)

describe('company numbers', () => {
  it('finds each of the 600 numbers and nothing else', () => {
    for (const row of rows) {
      const result = search(row.company_number)
      expect(result.hits.map((h) => h.company.companyNumber)).toEqual([row.company_number])
      expect(result.hits[0]!.group).toBe('number')
    }
  })

  it.each([
    'u63241up2023ptc100000',
    'U63241 UP2023 PTC100000',
    'U63241-UP-2023-PTC-100000',
    'CIN: U63241UP2023PTC100000',
    '  U63241UP2023PTC100000  ',
  ])('accepts "%s"', (query) => {
    expect(numbers(query)).toEqual(['U63241UP2023PTC100000'])
  })

  it('offers the nearest number for a typo, marked as not exact', () => {
    const result = search('U63241UP2023PTC100001')
    expect(result.hits.map((h) => h.company.companyNumber)).toEqual(['U63241UP2023PTC100000'])
    expect(result.hits[0]!.group).toBe('near_number')
    expect(result.hits[0]!.numberDifferences).toEqual([20])
  })

  it('copes with the letter O typed for zeros, still marked as not exact', () => {
    const result = search('U63241UP2O23PTC1OOOOO')
    expect(result.hits.map((h) => h.company.companyNumber)).toEqual(['U63241UP2023PTC100000'])
    expect(result.hits[0]!.group).toBe('near_number')
  })

  it('finds a number from its first or last part', () => {
    expect(numbers('100274')).toContain('U63583TN2003PTC100274')
    expect(numbers('U63583TN')).toEqual(numbersWhere((r) => r.company_number.startsWith('U63583TN')))
  })

  it('returns nothing for a well-formed number that is not close to any company', () => {
    const result = search('L11111MH1901PLC999999')
    expect(result.outcome).toBe('no_match')
    expect(result.hits).toEqual([])
  })

  it('picks the number out of pasted text of any length', () => {
    const invoice = `Tax invoice. Bill to: Manthan Logistics Pvt Ltd, CIN U41667KA1994PTC104110, Bengaluru. ${'x '.repeat(400)}`
    expect(numbers(invoice)).toEqual(['U41667KA1994PTC104110'])
  })
})

describe('registered names', () => {
  it('puts every company with exactly that name first, for all 424 names', () => {
    for (const name of new Set(rows.map((r) => r.name))) {
      const expected = numbersWhere((r) => r.name === name)
      expect(numbers(name).slice(0, expected.length).sort(), name).toEqual(expected)
    }
  })

  it('keeps all five companies called Manthan Logistics Private Limited', () => {
    const result = search('Manthan Logistics Private Limited')
    const same = result.hits.filter((h) => h.group === 'name')
    expect(same.map((h) => h.company.companyNumber).sort()).toEqual([
      'U10578RJ2006PTC147813',
      'U16488TG1997PTC100685',
      'U36240MH2012PTC125756',
      'U41667KA1994PTC104110',
      'U98736TG2000PTC157129',
    ])
  })

  it.each([
    'manthan logistics',
    'Logistics Manthan',
    'M/s Manthan Logistics',
    'manthanlogistics',
    'Manthn Logstics',
    'mantahn logisitcs',
  ])('"%s" leads with all six Manthan Logistics companies, public and private', (query) => {
    const expected = numbersWhere((r) => /^Manthan Logistics (Private )?Limited$/.test(r.name))
    expect(expected).toHaveLength(6)
    expect(numbers(query).slice(0, 6).sort()).toEqual(expected)
  })

  it.each([
    'MANTHAN LOGISTICS PVT LTD',
    'Manthan-Logistics Pvt. Ltd.',
    'Manthan Logistics (P) Ltd',
    'manthan logistcs privte limted',
  ])('"%s" leads with the five private ones', (query) => {
    expect(names(query).slice(0, 5)).toEqual(Array(5).fill('Manthan Logistics Private Limited'))
  })

  it.each([
    ['Chandika Textils', 'Chandika Textiles'],
    ['blue peak infra', 'Bluepeak Infra'],
    ['bluepeek software', 'Bluepeak Software'],
    ['lotus feild health care', 'Lotusfield Healthcare'],
    ['vasundara chemicals', 'Vasundhra Chemicals'],
    ['Wasundhara Steel', 'Vasundhra Steels'],
    ['yashodip agro', 'Yashodeep Agro'],
    ['nilgirika food', 'Nilgirica Foods'],
    ['sahyadri logistics', 'Sahyadriya Logistics'],
    ['kaveria traders', 'Kaveriya Trading'],
    ['girnar infrastructure', 'Girnar Infra'],
    ['kaveriyatradng', 'Kaveriya Trading'],
  ])('"%s" leads with %s', (query, expected) => {
    expect(names(query)[0]).toMatch(new RegExp(`^${expected}\\b`))
  })

  it('narrows as someone types, one letter at a time, without losing the answer', () => {
    const full = 'manthan logistics private limited'
    for (let end = 1; end <= full.length; end++) {
      expect(names(full.slice(0, end)), full.slice(0, end)).toContain('Manthan Logistics Private Limited')
    }
  })

  it('separates the same name from its near twins', () => {
    const hits = search('Kaveriya Trading Private Limited').hits
    const same = hits.filter((h) => h.group === 'name').map((h) => h.company.companyNumber)
    expect(same.sort()).toEqual(numbersWhere((r) => r.name === 'Kaveriya Trading Private Limited'))
    const twin = hits.find((h) => h.company.name === 'Kaveriya Trading India Private Limited')
    expect(twin!.group).toBe('similar')
  })

  it('does not treat a public "Limited" company as the same as a private one', () => {
    const limited = rows.find((r) => /^\S+ \S+ Limited$/.test(r.name) &&
      rows.some((o) => o.name === r.name.replace('Limited', 'Private Limited')))!
    const hits = search(limited.name).hits
    expect(hits[0]!.company.name).toBe(limited.name)
    const privateTwin = hits.find((h) => h.company.name === limited.name.replace('Limited', 'Private Limited'))
    expect(privateTwin!.group).toBe('similar')
  })

  it('says how it read a misspelt search', () => {
    expect(search('Manthn Logstics').correctedQuery).toBe('Manthan Logistics')
    expect(search('Manthan Logistics').correctedQuery).toBeNull()
    expect(search('Manthan Logi').correctedQuery).toBeNull()
  })

  it('uses a state or year in the search to order companies with the same name', () => {
    const expected = numbersWhere((r) => r.name === 'Kaveriya Trading Private Limited' && r.state === 'Maharashtra')
    expect(numbers('Kaveriya Trading Private Limited Maharashtra').slice(0, 2).sort()).toEqual(expected)
    expect(numbers('Kaveriya Trading Private Limited 1985')[0]).toBe('U50182KA1985PTC129592')
  })

  it('does not favour active companies: namesakes run oldest first, whatever their status', () => {
    // Worked out from the CSV, for every name shared by companies of different status.
    const names = [...new Set(rows.map((r) => r.name))].filter((name) => {
      const same = rows.filter((r) => r.name === name)
      return same.length > 1 && new Set(same.map((r) => r.status)).size > 1
    })
    expect(names.length).toBeGreaterThan(50)
    for (const name of names) {
      const oldestFirst = rows
        .filter((r) => r.name === name)
        .sort((a, b) => (a.incorporated + a.company_number < b.incorporated + b.company_number ? -1 : 1))
        .map((r) => r.company_number)
      expect(numbers(name).slice(0, oldestFirst.length), name).toEqual(oldestFirst)
    }
  })

  it('returns the same order every time', () => {
    expect(numbers('manthan')).toEqual(numbers('manthan'))
  })
})

describe('former names', () => {
  it('finds all 90 companies by the name they used to have', () => {
    const former = rows.filter((r) => r.old_name !== '')
    expect(former).toHaveLength(90)
    for (const row of former) {
      const hits = search(row.old_name).hits
      const at = hits.findIndex((h) => h.company.companyNumber === row.company_number)
      expect(at, row.old_name).toBeGreaterThanOrEqual(0)
      expect(hits[at]!.group, row.old_name).toBe('former_name')
      expect(hits.slice(0, at).some((h) => h.group === 'similar'), row.old_name).toBe(false)
    }
  })

  it('shows the current name for an old one', () => {
    const hit = search('Everline Foods Pvt Ltd').hits.find((h) => h.group === 'former_name')
    expect(hit!.company.name).toBe('Quillon Agro India Private Limited')
    expect(hit!.matchedOn).toBe('former_name')
  })

  it('returns both companies that used the same old name, even misspelt', () => {
    for (const query of ['Lotusfield Healthcare Pvt Ltd', 'Lotusfeild Helthcare']) {
      const former = search(query).hits.filter((h) => h.group === 'former_name')
      expect(former.map((h) => h.company.companyNumber).sort()).toEqual([
        'U60065GJ2012PTC149868',
        'U95186RJ1992PTC115207',
      ])
    }
  })

  it('lists the current holder of a name before a company that gave it up', () => {
    const hits = search('Harbourly Electricals Private Limited').hits
    expect(hits[0]!.company.name).toBe('Harbourly Electricals Private Limited')
    expect(hits.find((h) => h.company.companyNumber === 'U16488TG1997PTC100685')!.group).toBe('former_name')
  })
})

describe('filters', () => {
  const states = [...new Set(rows.map((r) => r.state))]
  const statuses = [...new Set(rows.map((r) => r.status))]

  it('returns exactly the right companies for every state and status pair', () => {
    for (const state of [undefined, ...states]) {
      for (const status of [undefined, ...statuses]) {
        const expected = numbersWhere((r) => (!state || r.state === state) && (!status || r.status === status))
        expect(numbers('', { state, status }).sort()).toEqual(expected)
      }
    }
  })

  it('applies filters on top of a misspelt search', () => {
    const expected = numbersWhere(
      (r) => r.name === 'Manthan Logistics Private Limited' && r.state === 'Telangana' && r.status === 'Active',
    )
    const result = search('Manthn Logstics', { state: 'Telangana', status: 'Active' })
    expect(result.hits.filter((h) => h.group === 'name').map((h) => h.company.companyNumber).sort()).toEqual(expected)
    expect(result.hits.every((h) => h.company.state === 'Telangana' && h.company.status === 'Active')).toBe(true)
  })

  it('says when the filters, not the search, are why nothing shows', () => {
    const result = search('U63241UP2023PTC100000', { state: 'Kerala' })
    expect(result.outcome).toBe('hidden_by_filters')
    expect(result.hits).toEqual([])
    expect(result.unfilteredTotal).toBe(1)
  })

  it('counts each option as if only the other filter were on', () => {
    const { facets } = search('', { state: 'Kerala', status: 'Active' })
    expect(facets.states.get('Delhi')).toBe(numbersWhere((r) => r.state === 'Delhi' && r.status === 'Active').length)
    expect(facets.statuses.get('Strike Off')).toBe(
      numbersWhere((r) => r.state === 'Kerala' && r.status === 'Strike Off').length,
    )
  })
})

describe('sorting', () => {
  it('orders by date and by name', () => {
    const dates = search('', { sort: 'newest' }).hits.map((h) => h.company.incorporated)
    expect(dates).toEqual([...dates].sort().reverse())
    const sortedNames = search('', { sort: 'name' }).hits.map((h) => h.company.name)
    expect(sortedNames).toEqual([...sortedNames].sort((a, b) => a.localeCompare(b, 'en')))
  })
})

describe('empty, wrong and very long input', () => {
  it.each(['', '   ', '\t\n'])('treats %j as browsing all 600', (query) => {
    const result = search(query)
    expect(result.outcome).toBe('browse')
    expect(result.hits).toHaveLength(600)
  })

  it.each(['zzzzxyz', 'qwertyuiop', 'Tata Motors', 'Infosys', 'Wipro', 'Reliance Foods', 'Adani Steels', 'Bajaj'])(
    'returns nothing for "%s"',
    (query) => {
      const result = search(query)
      expect(result.outcome).toBe('no_match')
      expect(result.hits).toEqual([])
    },
  )

  it('suggests the part of a failed search that does exist', () => {
    const { suggestions } = search('Reliance Foods')
    const count = numbersWhere((r) => /\bFoods\b/.test(r.name) || /\bFoods\b/.test(r.old_name)).length
    expect(suggestions).toEqual([{ query: 'Foods', count }])
  })

  it('names the words it had to leave out', () => {
    const result = search('Manthan Logistics Hyderabad')
    expect(result.ignoredWords).toEqual(['hyderabad'])
    expect(result.hits[0]!.company.name).toMatch(/^Manthan Logistics (Private )?Limited$/)
  })

  it.each(['Private Limited', 'pvt ltd', 'Limited', 'company'])('asks for more than "%s"', (query) => {
    expect(search(query).outcome).toBe('too_generic')
  })

  it.each(['!!!', '???', '---', 'मंथन लॉजिस्टिक्स', '🙂'])('explains that "%s" cannot be searched', (query) => {
    expect(search(query).outcome).toBe('unsearchable')
  })

  it('refuses a 10,000-character search quickly', () => {
    const start = performance.now()
    expect(search('manthan '.repeat(1250)).outcome).toBe('too_long')
    expect(performance.now() - start).toBeLessThan(50)
  })

  it('treats markup as plain text', () => {
    expect(search('<script>alert(1)</script>').hits).toEqual([])
  })
})

describe('words that are also JavaScript property names', () => {
  // Found by hand: "constructor" crashed the page, because the spelling table was a plain object.
  it.each(['constructor', 'toString', '__proto__', 'valueOf', 'hasOwnProperty'])('treats "%s" as an ordinary word', (query) => {
    expect(engine.search({ query }).outcome).toBe('no_match')
  })

  it('still finds the company when one is in the search', () => {
    expect(engine.search({ query: 'Manthan Logistics constructor' }).hits[0]?.company.name).toMatch(/^Manthan Logistics/)
  })
})

describe('states and repeated words', () => {
  it.each([
    ['Tamilnadu', 'Tamil Nadu'],
    ['westbengal', 'West Bengal'],
    ['Uttarpradesh', 'Uttar Pradesh'],
    ['Tamilnad', 'Tamil Nadu'],
  ])('reads "%s" as %s', (query, state) => {
    const { hits } = engine.search({ query })
    expect(hits).toHaveLength(rows.filter((row) => row.state === state).length)
    expect(hits.every((hit) => hit.company.state === state)).toBe(true)
  })

  it.each([
    ['Manthan Logistics TG 1997', 'U16488TG1997PTC100685'],
    ['manthan logistics ka', 'U41667KA1994PTC104110'],
    ['Manthan Logistics MH', 'U36240MH2012PTC125756'],
  ])('reads the state code in "%s", as shown in company numbers', (query, first) => {
    const response = engine.search({ query })
    expect(response.hits[0]?.company.companyNumber).toBe(first)
    expect(response.ignoredWords).toEqual([])
  })

  it('does not take a state code typed alone as a state: it is the start of a name', () => {
    const names = engine.search({ query: 'ka' }).hits.map((hit) => hit.company.name)
    expect(names[0]).toMatch(/^Kaveriya/)
  })

  it('reads a word typed twice as one word', () => {
    const twice = engine.search({ query: 'bluepeak bluepeak' })
    const once = engine.search({ query: 'bluepeak' })
    expect(twice.partial).toBe(false)
    expect(twice.hits.map((hit) => hit.company.companyNumber)).toEqual(once.hits.map((hit) => hit.company.companyNumber))
  })
})
