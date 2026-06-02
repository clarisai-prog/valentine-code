# Plano — Ativação da TelaPlaylist (playlist do casal via YouTube, só dados)

> Objetivo: ativar a playlist do casal ponta a ponta. O usuário **monta a playlist dentro da experiência** buscando no YouTube; usamos **somente os dados** que a API devolve (id, título, artista, capa) + uma **mensagem por música**. **Sem player embutido**: tocar = **deep-link** abre no YouTube. Isso mantém a feature no **Cenário 1 (🟢 baixo risco)** do guia de direito autoral (só referencia, não hospeda nem executa).
> Data: 2026-06-01 · Branch base: `main` · Origem: redesign musical (`direito_autoral_musical_espacoamori.md`) + protótipo YouTube da usuária (`mockups/referencia-youtube-music-search.html`)
>
> **✅ IMPLEMENTADO (2026-06-01, branch `feat/love-game-romantic-quest`)** — F1→F5 entregues; typecheck+lint+test(35)+build verdes. Arquivos: `lib/youtube/{cleanTitle,search}.ts`, `app/api/youtube/search/route.ts`, `StepConstrucaoPlaylist.tsx` (reescrito), `TelaPlaylist.tsx` (nova, plugada no `MvpExperience`), `normalize.flattenPlaylist` (+youtube +mensagem), schema da route `etapa-1-5/playlist`. **Pendência ops:** `YOUTUBE_API_KEY` no `.env.local` + Vercel; (escala) cache em memória → Upstash; avaliar aumento de cota.

---

## Decisões TRAVADAS (com a usuária)
1. **Fonte**: **YouTube Data API v3** (`search.list`). Não Spotify (Web Playback exige Premium+login de cada ouvinte; previews de 30s descontinuados p/ apps novos desde nov/2024).
2. **Só os dados, SEM IFrame/embed**: usamos `videoId` + título + artista + thumb. **Nada toca dentro do site.** Tocar = **deep-link** pro YouTube. → **Cenário 1 (🟢)**, sem o risco do embed.
3. **Mensagem por música**: cada faixa tem o "porquê" do casal ("essa tocou no nosso primeiro beijo").
4. **Key server-side**: a busca passa por uma route nossa (`/api/youtube/search`); a API key fica em **env no servidor**, nunca no client.

## Diagnóstico (estado atual)
Hoje a playlist está parcialmente viva, mas com o desenho errado:
- ✅ **Input existe** mas inadequado: `StepConstrucaoPlaylist` coleta `link_unico`/`playlist_pronta` (links Spotify) e `manual` (lista título/artista) → `POST /api/wizard/etapa-1-5/playlist` grava `playlist_items.config` (jsonb, 1 linha). Gate `!status_ativo`.
- ⚠️ **ctx perde dado**: `normalize.flattenPlaylist` lê o `config` mas **descarta o `motivo`** (a mensagem). 
- 🔴 **Sem tela**: nada renderiza `ctx.playlist.items`.
- 🔴 **Desenho antigo apontava p/ embed** (iframe Spotify) — descartado por risco jurídico (Cenário 2 🟡). Agora: YouTube + só dados + deep-link.

## Fluxo proposto
```
[wizard: buscar no YouTube] → /api/youtube/search (key server, cache, cota, padroniza título)
        → usuário escolhe faixas + escreve a mensagem de cada uma
        → playlist_items.config = [{ youtube_id, titulo, artista, thumb_url, mensagem, ordem }]
        → unlock (row[0]) → normalize.flattenPlaylist (MANTÉM mensagem) → ctx.playlist.items
        → TelaPlaylist: cards (thumb + título + artista + mensagem)
             • "Ouvir no YouTube" por faixa (deep-link: youtube.com/watch?v=ID)
             • opcional "abrir todas" (youtube.com/watch_videos?video_ids=ID1,ID2,…)
```

## Faseamento

### F1 — Server route de busca (`/api/youtube/search`) · risco médio (cota)
- Proxy server-side da `search.list`: `part=snippet&type=video&videoCategoryId=10&maxResults=5&q=…` (`videoCategoryId=10` = Música). **Key em env** (`YOUTUBE_API_KEY`), nunca no client.
- **Cache server-side** por query (~24h) — tabela Supabase ou Upstash — p/ economizar cota (compartilhado entre usuários).
- **Padronização de título** no servidor: portar as regex do protótipo (remove `(Official Video)`/`[Lyrics]`/`VEVO`/` - Topic`, extrai "Artista – Título"). Fonte única, testável.
- Resposta enxuta ao client: `[{ youtube_id, titulo, artista, thumb_url }]`.
- Guard de cota (degrada com aviso quando estoura).

### F2 — Wizard: montar a playlist · risco baixo
- Reescrever `StepConstrucaoPlaylist`: campo de busca (debounce ~500ms) → chama `/api/youtube/search` → lista de resultados (thumb + título padronizado + artista) → usuário **adiciona** faixas e escreve a **mensagem** de cada uma. Reordenar/remover.
- Fallback (R9): permitir **colar link do YouTube** manualmente (extrai `youtube_id`) se a busca falhar/estourar cota.
- Persistir via `etapa-1-5/playlist` (ajustar o schema p/ o novo shape de itens).

### F3 — Persistência + normalize · risco baixo
- `playlist_items.config` passa a guardar `{ tipo:'youtube', items:[{ youtube_id, titulo, artista, thumb_url, mensagem, ordem }] }`.
- `normalize.flattenPlaylist` reescrito p/ o novo shape, **mantendo `mensagem`**; **tolerar o shape antigo** (`link_unico`/`manual`) p/ não quebrar presentes já criados (compat ou backfill).
- Ajustar `unlockSchema` + `ctx.playlist.items` (ganham `youtube_id` + `mensagem`).

### F4 — `TelaPlaylist` (experiência) · risco baixo
- Nova `app/p/[slug]/_components/templates/TelaPlaylist.tsx`, espelhando `TelaLinhaTempo` (`'use client'`, framer-motion, vars `--color-*`).
- Cards: thumb + título + artista + **mensagem** do casal. Botão **"Ouvir no YouTube"** (deep-link `target=_blank`). Opcional: "abrir a playlist toda" via `watch_videos?video_ids=`.
- Gate: só renderiza se houver ≥1 item com `youtube_id`.
- Plugar no `MvpExperience` (sugestão: após `TelaGaleria`).

### F5 — Validação · risco baixo
- `tsc`+`lint`+`test:unit`+`build`. Teste do `normalize` com o shape novo **e** o antigo. Teste da padronização de título. Conferência visual do wizard e da tela (mobile incluso: deep-link abre o app do YouTube).

---

## Riscos
- **Cota YouTube** (`search.list` = 100 unidades; 10k/dia ≈ 100 buscas/dia): mitigar com **cache server-side** + debounce + pedir aumento de cota. (R principal.)
- **API key**: só server-side (route proxy); nunca no client (o protótipo deixa no client — não copiar isso).
- **Compat de dados**: `flattenPlaylist` deve tolerar o shape antigo OU backfill — não quebrar presentes existentes.
- **Títulos sujos do YouTube**: resolvidos pela padronização (F1).
- **Deep-link mobile**: garantir `target=_blank`/`rel=noopener`; em mobile abre o app do YouTube.

## Não entra
- **Player IFrame/embed** (decisão da usuária: só os dados; tocar é deep-link). Remove o risco do Cenário 2 🟡.
- Autoplay, upload de MP3, Spotify, "Salvar no meu Spotify" (OAuth).
- **Trilha de ambiente** (Epidemic, som de fundo da experiência) — **feature separada**, ver `notas/PLANOS/redesign-musica-ori.md` (Feature 2).
