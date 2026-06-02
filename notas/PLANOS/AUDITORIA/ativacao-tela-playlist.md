# Auditoria — Plano de Ativação da TelaPlaylist (YouTube, só dados)

> Auditoria do plano `notas/PLANOS/ativacao-tela-playlist.md` · Data: 2026-06-01

## Veredito
Desenho **juridicamente limpo** e de risco menor que a versão anterior. Ao usar **só os dados** do YouTube (sem iframe) + **deep-link**, a feature cai no **Cenário 1 (🟢)** — sai o risco do embed (Cenário 2 🟡). O trabalho real concentra-se em **(a)** a server route com cota/cache e **(b)** a padronização de título. F1 (route) é o pré-requisito técnico de tudo.

## Riscos / correções

| # | Risco | Sev. | Correção |
|---|---|---|---|
| **R1** | **Cota YouTube** (`search.list` = 100 unidades; 10k/dia ≈ 100 buscas/dia). Em escala, o wizard estoura. | Alta | **Cache server-side** por query + debounce + pedir aumento de cota. Verificar antes de F2. |
| **R2** | **API key exposta** (furo do protótipo: key no client + fetch direto ao Google). | **Alta** | **Server route `/api/youtube/search`**, key em env server-side; cache+cota no servidor. O client nunca chama o Google direto. Bloqueante p/ F2. |
| **R3** | **Compat de dados**: presentes com `playlist_items.config` no shape antigo (`link_unico`/`manual`). | Média | `flattenPlaylist` tolera os 2 shapes OU backfill. Não quebrar presentes ativos. |
| **R4** | **`motivo`/mensagem é o coração emocional** e hoje some no normalize. | Média | F3: `flattenPlaylist` passa a **manter a mensagem**; `ctx.playlist.items` ganha o campo. |
| **R5** | **Títulos sujos do YouTube** ("Official Video", "VEVO", " - Topic"). | Baixa | Portar a **padronização** do protótipo p/ o servidor (fonte única, testável). |
| **R6** | **Deep-link mobile**: precisa abrir o YouTube (app/web) sem quebrar a experiência. | Baixa | `target=_blank` + `rel=noopener`; testar iOS/Android. Opcional: `watch_videos?video_ids=` p/ "abrir todas". |
| **R7** | **Quota/erro quebra o wizard**: se a busca falha, o usuário não monta a playlist. | Média | Fallback: **colar link do YouTube** manualmente (extrai `youtube_id`). |
| **R8** | **Edição pós-ativação**: a rota `etapa-1-5/playlist` recusa `status_ativo`. | Baixa | Fora de escopo da tela (pendência separada, como na linha do tempo). |

## Ordem recomendada
1. **R1 + R2 antes da F2** — server route com key server-side, cache e guarda de cota. Bloqueantes.
2. F1 (route + padronização) → F2 (wizard) → F3 (persist + normalize, com R3/R4) → F4 (tela + deep-link) → F5 (validação).

## Pendência travada (providenciar com a usuária)
1. **Criar app no Google Cloud + chave YouTube Data API** (`YOUTUBE_API_KEY` em env) e avaliar **aumento de cota** — insumo da F1/F2.
2. Definir o **armazém do cache** server-side (tabela Supabase vs Upstash).
3. (Separado) Trilha de ambiente Epidemic — ver `AUDITORIA/redesign-musica-ori.md`.
