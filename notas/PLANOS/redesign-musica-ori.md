# Plano — Redesign da camada musical do Ori (jurídico-first)

> Objetivo: redesenhar **toda** a parte musical conforme o guia jurídico (Lei 9.610/98 + ECAD). Separar em **duas features distintas**: (1) **playlist do casal** montada na experiência via **YouTube** (só dados + deep-link); (2) **trilha de ambiente** licenciada (**Epidemic**, prateleira curada, hospedada por nós). Abandona a abordagem de embed do Spotify.
> Data: 2026-06-01 · Branch base: `main` · Origem: análise jurídica (`direito_autoral_musical_espacoamori.md`) + operacional (`epidemic_sound_soundstripe_no_ori.md`) + auditoria "verifique a tela playlist"
> Documento **guarda-chuva** (estratégia + jurídico + trilha de ambiente). O **detalhe da playlist do casal** vive em `notas/PLANOS/ativacao-tela-playlist.md` (Feature 1).

---

## Contexto jurídico (resumo do guia)
5 cenários por risco: links externos 🟢 · embed 🟡 · upload MP3 🔴 · trilha automática 🔴 (salvo royalty-free/domínio público/IA) · música por IA 🟢. O que adotamos:
- **Playlist do casal → YouTube, só dados + deep-link** (sem embed). É **Cenário 1 (🟢 baixo)** — só referencia, não toca no site. Cláusula nos Termos por garantia.
- **Trilha de ambiente → Epidemic** (licença 100% deles, **sem ECAD**) hospedada por nós. É a alternativa segura do Cenário 4.
- **Upload de MP3 do cliente → proibido** (Cenário 3, 🔴).
- **Autoplay → não** (browsers bloqueiam som sem gesto; e reduz risco). Sempre **click-to-play**.

## Decisões TRAVADAS (com a usuária)
1. **Playlist do casal**: montar **dentro da experiência** com a **API do YouTube** (Data API p/ busca). **Só os dados, SEM IFrame** — tocar é **deep-link** pro YouTube (Cenário 1 🟢). Não usar Spotify (Web Playback exige Premium+login de cada ouvinte; previews de 30s descontinuados p/ apps novos desde nov/2024).
2. **Trilha de ambiente**: **Epidemic — prateleira curada (plano Pro, agora)**. Baixamos as faixas, hospedamos no **Supabase Storage** (signed URL, igual fotos/mapa-estrelas), player **nativo click-to-play**. **Escolha do usuário** (não por plano/universo). Partner API (busca no catálogo todo) fica para depois.
3. Upload de MP3: **proibido**. Autoplay: **não**.

---

## FEATURE 1 — Playlist do casal (YouTube, só dados)

> **Plano detalhado: `notas/PLANOS/ativacao-tela-playlist.md`** (+ auditoria). Resumo aqui.

- Wizard busca no YouTube via **`/api/youtube/search`** (key server-side) e o usuário monta a lista escolhendo faixas + **mensagem por música**.
- Usa **só os dados** (videoId, título padronizado, artista, thumb). **Sem iframe/embed**: tocar = **deep-link** pro YouTube → **Cenário 1 (🟢)**.
- `playlist_items.config` = `{ youtube_id, titulo, artista, thumb_url, mensagem, ordem }[]`; `normalize.flattenPlaylist` reescrito mantendo a **mensagem** (hoje some); nova `TelaPlaylist` (cards + deep-link).
- Arquitetura da busca portada do protótipo (`mockups/referencia-youtube-music-search.html`): `videoCategoryId=10`, debounce, **padronização de título**. Cota e key **no servidor** (o protótipo é client-only — não copiar).

---

## FEATURE 2 — Trilha de ambiente (Epidemic curada)

### Novo (não existe nada hoje)
- **Curadoria (admin/ops)**: assinar Epidemic **Pro**; baixar ~10–20 faixas instrumentais românticas (MP3 320k). Subir num **bucket privado do Supabase Storage** (`trilhas-ambiente/`).
- **Catálogo curado** (estático no código): `{ id, nome, mood, storageKey, duracao }[]` — a "prateleira" que o usuário vê.
- **Wizard**: seletor "Escolha a trilha de fundo" com preview (o usuário escolhe **uma**). Persistir a escolha em **`presentes`** (coluna nova, ex. `trilha_ambiente_id text` ou jsonb).
- **Experiência**: player **nativo HTML5 click-to-play** (não autoplay), `loop`, volume suave; **signed URL** gerada no unlock/loader (expira em ~1h, regenerada a cada acesso). Crédito discreto: "🔒 Licenciada por Epidemic Sound".
- **Mapeamento**: **escolha do usuário** — não amarrar a plano/universo.

### Riscos próprios
- **Storage signed URL expira** → regenerar no loader a cada acesso (padrão já usado).
- **Licença Epidemic**: conteúdo publicado durante a assinatura **permanece licenciado**; cancelar só impede **baixar novas** faixas. Planejar o catálogo antes.
- **Migration**: nova coluna em `presentes`.

---

## Faseamento

| Fase | Entrega | Risco |
|---|---|---|
| **F1** | **Trilha de ambiente (Epidemic)**: bucket + catálogo curado + seletor no wizard + coluna `presentes.trilha_ambiente_id` (migration) + player nativo na experiência + signed URL no loader | baixo-médio — sem dependência externa de aprovação; ataca o que dá pra fazer hoje |
| **F2** | **Playlist YouTube**: chave da Data API + busca no wizard (debounce/cache) + novo shape em `playlist_items.config` + `normalize` (mantém `mensagem`) + `TelaPlaylist` com IFrame Player | médio — quota + jurídico (🟡) |
| **F3** | **Jurídico**: 3 cláusulas nos Termos de Uso (responsabilidade do cliente, proibição de upload, isenção) + créditos Epidemic/YouTube + checklist de conformidade | baixo — texto/contrato |
| **F4** | **Validação**: `tsc`+`lint`+`test:unit`+`build`; conferência visual das 2 telas; teste de expiração de signed URL; teste de quota YouTube | baixo |

**Por que F1 primeiro:** a trilha Epidemic não depende de aprovação de cota nem tem o risco 🟡 do embed — é a peça que entrega valor mais rápido e sem bloqueio externo.

## Riscos transversais
- **Compat de dados**: presentes com `playlist_items.config` no shape antigo (`link_unico`/`manual`) — `flattenPlaylist` precisa tolerar os dois (ou backfill).
- **Não regredir o gate**: a playlist é **incluída** (sem addon); a trilha de ambiente também (escolha opcional). Nada de gate de pagamento novo.
- **Mobile**: player nativo e IFrame precisam funcionar em iOS/Android (autoplay bloqueado é esperado; click-to-play resolve).

## Validação por fase
`tsc` + `lint` + `test:unit` + `build`. F1: testar signed URL + expiração. F2: testar busca (quota), os 3 navegadores, e o IFrame em mobile. F3: revisão jurídica das cláusulas.

## Não entra
- Upload de MP3 do cliente (🔴, proibido).
- Autoplay com som.
- **Partner API do Epidemic** (busca no catálogo inteiro) — exige acordo de parceria; fase futura.
- **Spotify** (Web Playback/embed) e **"Salvar no meu Spotify"** (OAuth) — fora de escopo.
- Música por IA — diferencial futuro (Cenário 5).
