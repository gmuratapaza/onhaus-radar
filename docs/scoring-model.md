# Motor de comparação e motor de score

Dois motores separados, executados em sequência pelo pipeline
(`lib/pipeline/run-pipeline.ts`) para cada imóvel externo novo/atualizado:

1. **Matching** (`lib/matching/`) — este imóvel externo é o mesmo que algum
   imóvel já no estoque da On'Haus?
2. **Score** (`lib/scoring/`) — dado o resultado do matching (e outros
   sinais), quão boa oportunidade de angariação ele é?

## Motor de comparação (`lib/matching/`)

### 1. Pré-filtro de candidatos

`candidates.ts` reduz a busca a um punhado de imóveis On'Haus plausíveis
antes de calcular qualquer similaridade: mesma cidade + bounding box de
~2km ao redor do imóvel externo (quando há lat/lng). Sem isso, comparar
contra o estoque inteiro a cada anúncio externo não escalaria.

### 2. Quatro similaridades, cada uma 0–1

| Sinal | Arquivo | Como funciona |
|---|---|---|
| Texto | `text-similarity.ts` | Coeficiente de Dice sobre bigramas de caracteres do título (70%) + descrição (30%), normalizado (minúsculas, sem acento) |
| Atributos | `attribute-similarity.ts` | Média ponderada de preço/área/dormitórios/suítes/banheiros/vagas, cada um com tolerância própria. Mismatch de tipo ou finalidade é **gate duro** — zera tudo e força a decisão "diferentes" |
| Geográfica | `geo-similarity.ts` | Haversine: 1.0 até 50m do ponto, decaindo linearmente até 0 em 1km |
| Imagem | `image-similarity.ts` | **Simulada em v1** — nunca decide um match sozinha (ver `connectors.md`) |

### 3. Combinação e decisão

`engine.ts` combina as quatro por pesos fixos (texto 30%, atributos 35%,
geografia 20%, imagem 15% — sinais ausentes são simplesmente excluídos da
média ponderada, não tratados como zero) e mapeia o resultado para uma
decisão:

| `overall_similarity` | Decisão |
|---|---|
| ≥ 0.92 | `mesmo_imovel` (ou `revisao_humana` se faltarem 2+ sinais) |
| ≥ 0.80 | `provavelmente_mesmo` |
| ≥ 0.60 | `possivel_correspondencia` |
| < 0.60 | `diferentes` |

Só pares a partir de `possivel_correspondencia` são persistidos em
`property_matches` (`run-matching.ts`) — a **ausência** de qualquer match
acima desse piso para um imóvel externo é o próprio sinal de que ele é
candidato a virar oportunidade.

`external_listings.comparison_status` (mostrado na página "Imóveis
externos") é derivado da melhor decisão encontrada:
`mesmo_imovel`/`provavelmente_mesmo` → `ja_na_onhaus`;
`possivel_correspondencia` → `provavel_duplicado`; `revisao_humana` →
`revisao_necessaria`; nenhum candidato na cidade → `dados_insuficientes`;
caso contrário → `novo`.

## Motor de score (`lib/scoring/`)

### Regras fixas, pesos editáveis

A lógica de cada regra vive em código (`rules.ts`) — 11 regras, as mesmas
do briefing original. O **peso** de cada uma fica em `score_weights`
(editável por administradores em **Configurações → Pesos do score**);
trocar a lógica de uma regra ainda exige mudar código, só o peso é
dado.

| Chave | Direção | Peso padrão | Critério |
|---|---|---|---|
| `no_onhaus_match` | + | 25 | Nenhum `property_matches` com decisão `mesmo_imovel`/`provavelmente_mesmo` |
| `fresh_listing` | + | 20 | `first_seen_at` nas últimas 24h |
| `priority_neighborhood` | + | 10 | Bairro está em `app_settings.priority_neighborhoods` |
| `single_advertiser` | + | 15 | Só um `external_listings` com o mesmo `normalized_hash` |
| `direct_contact_found` | + | 20 | Existe contato `owner_declared` ou `possible_owner` |
| `location_identified` | + | 5 | Tem lat/lng |
| `strategic_ticket` | + | 5 | Preço ≥ `app_settings.strategic_ticket_min` |
| `many_advertisers` | − | 20 | 4+ `external_listings` com o mesmo `normalized_hash` |
| `broker_only_contact` | − | 10 | Todos os contatos são `broker`/`agency` |
| `stale_listing` | − | 15 | `first_seen_at` há mais de 90 dias |
| `low_confidence_match` | − | 10 | Melhor `overall_similarity` encontrado < 0.6 |

`context.ts` monta o `ScoringContext` (contagem de fontes, tipo de
contato, bairro prioritário, etc.) com uma consulta ao banco; `engine.ts`
roda as 11 regras contra esse contexto, aplica os pesos ativos e soma
(positivos somam, negativos subtraem), limitando o resultado a 0–100.

### Breakdown explicado

Cada regra vira um item em `opportunities.score_details` (JSON):

```json
{ "key": "no_onhaus_match", "label": "Imóvel não encontrado no banco On'Haus",
  "direction": "positive", "points": 25, "triggered": true,
  "explanation": "Não está no estoque On'Haus" }
```

Só regras com `triggered: true` aparecem na UI (`ScoreBreakdown`,
componente usado na página de Oportunidades) — é o "Score: 82 / +25 Não
está no estoque On'Haus / +20 Publicado nas últimas 24 horas / ..." do
briefing.

### Faixas de prioridade

`priorityFromScore` (`engine.ts`): ≥80 `imediata`, ≥60 `hoje`, ≥40
`acompanhar`, abaixo disso `baixa`. Fixas em código por enquanto — mover
para `app_settings` é natural se precisarem ser editáveis pela UI no
futuro (o padrão já existe para os pesos).

### Quando o score é recalculado

`lib/scoring/run-scoring.ts#runScoringForListing` roda logo após o
matching, para cada imóvel externo novo ou atualizado no pipeline — nunca
em lote para todo o banco. Rodar manualmente para um imóvel específico é
só chamar essa função com o `externalListingId`.
