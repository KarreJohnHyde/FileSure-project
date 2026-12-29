import type { Company } from '../search/types.js'

type Bucket = [string, number]
function countBy(labels: string[]): Bucket[] {
  const counts = new Map<string, number>()
  for (const label of labels) counts.set(label, (counts.get(label) ?? 0) + 1)
  return [...counts]
}

export function summarize(companies: readonly Company[]) {
  const names = countBy(companies.map(c => c.name))
  const shared = names.filter(([, n]) => n > 1)
  const amounts = companies.map(c => c.paidUpCapital).sort((a,b) => a-b)
  const middle = Math.floor(amounts.length / 2)
  const bands: Bucket[] = [
    ['Below 10 lakh', 0], ['10 to <50 lakh', 0], ['50 lakh to <1 crore', 0],
    ['1 to <5 crore', 0], ['5 crore and above', 0],
  ]
  for (const value of amounts) {
    const index = [1e6, 5e6, 1e7, 5e7, Infinity].findIndex(upper => value < upper)
    bands[index]![1]++
  }
  const byCount = (a:Bucket, b:Bucket) => b[1] - a[1] || a[0].localeCompare(b[0])
  return {
    total: companies.length,
    former: companies.filter(c => c.formerName).length,
    distinct: names.length,
    groups: shared.length,
    shared: shared.reduce((sum,[,n])=>sum+n,0),
    states: countBy(companies.map(c => c.state)).sort(byCount),
    statuses: countBy(companies.map(c => c.status)).sort(byCount),
    years: countBy(companies.map(c => c.incorporated.slice(0,3)+'0s')).sort(),
    capital: bands,
    median: amounts.length ? (amounts[middle]! + amounts[Math.floor((amounts.length-1)/2)]!)/2 : 0,
  }
}

export type Insights = ReturnType<typeof summarize>
