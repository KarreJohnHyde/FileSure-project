import postgres from 'postgres'
import type { Company } from '../src/search/types.js'

export interface Database {
  query(sql: string, values?: string[]): Promise<{ rows: Company[] }>
}

export function connect(url: string) {
  const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 5, idle_timeout: 15 })
  return {
    async query(statement: string, values: string[] = []) {
      const rows = await sql.unsafe<Company[]>(statement, values)
      return { rows }
    },
    close: () => sql.end(),
  }
}

export async function readRegister(db: Database) {
  const { rows } = await db.query(`SELECT company_number AS "companyNumber", name,
    old_name AS "formerName", state, to_char(incorporated, 'YYYY-MM-DD') AS incorporated,
    status, paid_up_capital_inr::float8 AS "paidUpCapital"
    FROM filesure_companies ORDER BY company_number`)
  if (rows.length !== 600) throw new Error('Incomplete register')
  return rows
}
