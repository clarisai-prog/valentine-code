# Auditoria — Plano de Ativação da Linha do Tempo

> Auditoria do plano `notas/PLANOS/ativacao-linha-do-tempo.md` · Data: 2026-05-30

## Veredito
Plano coerente. É o **maior build** das ativações (toca IA + editor CRUD no dashboard + tela). Os riscos críticos são o **insumo da IA** e o **escopo do editor**. Recomendo fatiar a entrega.

## Riscos / correções

| # | Risco | Sev. | Correção |
|---|---|---|---|
| **R1** | **Provider de IA**: a rota `gerar-linha-do-tempo` usa IA. Confirmar que está configurada em prod (o app tem `@anthropic-ai/sdk` + `ANTHROPIC_API_KEY`). Se a rota usa outro provider/key, validar antes. | Alta | Conferir as env e a chamada de IA da rota ANTES de F1 — bloqueante. |
| **R2** | **IA com insumo pobre**: lê `textos_abertos.como_conheceram` (resolvido c/ fallback flat) **e** `momento_marcante`, que provavelmente **nunca é coletado** → contexto fraco. | Média | F1 deve montar o prompt com tudo que existe (história + marco_zero + nomes + universo). Tratar história curta (entrega ≥4 com datas plausíveis). |
| **R3** | **Datas inventadas pela IA**: sem datas reais no texto, a IA chuta datas entre marco_zero e hoje. | Média | OK porque é **rascunho editável** (premissa da usuária). Deixar claro no editor: "ajuste as datas reais". |
| **R4** | **Editor é a maior peça** (CRUD + reordenar + guarda 4–12). Risco de escopo. | Média | Fatiar: F2a = editar/adicionar/remover (4–12); F2b = reordenar (drag). Entregar F2a primeiro. |
| **R5** | **`etapa-1-5/linha-do-tempo` pode bloquear se `status_ativo`**: se a edição no dashboard ocorre pós-ativação e a rota recusa presentes ativos, o editor quebra. | Alta | **Verificar** a guarda da rota. Se bloqueia ativo, usar uma rota que permita (padrão `/personalizar`, que edita ativo) ou ajustar. |
| **R6** | **"12 ≈ 1 ano" é regra ou moldura?** Se o relacionamento tem >1 ano, os 12 eventos cobrem o quê — só 1 ano, ou a relação inteira com no máx 12 marcos? | Média | **Decidir**: (a) timeline = sempre ~1 ano (1/mês) · (b) máx 12 marcos distribuídos no span real (marco_zero→hoje). Afeta o prompt da IA. |
| **R7** | **Render gated por `length>=4`**: se gerar/sobrar <4, não mostra (correto), mas o criador pode achar que sumiu. | Baixa | Editor avisa "mínimo 4 pra aparecer no presente". |

## Ordem recomendada
1. **R1 + R5 primeiro** (env IA + guarda da rota de save) — bloqueantes.
2. F1 (geração IA, 4–12, insumo correto + R2/R6).
3. F2a (editor básico) → F3 (tela) → F2b (reordenar).
4. Conquistas: replicar o padrão **depois** (não misturar nesta leva).

## Pendência travada (decidir com a usuária)
(1) Quando a IA gera (dashboard sob demanda vs auto). (2) R6: timeline = 1 ano fixo ou span real com máx 12. (3) Conquistas junto ou depois.
