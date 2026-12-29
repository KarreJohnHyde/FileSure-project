import { readFileSync } from 'node:fs'
import { deepStrictEqual } from 'node:assert'
import { parseCompanies } from '../src/data/validateCompanies.js'
import { readRegister, type Database } from '../server/database.js'

export const source = readFileSync('public/data/companies.csv', 'utf8')

export async function seed(db: Database, csv = source) {
  const { companies, issues } = parseCompanies(csv)
  if (issues.length || companies.length !== 600) throw new Error('Expected 600 valid companies')
  const payload = companies.map((c) => [
    c.companyNumber,
    c.name,
    c.formerName,
    c.state,
    c.incorporated,
    c.status,
    c.paidUpCapital,
  ])
  await db.query('BEGIN')
  try {
    const schema = readFileSync('db/schema.sql', 'utf8')
    for (const statement of schema.split(';')) {
      if (statement.trim()) await db.query(statement.trim())
    }
    await db.query(
      `INSERT INTO filesure_companies
      (company_number, name, old_name, state, incorporated, status, paid_up_capital_inr)
      SELECT r->>0, r->>1, r->>2, r->>3, (r->>4)::date, r->>5, (r->>6)::bigint
      FROM jsonb_array_elements($1::jsonb) AS r
      ON CONFLICT (company_number) DO UPDATE SET name=excluded.name, old_name=excluded.old_name,
        state=excluded.state, incorporated=excluded.incorporated, status=excluded.status,
        paid_up_capital_inr=excluded.paid_up_capital_inr`,
      [JSON.stringify(payload)],
    )
    const ordered = companies.sort((a, b) => (a.companyNumber < b.companyNumber ? -1 : 1))
    deepStrictEqual(await readRegister(db), ordered)
    await db.query('COMMIT')
  } catch (error) {
    await db.query('ROLLBACK')
    throw error
  }
}
