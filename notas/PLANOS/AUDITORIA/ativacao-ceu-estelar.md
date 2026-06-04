# Auditoria — Plano de Ativação do Céu Estelar

> Auditoria do plano `notas/PLANOS/ativacao-ceu-estelar.md` · Data: 2026-05-30

## Veredito
Plano sólido e bem faseado. Mas há **dependências externas e de UX** que precisam ser resolvidas ANTES de codar — principalmente as env keys e onde a geração (lenta/cara) acontece. Risco maior não é o código, é o serviço externo.

## Riscos / correções

| # | Risco | Severidade | Correção |
|---|---|---|---|
| **R1** | **Geração no 1º unlock bloqueia o destinatário**: AstronomyAPI + geocode levam segundos (route tem `maxDuration 30s`). Gerar síncrono antes de montar o ctx faria o destinatário esperar/timeout. | Alta | A geração canônica deve ser **no dashboard pelo criador** (antes de compartilhar). O fallback no unlock, se existir, tem que ser **não-bloqueante** (placeholder + gera em background) ou disparado **no pagamento aprovado** (webhook/cron), não no render. |
| **R2** | **Env `ASTRONOMY_APP_ID/SECRET`**: se nunca foram configuradas em produção, F2 inteiro dá 500 — e pode ser a razão da feature nunca ter sido usada. | Alta | **Verificar as env keys ANTES de tudo.** Se não existem, decidir (configurar/pagar AstronomyAPI) antes de investir nas fases. Bloqueante de fato. |
| **R3** | **Cidade: fallback perpetua o split flat↔jsonb**. O plano faz o gerador ler a flat por fallback — mas aí são 2 lugares (normalize + gerador) com a mesma gambiarra. | Média | Idealmente **consolidar**: wizard passa a gravar `cidade_encontro` no jsonb `metadados_casal` (1 fonte). Aí gerador + normalize + mapa leem o mesmo lugar. Senão, documentar o fallback duplicado. |
| **R4** | **`marco_zero_data` vazio** (criador pulou a data) → `date` indefinido → AstronomyAPI pode falhar ou dar céu errado. | Média | Exigir `marco_zero` pra gerar (ou data default coerente + aviso no dashboard "defina a data pra gerar seu céu"). |
| **R5** | **Custo de regeneração**: o botão "Atualizar meu céu" pode multiplicar chamadas pagas à AstronomyAPI. | Média | Confirmar antes de regerar; ou limitar regenerações por presente. O cache por URL já evita regerar sem pedir. |
| **R6** | **Mudança de shape do `PresenteContext.extras.mapaEstrelas`** quebra o mock `/experiencia/preview` (`page.tsx` monta `{ativo,data}`) e o `toPresenteContext`. | Média | Fazer `starUrl/moonUrl` **opcionais** no tipo, ou atualizar o preview/`toPresenteContext` no mesmo PR. Rodar `tsc` cedo. |
| **R7** | **Gate no gerador (403 sem add-on)** — seguro hoje (sem caller), mas os novos callers (dashboard/unlock) devem só chamar quando `addon_ceu_estelar` ativo, senão erro visível. | Baixa | Callers checam o add-on antes; gerador retorna 403 amigável. |

## Recomendação de ordem
1. **R2 primeiro** (confirmar env keys — pode ser bloqueante total).
2. F1 (contrato/normalize, com R6) — barato e testável isolado.
3. F2 (gate + cidade R3 + R4) — resolver geração confiável.
4. F3/F4 (tela + dashboard) — depende de F1/F2.
5. R1 define o "quando gerar": preferir **dashboard sob demanda**; auto-no-unlock só se não-bloqueante.

## Pendência travada
Confirmar com a usuária: (a) env AstronomyAPI existem? (b) quando gerar? (c) consolidar cidade no jsonb (R3) junto?
