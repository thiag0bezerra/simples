import { defineConfig } from 'kysely-ctl'
import { SqliteDialect } from 'kysely'
import SQLite from 'better-sqlite3'

// Para o kysely-ctl, precisamos de um valor, mas priorizamos o .env
const DATABASE_PATH = process.env.DATABASE_PATH

if (!DATABASE_PATH) {
  throw new Error(
    'DATABASE_PATH não está definida.\n' +
    '   Configure-a no arquivo .env antes de rodar migrations.'
  )
}

export default defineConfig({
  dialect: new SqliteDialect({
    database: new SQLite(DATABASE_PATH),
  }),
  migrations: {
    migrationFolder: 'src/infrastructure/migrations',
  },
  // plugins: [],
  // seeds: {
  //   seedFolder: 'src/infrastructure/seeds',
  // },
})
