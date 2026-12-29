import Papa from 'papaparse'
import { isCompanyNumber } from '../search/companyNumber.js'
import { STATUSES, type Company, type Status } from '../search/types.js'

const COLUMNS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
] as const
type RawRow = Partial<Record<(typeof COLUMNS)[number], string>>

/** The file as a whole cannot be used. */
export class DatasetError extends Error {
  override name = 'DatasetError'
}

export interface RowIssue {
  /** Line in the CSV, counting the header as line 1 */
  line: number
  problem: string
}

export interface ParsedCompanies {
  companies: Company[]
  issues: RowIssue[]
}

function isRealDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false
  const date = new Date(`${text}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text)
}

function findProblem(row: RawRow, seen: ReadonlySet<string>): string | null {
  const number = row.company_number ?? ''
  if (!isCompanyNumber(number)) return `Malformed company number "${number}"`
  if (seen.has(number)) return `Repeated company number ${number}`
  if (!row.name) return 'Missing name'
  if (!row.state) return 'Missing state'
  if (!isRealDate(row.incorporated ?? '')) return `Invalid date "${row.incorporated ?? ''}"`
  if (!STATUSES.includes(row.status as Status)) return `Unknown status "${row.status ?? ''}"`
  if (!/^\d+$/.test(row.paid_up_capital_inr ?? '')) return `Invalid capital "${row.paid_up_capital_inr ?? ''}"`
  return null
}

/**
 * Turns the CSV into companies. A file with the wrong shape throws; a bad row is
 * left out and reported, never dropped silently, so one bad line cannot take the
 * whole register down.
 */
export function parseCompanies(csv: string): ParsedCompanies {
  const { data, meta } = Papa.parse<RawRow>(csv, {
    header: true,
    skipEmptyLines: 'greedy',
    transform: (value) => value.trim(),
  })
  const missing = COLUMNS.filter((column) => !meta.fields?.includes(column))
  if (missing.length > 0) throw new DatasetError(`The company list is missing: ${missing.join(', ')}`)

  const companies: Company[] = []
  const issues: RowIssue[] = []
  const seen = new Set<string>()
  data.forEach((row, i) => {
    const problem = findProblem(row, seen)
    if (problem) {
      issues.push({ line: i + 2, problem })
      return
    }
    seen.add(row.company_number!)
    companies.push({
      companyNumber: row.company_number!,
      name: row.name!,
      formerName: row.old_name || null,
      state: row.state!,
      incorporated: row.incorporated!,
      status: row.status as Status,
      paidUpCapital: Number(row.paid_up_capital_inr),
    })
  })
  if (companies.length === 0) throw new DatasetError('The company list has no usable rows')
  return { companies, issues }
}
