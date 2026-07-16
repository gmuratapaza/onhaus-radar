# /public/brand

Placeholders temporários com o texto "On'Haus" até a marca oficial ser fornecida. Veja [docs/branding.md](../../docs/branding.md) para instruções completas de substituição.

| Arquivo | Uso |
|---|---|
| `onhaus-logo-primary.svg` / `-dark.svg` | Logo principal (empilhado), telas de login/splash |
| `onhaus-logo-horizontal.svg` / `-dark.svg` | Logo horizontal, sidebar expandida e topbar |
| `onhaus-mark.svg` / `-dark.svg` | Logo reduzido/monograma, sidebar recolhida |
| `favicon.svg` | Favicon (também copiado para `app/icon.svg`) |

Todas as cores usadas nos placeholders vêm das variáveis CSS em `app/globals.css` (`--brand-*`). Ao substituir pelos arquivos oficiais, mantenha os mesmos nomes de arquivo para não quebrar referências no código.
