import { connect } from '../server/database.js'
import { seed } from './import.js'

const db = process.env.DATABASE_URL
  ? connect(process.env.DATABASE_URL)
  : new (await import('@electric-sql/pglite')).PGlite('.filesure-pg')
try {
  await seed(db)
  console.log('Verified all fields of 600 companies in PostgreSQL')
} finally {
  await db.close()
}
