# PENDÊNCIAS — Integração Mercado Pago

> Arquivo gerado em 2026-05-28 para o dev responsável pelas próximas melhorias arquiteturais da integração Mercado Pago no `valentine-nextjs`.

---

## 1. Rate limiting nas rotas `/api/mercadopago/*`

**O que falta**
As rotas abaixo não aplicam nenhuma proteção contra flood ou brute-force:
- `POST /api/mercadopago/checkout` — pode ser bombardeada para gerar orders fantasmas
- `POST /api/mercadopago/webhook` — exposta à internet; sem throttling, um ator malicioso pode saturar o endpoint e, consequentemente, a API do MP (porque consultamos `getOrder` a cada hit)

**Arquivos envolvidos**
- `app/api/mercadopago/checkout/route.ts`
- `app/api/mercadopago/webhook/route.ts`
- `lib/rateLimit.ts` (já existe; basta integrar)

**Sugestão de abordagem**
1. Reutilizar `enforceRateLimit(req, 'mp_checkout', { max: 10, window: 60 })` no checkout (limite por IP).
2. No webhook, usar `enforceRateLimitDistributed` ou um rate-limit mais permissivo (ex: 100 req/min por IP), pois o MP pode reenviar notificações em rajada.
3. Adicionar header `Retry-After` quando bloquear, para o MP respeitar o backoff.

---

## 2. Atomicidade do webhook em transação Supabase

**O que falta**
Hoje o fluxo do webhook faz 3 operações sequenciais sem transação:
1. `processed_notifications.insert` — marca a notificação como recebida
2. `pagamentos_presentes.update` — atualiza status do pagamento
3. `presentes.update` + `cupons_registro.insert` — libera presente e aplica cupom

Se o servidor cair entre (1) e (2), a notificação fica marcada como processada, mas o pagamento nunca é atualizado. Como o MP recebeu HTTP 200 no passo anterior (ou o processo caiu depois), ele não reenviará. Resultado: pagamento preso em status errado e presente não liberado.

**Arquivos envolvidos**
- `app/api/mercadopago/webhook/route.ts` (linhas ~80–160)
- `lib/supabase/admin.ts`

**Sugestão de abordagem**
- Usar RPC Supabase (`supabase.rpc('processar_webhook_mp', {...})`) que execute toda a lógica em uma função PostgreSQL PL/pgSQL, garantindo atomicidade.
- Ou, se manter no Node.js, usar `supabaseAdmin().rpc('begin_transaction')` não é suportado pelo cliente JS. A alternativa viável é:
  - Inserir em `processed_notifications` com `onConflict: 'notification_id'` e não retornar 200 antes de confirmar que o `pagamentos_presentes` foi atualizado.
  - Tornar o webhook idempotente: permitir reprocessamento seguro (verificar se `pagamentos_presentes.status` já está no estado desejado antes de aplicar efeitos colaterais).

---

## 3. Testes E2E Playwright para o fluxo de checkout

**O que falta**
Não existe nenhum teste end-to-end que percorra:
- Wizard de criação → StepCheckout
- Geração de order (PIX ou cartão)
- Polling de status
- Liberação do presente após pagamento

**Arquivos envolvidos**
- `tests/e2e/` (diretório atualmente vazio ou com testes genéricos)
- `app/criar/_components/steps/StepCheckout.tsx`
- `app/dashboard/_components/PagamentoDrawer.tsx`
- `app/api/mercadopago/checkout/route.ts`

**Sugestão de abordagem**
1. Criar `tests/e2e/checkout.spec.ts` com cenários:
   - **Cenário A (PIX no wizard):** preencher wizard, escolher PIX no checkout, interceptar `createOrder`, simular webhook de `approved`, verificar redirecionamento para `/presente/[id]`.
   - **Cenário B (cartão no wizard):** preencher dados do Brick (mock do iframe), interceptar `createOrder`, simular webhook, verificar liberação.
   - **Cenário C (retry no polling):** criar order com status `pending`, verificar que o frontend continua pollando e só libera após `approved`.
2. Usar `route.fulfill()` do Playwright para mockar respostas do MP (evitar chamadas reais à sandbox).
3. Adicionar helper `simulateWebhook(notificationId, status)` que bate no script `simulate-mp-webhook.js` via `execSync` dentro do teste E2E, ou expor um endpoint de teste interno (`/api/test/simulate-mp-webhook`).

---

## Contexto rápido

- A integração Mercado Pago já foi auditada e limpa de resquícios do PagBank/InfinitePay.
- O webhook já valida HMAC-SHA256 (`x-signature`), normaliza `data.id` e deduplica via `processed_notifications` (código `23505`).
- O checkout suporta PIX e cartão via Orders API v1.
- Todos os testes unitários (50/50) passam.

Essas 3 pendências são **intencionalmente deixadas fora do escopo da correção rápida** porque envolvem decisões arquiteturais (rate-limit strategy, transações SQL, infra de testes E2E) que devem ser revisadas antes da implementação.
