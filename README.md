# On'Haus Radar

Radar de inteligência de mercado para a On'Haus: monitora o site público da
imobiliária, mantém uma base paralela dos imóveis publicados e compara com
anúncios de terceiros (portais, imobiliárias, corretores) para encontrar
oportunidades de angariação, duplicidades, alterações de preço e contatos
públicos.

Veja os documentos abaixo para o dia a dia do projeto:

- [`docs/architecture.md`](docs/architecture.md) — arquitetura, schema do banco, estrutura de pastas
- [`docs/connectors.md`](docs/connectors.md) — como funcionam os conectores (On'Haus + externos) e como adicionar um novo
- [`docs/scoring-model.md`](docs/scoring-model.md) — motor de matching e motor de score, com exemplos
- [`docs/branding.md`](docs/branding.md) — como substituir os placeholders da marca pela logo oficial

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui · Neon
Postgres · Drizzle ORM · autenticação própria (sessão + bcrypt) · React Hook
Form · Zod · TanStack Table · Recharts · Leaflet/OpenStreetMap · Lucide Icons.

> A primeira versão do plano usava Supabase; foi trocado para **Neon +
> Drizzle** para manter este app com banco, migrations e variáveis de
> ambiente totalmente independentes de outros projetos do mesmo workspace.

## Executar localmente

### 1. Instalar dependências

```bash
npm install
```

### 2. Criar o banco (Neon — gratuito)

1. Crie uma conta em [console.neon.tech](https://console.neon.tech) e um
   projeto novo (ex.: `onhaus-radar`).
2. Em **Connection Details**, copie a **Pooled connection** (para a
   aplicação) e a **Direct connection** (para migrations).
3. Copie `.env.example` para `.env.local` e preencha:

```bash
cp .env.example .env.local
```

```
DATABASE_URL="<pooled connection string>"
DIRECT_URL="<direct connection string>"
AUTH_SECRET="$(openssl rand -hex 32)"
```

Veja [Variáveis de ambiente](#variáveis-de-ambiente) para o restante.

### 3. Rodar as migrations

```bash
npm run db:generate   # gera SQL a partir de lib/db/schema (só quando o schema mudar)
npm run db:migrate    # aplica as migrations pendentes no banco
```

### 4. Popular com dados de exemplo

```bash
npm run db:seed
```

Cria 20 imóveis On'Haus, 30 anúncios externos (com duplicidades
propositais), contatos, histórico de preço e 5 usuários de teste — um por
papel (administrador/gestor/analista/captador/visualizador), todos com a
senha `OnHausRadar2026!` (impressa no fim do script). **Cuidado:** o seed
trunca as tabelas da aplicação antes de inserir — não rode contra dados
reais.

### 5. Subir o servidor

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) e entre com um dos
usuários de teste.

## Variáveis de ambiente

Veja [`.env.example`](.env.example) para a lista completa e comentada.
Resumo:

| Variável | Uso |
|---|---|
| `DATABASE_URL` | Conexão pooled do Neon — usada pela aplicação em runtime |
| `DIRECT_URL` | Conexão direta do Neon — usada pelo Drizzle Kit para migrations |
| `AUTH_SECRET` | Segredo interno das sessões de login |
| `NEXT_PUBLIC_APP_URL` | URL pública da aplicação |
| `CRON_SECRET` | Nome exigido pelo Vercel Cron — autentica `api/cron/run-pipeline` |
| `ONHAUS_BASE_URL` | Domínio público do site da On'Haus (coletor) |
| `SCRAPER_USER_AGENT` | User-Agent identificável usado pelo coletor |
| `SCRAPER_MIN_DELAY_MS`, `SCRAPER_MAX_RETRIES` | Rate limit e retries do coletor |

## Publicar na Vercel

1. Importe o repositório na Vercel.
2. Configure as mesmas variáveis de ambiente de `.env.local` no painel do
   projeto (Production e Preview). Gere um `CRON_SECRET` novo — a Vercel
   injeta automaticamente `Authorization: Bearer $CRON_SECRET` nas
   chamadas agendadas definidas em `vercel.json`.
3. Rode as migrations contra o banco de produção (`npm run db:migrate` com
   `DIRECT_URL` de produção) antes do primeiro deploy, ou como um passo de
   build separado.
4. Deploy. O cron diário (`vercel.json`) chama `api/cron/run-pipeline`
   automaticamente; o botão "Atualizar radar" no topo do painel dispara o
   mesmo pipeline sob demanda (autenticado por sessão, papel gestor ou
   superior).

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm run start` | Build e start de produção |
| `npm run lint` | ESLint |
| `npm run db:generate` | Gera migrations a partir do schema Drizzle |
| `npm run db:migrate` | Aplica migrations pendentes |
| `npm run db:studio` | Abre o Drizzle Studio (explorar o banco) |
| `npm run db:seed` | Popula o banco com dados de exemplo |

## Estrutura de pastas

```
app/
  (auth)/login/                 login
  (dashboard)/                  layout com sidebar/topbar + todas as páginas
  api/cron/run-pipeline/        rota chamada pelo Vercel Cron
  api/radar/trigger/            rota chamada pelo botão "Atualizar radar"
components/
  ui/                           primitivos shadcn/ui
  layout/, dashboard/, shared/  componentes por área + reutilizáveis
lib/
  db/schema/                    schema Drizzle (fonte de verdade do banco)
  auth/                         sessão própria (sem provedor externo)
  connectors/                   coletor On'Haus + conectores externos simulados
  matching/                     motor de deduplicação
  scoring/                      motor de score de oportunidade
  pipeline/                     orquestrador (upsert + matching + score)
  queries/                      leituras usadas pelas páginas (Server Components)
  validations/                  schemas Zod
scripts/seed.ts                 dados de exemplo
docs/                           documentação detalhada (ver links acima)
public/brand/                   placeholders da marca — ver docs/branding.md
```

## Segurança e privacidade

- Autenticação própria (sem cadastro público) — só administradores criam
  usuários, em **Equipe**.
- Telefone, e-mail e WhatsApp de contatos só são exibidos para papéis
  analista ou superior; abaixo disso a UI mostra "restrito".
- Contatos nunca são apresentados como proprietário por omissão de dado —
  `contact_type` é sempre explícito, com `unconfirmed` como padrão seguro.
- O coletor da On'Haus e os conectores externos só acessam páginas
  públicas — nenhum burla login, CAPTCHA ou termos de uso de terceiros.
