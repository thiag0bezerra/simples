/**
 * Script para gerar o schema TypeScript do banco de dados
 * usando kysely-codegen com variáveis de ambiente
 */

import { execSync } from 'child_process'
import { config } from 'dotenv'
import { resolve } from 'path'

// Carregar variáveis de ambiente do .env
config({ path: resolve(process.cwd(), '.env') })

const DATABASE_PATH = process.env.DATABASE_PATH

if (!DATABASE_PATH) {
  console.error('DATABASE_PATH não está definida no arquivo .env')
  process.exit(1)
}

try {
  console.log('Gerando schema TypeScript...')
  console.log(`Banco de dados: ${DATABASE_PATH}`)
  
  const command = `kysely-codegen --dialect sqlite --url ${DATABASE_PATH} --out-file ./src/infrastructure/database/schema.ts`
  
  execSync(command, { 
    stdio: 'inherit',
    cwd: process.cwd()
  })
  
  console.log('Schema gerado com sucesso!')
} catch (error) {
  console.error('Erro ao gerar schema:', error)
  process.exit(1)
}
