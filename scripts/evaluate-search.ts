/**
 * Measures search quality against the real list and writes docs/SEARCH_EVALUATION.md.
 *
 * Fuse.js is a development dependency only: it is here as the baseline this
 * project's own matcher has to beat.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import Fuse from 'fuse.js'
import { parseCompanies } from '../src/data/validateCompanies'
import { createSearchEngine } from '../src/search/searchEngine'

/** `--quick` measures only this project's engine and leaves the report alone. */
const QUICK = process.argv.includes('--quick')

/** Not used while tuning. Change it to check that the results are not luck. */
const SEED = Number(process.env.SEED ?? 20261229)

const { companies } = parseCompanies(readFileSync('public/data/companies.csv', 'utf8'))

type Find = (query: string) => string[]
const engine = createSearchEngine(companies)
const ours: Find = (query) => engine.search({ query }).hits.map((h) => h.company.companyNumber)

const keys = ['name', 'formerName', 'companyNumber']
const fuseDefault = new Fuse(companies, { keys })
const fuseTokens = new Fuse(companies, { keys, useTokenSearch: true, tokenMatch: 'all', threshold: 0.35, ignoreLocation: true })
const viaFuse = (fuse: { search(q: string): { item: { companyNumber: string } }[] }): Find => (query) =>
  fuse.search(query).map((r) => r.item.companyNumber)

const baselines: [string, Find][] = [
  ['Fuse.js, default settings', viaFuse(fuseDefault)],
  ['Fuse.js, word-by-word mode', viaFuse(fuseTokens)],
]
const engines: [string, Find][] = [['This project', ours], ...(QUICK ? [] : baselines)]

// ---------------------------------------------------------------- queries

/** Small seeded generator (mulberry32), so every run sees the same typos. */
let state = SEED
function random(): number {
  state = (state + 0x6d2b79f5) | 0
  let t = Math.imul(state ^ (state >>> 15), 1 | state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
}
const pick = (n: number) => Math.floor(random() * n)
const letter = () => String.fromCharCode(97 + pick(26))

function misspell(word: string): string {
  const i = pick(word.length)
  const j = Math.min(i, word.length - 2)
  switch (pick(4)) {
    case 0:
      return word.slice(0, i) + word.slice(i + 1)
    case 1:
      return word.slice(0, i) + letter() + word.slice(i)
    case 2:
      return word.slice(0, i) + letter() + word.slice(i + 1)
    default:
      return word.slice(0, j) + word[j + 1] + word[j] + word.slice(j + 2)
  }
}

interface Case {
  query: string
  /** Every company that carries, or used to carry, the intended name */
  wanted: Set<string>
}

const core = (name: string) => name.toLowerCase().replace(/\b(private|pvt|limited|ltd)\b|[()]/g, '').replace(/\s+/g, ' ').trim()
const wantedFor = (name: string) =>
  new Set(companies.filter((c) => [c.name, c.formerName ?? ''].some((n) => core(n) === core(name))).map((c) => c.companyNumber))

const currentNames = [...new Set(companies.map((c) => core(c.name)))]
const formerNames = [...new Set(companies.flatMap((c) => (c.formerName ? [core(c.formerName)] : [])))]

function typoCases(names: string[], wordsToBreak: number, typosEach = 1): Case[] {
  return names.map((name) => {
    const words = name.split(' ')
    const broken = words.map((word, i) => {
      for (let n = 0; i < wordsToBreak && n < typosEach; n++) word = misspell(word)
      return word
    })
    return { query: broken.join(' '), wanted: wantedFor(name) }
  })
}

/** Spellings a person might plausibly use, written by hand before the engine was measured on them. */
const HAND_WRITTEN: [string, string][] = [
  ['vasundara chemical', 'Vasundhra Chemicals'],
  ['vasundhara chemicals pvt ltd', 'Vasundhra Chemicals'],
  ['basundhra chemicals', 'Vasundhra Chemicals'],
  ['kaveri trading', 'Kaveriya Trading'],
  ['caveriya trading', 'Kaveriya Trading'],
  ['sahyadri foods', 'Sahyadriya Foods'],
  ['sahiadriya foods', 'Sahyadriya Foods'],
  ['yashodip agro', 'Yashodeep Agro'],
  ['yashodeep agri', 'Yashodeep Agro'],
  ['yeshodeep agro', 'Yashodeep Agro'],
  ['dev giri chemicals', 'Devgiri Chemicals'],
  ['devagiri chemicals', 'Devgiri Chemicals'],
  ['deogiri chemicals', 'Devgiri Chemicals'],
  ['manthan logistic', 'Manthan Logistics'],
  ['mantan logistiks', 'Manthan Logistics'],
  ['menthan logistics', 'Manthan Logistics'],
  ['parvathiya trading', 'Parvatiya Trading'],
  ['parvatia trading', 'Parvatiya Trading'],
  ['rangolia textile', 'Rangoliya Textiles'],
  ['rangoli textiles', 'Rangoliya Textiles'],
  ['west brook foods', 'Westbrooke Foods'],
  ['westbrook foods', 'Westbrooke Foods'],
  ['blue peak trading', 'Bluepeak Trading'],
  ['bluepeek trading', 'Bluepeak Trading'],
  ['ever line foods', 'Everline Foods'],
  ['everlyn foods', 'Everline Foods'],
  ['lotus field healthcare', 'Lotusfield Healthcare'],
  ['lotusfeild health care', 'Lotusfield Healthcare'],
  ['quilon agro', 'Quillon Agro'],
  ['kwillon agro', 'Quillon Agro'],
  ['zephirus logistics', 'Zephyrus Logistics'],
  ['zefyrus logistics', 'Zephyrus Logistics'],
  ['jaldara infra', 'Jaldhara Infra'],
  ['jal dhara infra', 'Jaldhara Infra'],
  ['nilgiri agro', 'Nilgirica Agro'],
  ['neelgirica agro', 'Nilgirica Agro'],
  ['arohan foods', 'Aarohan Foods'],
  ['aarohan food', 'Aarohan Foods'],
  ['indrayni healthcare', 'Indrayani Healthcare'],
  ['indryani health', 'Indrayani Healthcare'],
  ['chandrika textiles', 'Chandika Textiles'],
  ['chandika textile', 'Chandika Textiles'],
  ['harborly electricals', 'Harbourly Electricals'],
  ['harbourly electrical', 'Harbourly Electricals'],
  ['orchid ale software', 'Orchidale Software'],
  ['orkidale software', 'Orchidale Software'],
  ['udyan packaging', 'Udayan Packaging'],
  ['udayan pakaging', 'Udayan Packaging'],
  ['tarangani foods', 'Tarangini Foods'],
  ['tharangini foods', 'Tarangini Foods'],
]

/** Real businesses and nonsense that are not in the list. The right answer is nothing. */
const ABSENT = [
  'Tata Motors', 'Infosys', 'Wipro', 'Reliance Industries', 'Adani Ports', 'Bajaj Auto', 'Mahindra', 'Zomato',
  'Flipkart', 'Paytm', 'Larsen and Toubro', 'Hindustan Unilever', 'Asian Paints', 'Maruti Suzuki', 'Godrej',
  'Dabur', 'Britannia', 'Amul', 'Patanjali', 'Nestle', 'Cipla', 'Biocon', 'Lupin', 'Ola Cabs', 'Swiggy',
  'Byjus', 'Zerodha', 'Nykaa', 'Razorpay', 'Titan', 'Havells', 'Voltas', 'Vedanta', 'Coal Corporation',
  'Kotak', 'Birla', 'Jindal', 'Hero Cycles', 'Escorts', 'Marico', 'zzzzxyz', 'asdfgh', 'qwerty', 'hello world',
  'xkcd', 'lorem ipsum', 'test', 'abc', 'foo bar', 'null',
]

// ---------------------------------------------------------------- measures

interface Quality { top1: number; top3: number; top5: number; mrr: number; allNamesakes: number }

function measure(find: Find, cases: Case[]): Quality {
  const totals = { top1: 0, top3: 0, top5: 0, mrr: 0, allNamesakes: 0 }
  for (const { query, wanted } of cases) {
    const found = find(query)
    const rank = found.findIndex((n) => wanted.has(n))
    if (rank === 0) totals.top1++
    if (rank >= 0 && rank < 3) totals.top3++
    if (rank >= 0 && rank < 5) totals.top5++
    if (rank >= 0) totals.mrr += 1 / (rank + 1)
    if ([...wanted].every((n) => found.slice(0, wanted.size).includes(n))) totals.allNamesakes++
  }
  return Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, v / cases.length])) as unknown as Quality
}

const percent = (x: number) => `${(x * 100).toFixed(1)}%`
const row = (cells: (string | number)[]) => `| ${cells.join(' | ')} |`

const sets: [string, Case[]][] = [
  ['Current names, one word misspelt', typoCases(currentNames, 1)],
  ['Current names, two words misspelt', typoCases(currentNames, 2)],
  ['Former names, one word misspelt', typoCases(formerNames, 1)],
  ['Former names, two words misspelt', typoCases(formerNames, 2)],
  ['Current names, two typos in the first word', typoCases(currentNames, 1, 2)],
  ['Current names, two typos in each of two words', typoCases(currentNames, 2, 2)],
  ['Hand-written misspellings', HAND_WRITTEN.map(([query, name]) => ({ query, wanted: wantedFor(name) }))],
]
for (const [label, cases] of sets) {
  const impossible = cases.filter((c) => c.wanted.size === 0)
  if (impossible.length) throw new Error(`${label}: no company called ${impossible.map((c) => c.query).join(', ')}`)
}

const qualityRows = sets.flatMap(([label, cases]) =>
  engines.map(([name, find]) => {
    const q = measure(find, cases)
    return row([label, cases.length, name, percent(q.top1), percent(q.top3), percent(q.top5), q.mrr.toFixed(3), percent(q.allNamesakes)])
  }),
)

const falseAlarms = engines.map(([name, find]) => {
  const wrong = ABSENT.filter((q) => find(q).length > 0)
  return { name, wrong }
})

const exactRows = [
  ['Company number returns that company alone', companies.filter((c) => {
    const found = ours(c.companyNumber)
    return found.length === 1 && found[0] === c.companyNumber
  }).length, companies.length],
  ['Registered name returns the company among its namesakes', companies.filter((c) => {
    const sameName = companies.filter((o) => o.name === c.name).length
    return ours(c.name).slice(0, sameName).includes(c.companyNumber)
  }).length, companies.length],
  ['Former name returns the company, labelled as a former name', companies.filter((c) => c.formerName &&
    engine.search({ query: c.formerName }).hits.some((h) => h.company === c && h.group === 'former_name')).length,
    companies.filter((c) => c.formerName).length],
] as const

const timed = sets.flatMap(([, cases]) => cases.map((c) => c.query))
timed.slice(0, 100).forEach(ours) // warm up
const times = timed.map((query) => {
  const start = performance.now()
  engine.search({ query })
  return performance.now() - start
}).sort((a, b) => a - b)
const at = (p: number) => `${times[Math.floor(times.length * p)]!.toFixed(2)} ms`

const missed = sets.flatMap(([, cases]) => cases.filter((c) => !ours(c.query).slice(0, 5).some((n) => c.wanted.has(n))).map((c) => c.query))

const report = `# How well the search works

Generated by \`npm run evaluate\`. Do not edit by hand. Typo seed: ${SEED}.

## Correctly typed searches

| Check | Passed |
| --- | ---: |
${exactRows.map(([label, passed, total]) => row([label, `${passed} of ${total}`])).join('\n')}

## Misspelt searches

A typo is one random missing, extra, wrong or swapped letter. "Top 5" means a company with the
intended name is among the first five results. "All namesakes first" is stricter: every company
that has or had that name comes before anything else.

| Searches | Count | Engine | Top 1 | Top 3 | Top 5 | MRR | All namesakes first |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
${qualityRows.join('\n')}

Missed by this project: ${missed.length ? missed.map((q) => `\`${q}\``).join(', ') : 'none'}.

## Companies that are not in the list

${ABSENT.length} well-known businesses and nonsense words. The right answer is no result.

| Engine | Wrongly returned something |
| --- | --- |
${falseAlarms.map(({ name, wrong }) => row([name, `${wrong.length} of ${ABSENT.length}${wrong.length && wrong.length <= 8 ? `: ${wrong.join(', ')}` : ''}`])).join('\n')}

## Speed

${times.length} misspelt searches over ${companies.length} companies, in Node ${process.versions.node} on the build machine:
median ${at(0.5)}, 95th percentile ${at(0.95)}.
`
if (!QUICK) writeFileSync('docs/SEARCH_EVALUATION.md', report)
console.log(report)
