# Auditoria — Plano de Redesign da camada musical do Ori

> Auditoria do plano `notas/PLANOS/redesign-musica-ori.md` · Data: 2026-06-01

## Veredito
Direção correta e **juridicamente fundamentada**. A separação em duas features (playlist do casal via YouTube · trilha de ambiente Epidemic hospedada) é coerente com o guia: a única coisa que toca com **player nosso** é áudio que **possuímos/licenciamos** (Epidemic/IA); a playlist do casal usa **só os dados** do YouTube + **deep-link** (sem embed) → **Cenário 1 (🟢)**, some o risco do embed. Os pontos de atenção reais viram a **cota do YouTube** e a **key server-side** (F2). F1 (Epidemic) é a entrega mais segura e deve vir primeiro.

## Riscos / correções

| # | Risco | Sev. | Correção |
|---|---|---|---|
| **R1** | **Cota YouTube Data API**: `search.list` = 100 unidades; padrão 10k/dia ≈ **100 buscas/dia**. Em escala, a busca do wizard estoura. | Alta | F2: **debounce** + **cache** de buscas; pedir **aumento de cota** ao Google; degradar pra deep-link se a cota acabar. Verificar antes de F2. |
| **R2** | ~~Embed = Cenário 2 (🟡)~~ **Resolvido pela decisão "só dados + deep-link"**: a playlist não toca no site → **Cenário 1 (🟢)**. | Baixa | Manter cláusula ToU por garantia; sem necessidade de iframe/consulta ECAD para a playlist. |
| **R3** | **Compat de dados**: presentes com `playlist_items.config` no shape antigo (`link_unico`/`playlist_pronta`/`manual`). | Média | `flattenPlaylist` tolera os 2 shapes **ou** backfill. Não quebrar presentes já ativos. |
| **R4** | **Signed URL do Storage expira**: se gerada uma vez e cacheada, a trilha para de tocar depois de 1h. | Média | Gerar a signed URL **no loader/unlock a cada acesso** (padrão do mapa-estrelas). Nunca persistir a URL assinada. |
| **R5** | **Licença Epidemic pós-cancelamento**: já-publicado continua válido, mas não baixa **novas** faixas. | Baixa | Planejar o catálogo curado antes (10–20 faixas); manter a assinatura enquanto curar. |
| **R6** | **Storage privado + hotlink**: faixa licenciada não pode virar download público/hotlink de terceiros. | Média | Bucket **privado**, só signed URL com expiração; CORS restrito a `espacoamori.com`. Crédito Epidemic visível. |
| **R7** | **Autoplay mobile**: iOS/Android bloqueiam som sem gesto. (Sem o IFrame, não há mais conflito de dois áudios no site — a playlist toca fora, via deep-link.) | Baixa | Trilha de ambiente em **click-to-play**. |
| **R8** | **Migration nova em `presentes`** (`trilha_ambiente_id`) + regerar db-types. | Baixa | Incluir na F1; aplicar no banco + `supabase gen types`. |
| **R9** | **Quota/erro do YouTube quebra o wizard**: se a busca falha, o usuário não monta a playlist. | Média | Fallback: permitir **colar link do YouTube** manualmente (extrai `youtube_id`) quando a busca não responder. |
| **R10** | **API key exposta no client** (furo do protótipo de referência: key num input + `fetch` direto ao Google no browser). Cota roubável; cache/cota em `localStorage` não protegem o global. | **Alta** | **Server route `/api/youtube/search`** com a key em env server-side; cache + rate-limit no servidor. O client nunca chama o Google direto. Bloqueante p/ F2. |
| **R11** | **Títulos sujos do YouTube** ("Official Video", "VEVO", " - Topic") poluem a playlist. | Baixa | Portar a **padronização de título** do protótipo para o servidor (fonte única, testável). Bom para UX/suporte. |

## Ordem recomendada
1. **F1 (Epidemic)** primeiro — sem dependência externa, sem risco 🟡; resolve R4/R5/R6/R8.
2. **R1 + R10 antes da F2** — server route com a key server-side (R10) + cota/aumento + cache/debounce (R1). Bloqueantes.
3. **F2 (YouTube)** com R2/R3/R7/R9.
4. **F3 (jurídico)** em paralelo — as cláusulas ToU travam o risco R2; pode começar já.

## Pendência travada (decidir / providenciar com a usuária)
1. **Assinar Epidemic Pro** e **curar 10–20 faixas** (insumo da F1 — sem isso a F1 não roda).
2. **Criar app no Google Cloud + chave YouTube Data API** e avaliar **aumento de cota** (insumo da F2).
3. **Consulta ao ECAD** sobre o modelo digital (mitiga R2) — opcional mas recomendado.
4. **Texto das 3 cláusulas ToU** — validar com jurídico (F3).
