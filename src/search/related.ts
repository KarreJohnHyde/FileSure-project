import { toWords } from './normalize.js'
import type { Company } from './types.js'

export interface RelatedCompanies {
  /** Others with the same registered name */
  sameName: Company[]
  /** Others that now carry the name this company gave up */
  nowUsing: Company[]
  /** Others that used to carry this company's present name */
  formerlyUsing: Company[]
}

const key = (name: string) => toWords(name).join(' ')

function groupBy(companies: readonly Company[], nameOf: (c: Company) => string | null) {
  const groups = new Map<string, Company[]>()
  for (const company of companies) {
    const name = nameOf(company)
    if (name === null) continue
    const group = groups.get(key(name))
    if (group) group.push(company)
    else groups.set(key(name), [company])
  }
  return groups
}

/** Finds the companies someone could mistake for this one. */
export function createRelatedLookup(companies: readonly Company[]) {
  const byName = groupBy(companies, (c) => c.name)
  const byFormerName = groupBy(companies, (c) => c.formerName)
  return (company: Company): RelatedCompanies => {
    const others = (found: Company[] | undefined) =>
      (found ?? []).filter((c) => c.companyNumber !== company.companyNumber)
    return {
      sameName: others(byName.get(key(company.name))),
      nowUsing: company.formerName ? others(byName.get(key(company.formerName))) : [],
      formerlyUsing: others(byFormerName.get(key(company.name))),
    }
  }
}
