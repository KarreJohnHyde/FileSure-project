import { PGlite } from '@electric-sql/pglite'
import { createHandler } from './http.js'
import { connect } from './database.js'
import { seed } from '../scripts/import.js'

export function localHandler(url?: string) {
  let db: ReturnType<typeof connect> | PGlite | undefined
  return createHandler(async () => {
    if (!db) {
      if (url) db = connect(url)
      else {
        const embedded = new PGlite('.filesure-pg')
        await seed(embedded)
        db = embedded
      }
    }
    return db
  })
}
