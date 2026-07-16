# Substituindo os placeholders da marca

Enquanto os arquivos oficiais da On'Haus não são fornecidos, o app usa
placeholders com o texto "On'Haus" em `/public/brand/`. Tudo foi organizado
para trocar sem precisar mexer em código.

## 1. Arquivos de logo

Substitua cada arquivo em `public/brand/` mantendo **o mesmo nome**:

| Arquivo | Onde é usado |
|---|---|
| `onhaus-logo-primary.svg` / `-dark.svg` | Logo principal (empilhado) — tela de login |
| `onhaus-logo-horizontal.svg` / `-dark.svg` | Logo horizontal — sidebar expandida, topo do login |
| `onhaus-mark.svg` / `-dark.svg` | Logo reduzido/monograma — sidebar recolhida, menu mobile |
| `favicon.svg` | Favicon do navegador (copiar também para `app/icon.svg`) |

As versões `-dark` são usadas automaticamente em modo escuro
(`components/brand/logo.tsx` alterna via `dark:` do Tailwind — não precisa
detectar o tema manualmente). Formato SVG é o esperado; se a marca só tiver
PNG/JPG, ajuste as extensões em `components/brand/logo.tsx`
(`SOURCES`) e em `app/icon.svg` conforme o formato disponível — o Next.js
aceita `app/icon.png` do mesmo jeito.

## 2. Cores

Todas as cores da identidade visual estão centralizadas em variáveis CSS no
topo de `app/globals.css` (seção "On'Haus brand tokens"), não espalhadas
pelo código:

```css
--brand-beige: oklch(0.94 0.015 85);
--brand-beige-foreground: oklch(0.32 0.02 80);
--brand-gold: oklch(0.78 0.06 85);
```

Troque esses valores (e as versões em `.dark`, mais abaixo no mesmo
arquivo) pelas cores oficiais da marca. Como o resto da UI referencia essas
variáveis (`bg-brand-beige`, `text-brand-beige-foreground` etc. via
Tailwind), o restyle se propaga sozinho.

**Não** mexa nas variáveis `--viz-*` (cores de gráfico) só porque está
trocando a marca — elas foram escolhidas e validadas separadamente para
contraste e acessibilidade (daltonismo); ver `docs/architecture.md`.

## 3. Tipografia

O heading usa a fonte serifada Fraunces (`--font-fraunces`, carregada via
`next/font/google` em `app/layout.tsx`) e o corpo usa Geist Sans. Para trocar
por uma fonte da marca:

1. Troque o import em `app/layout.tsx` (ex.: por outra fonte do
   `next/font/google`, ou `next/font/local` se for uma fonte proprietária).
2. O restante do app já usa a classe utilitária `font-heading` (gerada a
   partir de `--font-heading` em `app/globals.css`) em vez de nomear a fonte
   diretamente — não precisa caçar usos espalhados.

## 4. Favicon

Depois de trocar `public/brand/favicon.svg`, copie o mesmo arquivo para
`app/icon.svg` (convenção do Next.js App Router para gerar o favicon
automaticamente).
