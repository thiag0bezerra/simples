# Expresso - API com Hono + Kysely

Projeto TypeScript usando **Hono** (framework web) e **Kysely** (query builder) seguindo uma arquitetura **migration-first**.

## Quick Start

```bash
# 1. Instalar dependências
pnpm install

# 2. Configurar variáveis de ambiente
cp .env.example .env

# 3. Inicializar banco de dados e executar migrations
pnpm run db:setup

# 4. Rodar servidor de desenvolvimento
pnpm run dev
```

Abra [http://localhost:3000](http://localhost:3000)

---

## Estrutura do Projeto

```
src/
 ├─ application/           # Camada de aplicação (CQRS)
 │   ├─ <context>/
 │   │   ├─ commands/      # Write operations
 │   │   ├─ queries/       # Read operations
 │   │   └─ routes.ts      # Rotas HTTP
 ├─ domain/                # Entidades e Value Objects
 │   ├─ <context>.entity.ts
 │   └─ <name>.value-object.ts
 ├─ infrastructure/        # Infraestrutura técnica
 │   ├─ database/
 │   │   ├─ db.ts         # Instância Kysely
 │   │   ├─ init.ts       # Inicialização do DB
 │   │   └─ schema.ts     # Schema gerado automaticamente
 │   ├─ repositories/      # Acesso a dados
 │   └─ migrations/        # Migrations do banco
 └─ index.ts               # Entry point
```

---

## Variáveis de Ambiente

Crie um arquivo `.env` baseado no `.env.example`:

```bash
# Database
DATABASE_PATH=local.db

# Server
PORT=3000
NODE_ENV=development
```

---

## Comandos Disponíveis

### Desenvolvimento
```bash
pnpm run dev              # Servidor com hot reload
```

### Database
```bash
pnpm run db:init          # Cria arquivo do banco SQLite
pnpm run migrate          # Executa migrations pendentes
pnpm run migrate:make     # Cria nova migration
pnpm run migrate:rollback # Reverte última migration
pnpm run codegen          # Gera types do schema
pnpm run db:setup         # Setup completo (init + migrate + codegen)
```

### Build
```bash
pnpm run build            # Compila TypeScript
pnpm start                # Executa versão compilada
```

---

## Fluxo Migration-First

Seguimos uma abordagem onde **tudo nasce de uma migration**:

### 1. Criar Migration
```bash
pnpm run migrate:make create_users_table
```

Edite o arquivo gerado em `src/infrastructure/migrations/`:

```typescript
import { Kysely, sql } from 'kysely'

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('users')
    .addColumn('id', 'integer', (col) => col.primaryKey())
    .addColumn('name', 'text', (col) => col.notNull())
    .addColumn('email', 'text', (col) => col.notNull().unique())
    .addColumn('created_at', 'text', (col) => 
      col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull()
    )
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('users').execute()
}
```

### 2. Executar Migration e Gerar Schema
```bash
pnpm run migrate         # Aplica mudanças no DB
pnpm run codegen         # Atualiza src/infrastructure/database/schema.ts
```

### 3. Criar Repository (se necessário)
```typescript
// src/infrastructure/repositories/users.repository.ts
import { db } from '../database/db'

export const usersRepository = {
  async findAll() {
    return db.selectFrom('users').selectAll().execute()
  },
  
  async findById(id: number) {
    return db
      .selectFrom('users')
      .selectAll()
      .where('id', '=', id)
      .executeTakeFirst()
  }
}
```

### 4. Criar Command/Query (aplicação)
```typescript
// src/application/users/queries/getUsers.ts
import { usersRepository } from '@/infrastructure/repositories/users.repository'

export async function getUsers() {
  return usersRepository.findAll()
}
```

### 5. Criar Rotas
```typescript
// src/application/users/routes.ts
import { Hono } from 'hono'
import { getUsers } from './queries/getUsers'

export const usersRoutes = new Hono()

usersRoutes.get('/', async (c) => {
  const users = await getUsers()
  return c.json(users)
})
```

### 6. Integrar no Servidor
```typescript
// src/index.ts
import { usersRoutes } from './application/users/routes'

app.route('/users', usersRoutes)
```

---

## Tecnologias

- **[Hono](https://hono.dev/)** - Framework web ultrarrápido
- **[Kysely](https://kysely.dev/)** - Query builder type-safe
- **[TypeScript 5](https://www.typescriptlang.org/)** - Linguagem
- **[Better-SQLite3](https://github.com/WiseLibs/better-sqlite3)** - Driver SQLite

---

## Filosofia "Arquivos sob Demanda"

- **Não criamos arquivos desnecessários**
- Cada arquivo surge apenas quando há necessidade real
- O banco de dados é a **fonte da verdade**
- Commands só existem se houver operação de escrita
- Queries só existem se houver endpoint de leitura
- Entities só quando há lógica de domínio
- Value Objects só quando há invariantes

---

## Contribuindo

1. Clone o repositório
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Abra um Pull Request
