import { Kysely, SqliteDialect } from 'kysely'
import SQLite from 'better-sqlite3'
import { existsSync } from 'fs'
import { type DB } from './schema'
import { env } from '../config/env'


const dialect = new SqliteDialect({
  database: new SQLite(env.DATABASE_PATH),
})

export const db = new Kysely<DB>({
  dialect,
})

// Exportar dialect para uso no kysely.config.ts (migrations)
export { dialect }
