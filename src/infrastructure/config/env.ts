/**
 * Configuração e validação de variáveis de ambiente
 * 
 * Este módulo valida todas as variáveis de ambiente necessárias
 * na inicialização do servidor, evitando valores default para
 * garantir consistência entre ambientes.
 */

interface EnvironmentVariables {
  DATABASE_PATH: string
  PORT: number
  NODE_ENV: 'development' | 'production' | 'test'
}

class EnvironmentError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'EnvironmentError'
  }
}

/**
 * Valida uma variável de ambiente obrigatória
 */
function requireEnv(key: string): string {
  const value = process.env[key]
  
  if (value === undefined || value === '') {
    throw new EnvironmentError(
      `Variável de ambiente obrigatória não definida: ${key}\n` +
      `   Configure-a no arquivo .env ou nas variáveis do sistema.`
    )
  }
  
  return value
}

/**
 * Valida e converte uma variável numérica
 */
function requireEnvNumber(key: string): number {
  const value = requireEnv(key)
  const number = Number(value)
  
  if (isNaN(number)) {
    throw new EnvironmentError(
      `Variável de ambiente ${key} deve ser um número válido.\n` +
      `   Valor recebido: "${value}"`
    )
  }
  
  return number
}

/**
 * Valida uma variável com valores permitidos específicos
 */
function requireEnvEnum<T extends string>(
  key: string,
  allowedValues: readonly T[]
): T {
  const value = requireEnv(key)
  
  if (!allowedValues.includes(value as T)) {
    throw new EnvironmentError(
      `Variável de ambiente ${key} tem valor inválido.\n` +
      `   Valor recebido: "${value}"\n` +
      `   Valores permitidos: ${allowedValues.join(', ')}`
    )
  }
  
  return value as T
}

/**
 * Carrega e valida todas as variáveis de ambiente
 * 
 * @throws {EnvironmentError} Se alguma variável obrigatória estiver ausente ou inválida
 */
function loadEnvironment(): EnvironmentVariables {
  try {
    const env: EnvironmentVariables = {
      DATABASE_PATH: requireEnv('DATABASE_PATH'),
      PORT: requireEnvNumber('PORT'),
      NODE_ENV: requireEnvEnum('NODE_ENV', ['development', 'production', 'test'] as const),
    }
    
    console.log('Variáveis de ambiente validadas com sucesso')
    console.log(`   - DATABASE_PATH: ${env.DATABASE_PATH}`)
    console.log(`   - PORT: ${env.PORT}`)
    console.log(`   - NODE_ENV: ${env.NODE_ENV}`)
    
    return env
  } catch (error) {
    if (error instanceof EnvironmentError) {
      console.error('\n' + error.message + '\n')
      console.error('Dica: Copie .env.example para .env e configure as variáveis necessárias.\n')
    }
    throw error
  }
}

/**
 * Variáveis de ambiente validadas e tipadas
 * 
 * Use este objeto em vez de process.env para ter type-safety
 */
export const env = loadEnvironment()

/**
 * Type helper para acessar as variáveis de ambiente
 */
export type Env = typeof env
