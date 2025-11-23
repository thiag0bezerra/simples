Usamos Typescript 5
Usamos Hono como framework web
Usamos Kysely como query builder para interagir com o banco de dados
Usamos kysely-codegen para gerar o schema do banco de dados
Neste projeto os arquivos só devem ser criados sob demanda.
Preferimos uma abordagem migration-first para gerenciar o esquema do banco de dados
Não usamos valores default nas variáveis de ambiente para evitar inconsistências entre ambientes
Todas variáveis de ambiente devem ser validadas na inicialização do servidor

src/
 ├─ application/
 │   ├─ <context-name>/
 │   │   ├─ commands/
 │   │   │   └─ create<context-name>.ts
 │   │   ├─ queries/
 │   │   │   └─ get<context-name>.ts
 │   │   └─ routes.ts
 ├─ domain/
 │   ├─ <context-name>.entity.ts
 │   └─ <something-else>.value-object.ts
 ├─ infrastructure/
 │   ├─ database/
 │   │   ├─ db.ts
 │   │   └─ schema.ts
 │   ├─ repositories/
 │   │   └─ <context-name>.repository.ts
 │   ├─ migrations/
 │   │   └─ <timestamp>_create_<context-name>_table.ts
 │   └─ config/
 └─ server.ts


## Fluxo Geral (Migration-First)

A ideia central é:

> **Tudo nasce de uma migration.
> Só então surgem: schema.ts → repository → commands/queries → rotas.
> Arquivos só são criados quando necessários.**

Esse ciclo mantém o banco como **fonte da verdade**, garantindo consistência, evolutividade e simplicidade técnica.


O ciclo completo segue esta ordem:

1. Criar migration
2. Rodar migration e atualizar o banco
3. Gerar/atualizar `schema.ts` usando kysely-codegen
4. Criar/ajustar repositório
5. Criar entity/value objects (domínio)
6. Criar commands/queries (aplicação)
7. Criar rotas (HTTP/Hono)
8. Integrar ao servidor

A migration é o gatilho que inicia a criação de todas as outras partes.

Você só adiciona arquivos **quando o banco precisa deles**.

## Filosofia “arquivos sob demanda”

Esta arquitetura segue estritamente:

* Você só cria command se precisar.
* Só cria query se houver endpoint de leitura.
* Só cria entity se houver lógica de domínio.
* Só cria value object se houver invariantes.
* Só cria repositório se a tabela existir.
* Só cria schema após migration.
* Só cria rota quando existe caso de uso.


## Formato de Arquivo de Migrations

`any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.

**OBRIGATÓRIO:** Toda migration deve conter comentários multiblocos verbosos descrevendo o que é esperado tanto do comando UP quanto do DOWN.


```
import type { Kysely } from 'kysely'

/**
 * Descrição detalhada do que esta migration faz quando aplicada.
 * Exemplo: Cria a tabela 'users' com os campos id, name, email e created_at.
 * Adiciona índice único no campo email para garantir unicidade.
 * Define relacionamentos, constraints e valores padrão necessários.
 */
export async function up(db: Kysely<any>): Promise<void> {
	// up migration code goes here...
	// note: up migrations are mandatory. you must implement this function.
	// For more info, see: https://kysely.dev/docs/migrations
}

/**
 * Descrição detalhada do que esta migration faz quando revertida.
 * Exemplo: Remove a tabela 'users' e todos os dados associados.
 * Remove índices, constraints e relacionamentos criados pela migration UP.
 * Atenção: esta operação é destrutiva e resultará em perda de dados.
 */
export async function down(db: Kysely<any>): Promise<void> {
	// down migration code goes here...
	// note: down migrations are optional. you can safely delete this function.
	// For more info, see: https://kysely.dev/docs/migrations
}
```