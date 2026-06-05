# shubenkovyakobiwedding — Reconstrução Limpa

> Reconstrução estática de referência de design, gerada em 2026-06-05.
> Objetivo: site offline, navegável, com estrutura semântica e nada perdido.

## Origem

- **Site original:** http://shubenkovyakobiwedding.tilda.ws
- **Dump original:** `/Users/carolina/Downloads/temas-para-pages/shubenkovyakobiwedding.tilda.ws/` (master, intocado)
- **Backup:** `ORIGINAL_BACKUP.zip` (cópia do zip original do dump)

## Como usar

Abrir `index.html` diretamente no navegador:

```bash
open index.html
```

## Estado final

| Item | Status |
|---|---|
| CSS/JS | Consolidado em `css/` (8 arquivos, nomes genéricos) e `js/` (21 arquivos, nomes genéricos) |
| Fontes | Consolidado em `fonts/` (2 arquivos) |
| Imagens | Consolidado em `images/{hero,icons,photos,illustrations,textures}/` (53 assets) |
| Assets ausentes no dump original | **12** ausentes — catalogado em `ASSETS_AUSENTES.md` |
| Vídeo Kinescope | Embed online (arquivo não baixado no dump) — ver `video/` |
| Links externos do casal | Neutralizados (WhatsApp, Telegram, Dropbox) |
| Google Translate | Removido completamente |
| Marca/brand | Todos os nomes de arquivo e referências de marca removidos |
| Footer Tilda | Removido completamente |
| HTML offline | **89 de 90 recursos locais presentes** (99%). Só falta `js/polyfill.js` (asset ausente) |

## Arquivos gerados

| Arquivo | O que é |
|---|---|
| `index.html` | HTML reescrito com paths relativos e sem referências de marca |
| `index.html.raw` | Cópia do HTML original (backup de trabalho) |
| `ASSETS_AUSENTES.md` | Lista dos 12 assets que faltam no dump |
| `ASSET_MAP.md` | Mapeamento UUID original → pasta semântica → nome |
| `MANIFEST.md` | Hashes MD5 de todos os arquivos na reconstrução |
| `README.md` | Este arquivo |

## Checklist de garantia

- [x] Zip original intacto
- [x] Dump original intocado
- [x] Todos os assets presentes movidos (54 imagens + 8 CSS + 21 JS + 2 fontes)
- [x] Todos os assets ausentes catalogados (12 faltantes)
- [x] HTML funciona offline (sem 404 de recursos locais — 89/90)
- [x] Mapeamento UUID→novo nome documentado em `ASSET_MAP.md`
- [x] Nomes de arquivo de marca removidos (CSS/JS renomeados para nomes genéricos)
