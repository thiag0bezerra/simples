import { defineConfig } from 'kysely-ctl'
import { SqliteDialect } from 'kysely'
import SQLite from 'better-sqlite3'

export default defineConfig({
  dialect: new SqliteDialect({
    database: new SQLite('local.db'),
  }),
  migrations: {
    migrationFolder: 'src/infrastructure/migrations',
  },
  // plugins: [],
  // seeds: {
  //   seedFolder: 'src/infrastructure/seeds',
  // },
})
