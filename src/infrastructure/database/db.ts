import { Kysely, SqliteDialect } from 'kysely'
import SQLite from 'better-sqlite3'
import { type DB } from './schema'

const dialect = new SqliteDialect({
  database: new SQLite('local.db'),
})

export const db = new Kysely<DB>({
  dialect,
})
