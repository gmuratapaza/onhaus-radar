# Arquitetura

## Visão geral

O On'Haus Radar é um monólito Next.js (App Router): frontend e backend no
mesmo projeto, Server Components para leitura, Server Actions/Route
Handlers para escrita, e um banco Postgres (Neon) como única fonte de
verdade. Não há camada de API separada — as páginas leem direto do banco via
Drizzle ORM (`lib/queries/*`), e mutações passam por Server Actions
autenticadas por sessão.

```
Navegador
   │
   ├─ Server Components (app/(dashboard)/**)  ──► lib/queries/*  ──► Neon Postgres
   ├─ Server Actions (**/actions.ts)           ──► Drizzle writes ──► Neon Postgres
   └─ Route Handlers (app/api/**)
        ├─ api/radar/trigger   (sessão, papel gestor+)   ─┐
        └─ api/cron/run-pipeline (segredo Bearer)         ├─► lib/pipeline/run-pipeline.ts
                                                            │      ├─ lib/connectors/*  (coleta)
                                                            │      ├─ lib/matching/*    (dedup)
                                                            │      └─ lib/scoring/*     (score)
```

## Autenticação e autorização

Sem provedor externo. `lib/auth/session.ts` implementa sessões no estilo
Lucia: o cookie carrega um token opaco aleatório; só o hash SHA-256 dele é
persistido em `sessions` — um dump da tabela não permite forjar sessões.
`middleware.ts` valida a sessão em toda rota fora de `/login` (o driver HTTP
da Neon funciona em Edge runtime, então a validação roda no middleware sem
precisar de uma função serverless separada).

Não há Row Level Security no Postgres — toda leitura/escrita passa pelo
servidor confiável do Next.js (nunca por um cliente com credenciais
próprias), então a autorização é feita na camada de código:

- `lib/auth/guards.ts#requireRole` — usado em Server Actions/Route Handlers.
- Mascaramento de telefone/e-mail/WhatsApp de contatos é feito na própria
  query/página (`isAtLeast(user, "analista")`), não em uma view de banco.

5 papéis, em ordem crescente de privilégio: `visualizador`, `captador`,
`analista`, `gestor`, `administrador` (`lib/db/schema/enums.ts#ROLE_RANK`).

## Banco de dados

Schema Drizzle em `lib/db/schema/*.ts` (uma tabela por arquivo, barrel em
`index.ts`). Pontos que desviam do desenho "ingênuo" e por quê:

- **Enums via `CHECK constraint`, não `enum` nativo do Postgres.** Mais
  fácil alterar durante iteração; Zod é a fonte de verdade de tipos na
  aplicação.
- **`property_images`** tem `onhaus_property_id` e `external_listing_id`
  nullable + `CHECK (num_nonnulls(...) = 1)` — resolve a associação
  polimórfica que um único campo `property_id` não conseguiria expressar.
- **`price_history`** usa `property_origin` + `property_id` sem FK rígida
  (tabela append-only, alto volume; integridade garantida na aplicação, já
  que só o pipeline server-side escreve nela).
- **Sem PostGIS.** Lat/lng como `numeric`; o pré-filtro de candidatos usa
  bounding box e a distância exata usa haversine em JS
  (`lib/matching/geo-similarity.ts`). Documentado como caminho de upgrade
  se o volume crescer muito.
- **`profiles`/`auth.users`** não existem — como não há Supabase Auth,
  `users` já é a tabela real (com `password_hash`), sem tabela-sombra.

## Módulos de negócio

- **`lib/connectors/`** — interface `SourceConnector<TRaw, TOutput>` comum
  ao coletor real da On'Haus e aos conectores externos simulados. Ver
  [`connectors.md`](connectors.md).
- **`lib/matching/`** — motor de deduplicação (similaridade de
  texto/atributos/geografia/imagem → decisão). Ver
  [`scoring-model.md`](scoring-model.md).
- **`lib/scoring/`** — motor de score de oportunidade (0–100), pesos
  editáveis pelo admin. Ver [`scoring-model.md`](scoring-model.md).
- **`lib/pipeline/run-pipeline.ts`** — orquestrador único: coleta On'Haus →
  coleta fontes externas → matching → score, com bookkeeping em
  `radar_runs`. Chamado tanto pelo cron quanto pelo botão "Atualizar radar"
  — mesma função, sem lógica duplicada.

## Frontend

- Server Components fazem toda a leitura de dados (sem client-side fetch
  para listagens) — filtros são state na URL (`?bairro=...`), não estado
  React, então são compartilháveis e sobrevivem a refresh.
- `components/shared/data-table.tsx` (TanStack Table), `filters-bar.tsx`,
  `pagination-bar.tsx`, `status-badge.tsx`, `priority-badge.tsx` e
  `empty-state.tsx` são reusados por praticamente todas as páginas de
  listagem — mude ali para mudar em todas.
- Cores de gráfico (`--viz-*` em `app/globals.css`) foram escolhidas e
  validadas com o script de acessibilidade do skill de dataviz (contraste +
  separação para daltonismo), independentes da paleta neutra da marca.

## Estrutura de pastas

Ver a seção correspondente no [README](../README.md#estrutura-de-pastas).
