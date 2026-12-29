/**
 * An independent reading of the CSV for use as the test oracle.
 *
 * It deliberately shares no code with src/: a naive split is safe because no
 * field in the supplied file contains a comma or a quote (asserted below).
 */
import { readFileSync } from 'node:fs'

export const csvText = readFileSync(new URL('../public/data/companies.csv', import.meta.url), 'utf8')

if (csvText.includes('"')) throw new Error('The oracle parser does not support quoted fields')

const [header, ...lines] = csvText.trim().split(/\r?\n/)
export const columns = header!.split(',')

export interface Row {
  company_number: string
  name: string
  old_name: string
  state: string
  incorporated: string
  status: string
  paid_up_capital_inr: string
}

export const rows = lines.map((line) => {
  const cells = line.split(',')
  if (cells.length !== columns.length) throw new Error(`Unexpected cell count: ${line}`)
  return Object.fromEntries(columns.map((c, i) => [c, cells[i]])) as unknown as Row
})

export const numbersWhere = (test: (row: Row) => boolean) =>
  rows.filter(test).map((r) => r.company_number).sort()
