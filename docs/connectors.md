# Conectores

## Regra de ouro

Todo conector acessa apenas **páginas/dados públicos**. Nenhum conector
burla login, CAPTCHA, paywall ou termos de uso — se uma fonte exigir isso,
ela não deve ganhar um conector automático; cadastre-a com
`integrationType: "manual"` em **Fontes** e importe os dados manualmente.

## O contrato comum

`lib/connectors/types.ts`:

```ts
interface SourceConnector<TRaw, TOutput> {
  key: string;
  fetchListings(params: { since?: Date; limit?: number }): Promise<TRaw[]>;
  normalizeListing(raw: TRaw): Promise<TOutput> | TOutput;
  validateListing(listing: TOutput): { valid: boolean; errors: string[] };
}
```

`normalizeListing` é assíncrona de propósito: o coletor da On'Haus só
descobre **URLs** em `fetchListings` — quem busca e faz o parse de cada
página de detalhe é `normalizeListing`. Conectores baseados em API/feed/mock
(que já recebem o registro completo) simplesmente retornam de forma
síncrona.

Dois tipos de saída normalizada, ambos em `lib/connectors/types.ts`:

- `NormalizedOnhausProperty` — grava em `onhaus_properties`.
- `NormalizedExternalListing` — grava em `external_listings` (+
  `contacts` embutidos).

## Coletor da On'Haus (`lib/connectors/onhaus-scraper/`)

Real, mas com seletores **placeholder** — o domínio real do site não foi
informado neste momento, então `selectors.ts` usa padrões comuns de sites de
imobiliária como ponto de partida. Assim que o HTML real puder ser
inspecionado, ajuste apenas esse arquivo; o resto do pipeline
(`fetch-html.ts`, `parser.ts`, `normalize.ts`, `index.ts`) não muda.

- `fetch-html.ts` — `fetch` com User-Agent identificável
  (`SCRAPER_USER_AGENT`), retry com backoff exponencial
  (`SCRAPER_MAX_RETRIES`).
- `index.ts` — `discoverListingUrls` pagina o índice de busca pública
  esperando um link "próxima página"; para em `MAX_PAGES` como trava de
  segurança. Espera `SCRAPER_MIN_DELAY_MS` entre requisições (rate limit).
- `parser.ts` / `normalize.ts` — cheerio para extrair texto/atributos,
  depois parse de números em formato BR (`R$ 1.234.567,00` → `1234567`).

Depois de ajustar os seletores, valide com uma execução manual (botão
"Atualizar radar", papel gestor+) e confira `radar_runs` — se
`listings_found` cair para 0 de repente, é sinal de que o site mudou o HTML.

## Conectores externos simulados (`lib/connectors/mock-external/`)

Implementam o mesmo contrato, lendo de fixtures JSON em
`fixtures/*.json` em vez de rede. Servem para:

1. Provar que a arquitetura funciona sem depender de integrações reais.
2. Gerar dados de exemplo plausíveis (`scripts/seed.ts` também insere dados
   diretamente para garantir cenários determinísticos de teste — ver
   comentário no topo do script).

`lib/connectors/registry.ts` lista as fontes simuladas cadastradas
(`MOCK_SOURCE_DEFINITIONS`) e resolve a linha correspondente em `sources`
antes de instanciar o conector (`buildMockConnector`).

## Adicionando um conector real no futuro

1. Implemente `SourceConnector<TRaw, NormalizedExternalListing>` em
   `lib/connectors/<nome>/index.ts` — API JSON, feed XML, CSV, o que a fonte
   oferecer.
2. Cadastre a fonte em **Fontes** (ou via seed) com o `integrationType`
   correto (`api`, `xml`, `csv`, `webhook`, `parceiro`).
3. Troque a chamada em `lib/pipeline/run-pipeline.ts#runMockExternalStage`
   (ou adicione um estágio novo) para usar o conector real em vez do mock —
   `runConnectorPipeline` (`lib/connectors/pipeline.ts`) já cuida de
   hash/diff, bookkeeping em `radar_runs` e contagem de criados/atualizados,
   sem precisar reescrever essa parte.

## Similaridade de imagem

`lib/matching/image-similarity.ts` define `ImageSimilarityProvider`
(`hashImage`/`compare`). O provider em uso (`simulatedImageSimilarityProvider`)
gera um score determinístico a partir da URL — não é um sinal visual real e
nunca decide um match sozinho (a UI de comparação sinaliza isso). Para trocar
por um provider real (perceptual hash com `sharp`, ou embeddings visuais via
alguma API), basta implementar a mesma interface e injetá-la em
`lib/matching/engine.ts`.
