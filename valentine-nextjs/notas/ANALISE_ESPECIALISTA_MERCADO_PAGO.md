# Análise Especialista — Integração Mercado Pago (valentine-nextjs)

> **Data:** 2026-05-28  
> **Modelo:** Orders API v1 (Checkout Transparente) — pagamento one-time  
> **Avaliação geral:** Funcional para o escopo atual, com gaps importantes para uma operação comercial profissional.

---

## 1. FUNCIONALIDADES IMPLEMENTADAS

### 1.1 Backend — API Routes

| Funcionalidade | Arquivo | Status | Detalhes |
|---|---|---|---|
| **Criação de Order** | `app/api/mercadopago/checkout/route.ts` | ✅ Funcional | POST. Suporta PIX e cartão. Aplica cupom via RPC. Usa `X-Idempotency-Key`. Retorna QR code, ticket_url, challenge_url 3DS. |
| **Consulta de Order** | `app/api/mercadopago/order/[orderId]/route.ts` | ✅ Funcional | GET. Consulta status na Orders API v1. Usado pelo frontend para polling. |
| **Webhook (recebimento)** | `app/api/mercadopago/webhook/route.ts` | ✅ Funcional | POST. Valida HMAC-SHA256 (`x-signature`). Deduplica via `processed_notifications` (código 23505). Mapeia status para domínio interno. Libera presente em `aprovado`. Registra uso de cupom. |
| **Listagem admin** | `app/api/admin/pagamentos/route.ts` | ✅ Funcional | GET. Paginação, filtro de status, total aprovado, joins com presente/usuário. |
| **Listagem one-time** | `app/api/admin/pagamentos/one-time/route.ts` | ⚠️ Bug | GET. Idêntica à anterior + filtros de tipo/método. **Filtro `metodo` usa `'pix'\|'cartao'` mas DB guarda `'mercadopago_pix'`\|`'mercadopago_cartao'` → nunca retorna resultados.** |
| **Exportação CSV** | `app/api/admin/pagamentos/export/route.ts` | ✅ Funcional | GET. Exporta pagamentos one-time com joins para presente e usuário. |
| **Listagem webhooks** | `app/api/admin/pagamentos/webhooks/route.ts` | ✅ Funcional | GET. Lista `processed_notifications` paginado. |

### 1.2 Backend — Libs

| Funcionalidade | Arquivo | Status | Detalhes |
|---|---|---|---|
| **Cliente HTTP MP** | `lib/pagamento/mercadoPagoClient.ts` | ✅ Funcional | `createOrder`, `getOrder`, `getPayment`. Trata erros com `MercadoPagoError`. Sem timeout configurado (usa default do Node = 300s). |
| **Validação HMAC webhook** | `lib/pagamento/mercadoPagoClient.ts` | ✅ Funcional | `validateWebhookSignature`. Normaliza `data.id` para lowercase quando de query param alfanumérico. Segue docs oficiais. |
| **Serviço de cupons** | `lib/pagamento/cupomService.ts` | ✅ Funcional | `aplicarCupom` chama RPC PostgreSQL `aplicar_cupom` para atomicidade. `registrarUsoCupom` é **dead code** — nunca chamada. |
| **Config de preços** | `lib/presente/presenteConfig.ts` | ✅ Funcional | Tabela de preços dos planos e addons. |
| **Validação de env** | `lib/env.ts` | ✅ Funcional | Zod schema. `MERCADO_PAGO_ACCESS_TOKEN` e `MERCADO_PAGO_WEBHOOK_SECRET` obrigatórios em produção. |

### 1.3 Frontend — Wizard (Fluxo de Criação)

| Funcionalidade | Arquivo | Status | Detalhes |
|---|---|---|---|
| **Inicialização MP SDK** | `app/criar/page.tsx` | ✅ Funcional | `initMercadoPago` com `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY`. Renderiza StepCheckout via `dynamic(ssr: false)`. |
| **StepCheckout (PIX)** | `app/criar/_components/steps/StepCheckout.tsx` | ✅ Funcional | Resumo do pedido, cupom, QR code base64, ticket_url, polling 5s/60 tentativas, cópia do código PIX. |
| **StepCheckout (Cartão)** | `app/criar/_components/steps/StepCheckout.tsx` | ✅ Funcional | `CardPayment` Brick do `@mercadopago/sdk-react`. Coleta token, brand, type, installments, payer data. |
| **3DS Challenge** | `app/criar/_components/steps/StepCheckout.tsx` | ✅ Funcional | Iframe de challenge + listener `message` para `COMPLETE`. |
| **Polling de status** | `app/criar/_components/steps/StepCheckout.tsx` | ✅ Funcional | 60 tentativas × 5s = 5 minutos. Termina em terminal statuses. |

### 1.4 Frontend — Dashboard

| Funcionalidade | Arquivo | Status | Detalhes |
|---|---|---|---|
| **PagamentoDrawer** | `app/dashboard/_components/PagamentoDrawer.tsx` | ⚠️ Parcial | Apenas PIX. Cupom, polling, comprovante. **Sem cartão, sem 3DS.** |
| **Card Ateliê** | `app/dashboard/_components/PresenteAtelierCard.tsx` | ✅ Funcional | Exibe banner "Ativar" se não pago. Chama PagamentoDrawer. |
| **Comprovante** | `app/comprovante/[id]/page.tsx` | ✅ Funcional | Recibo A4 imprimível. Verifica ownership. |

### 1.5 Admin

| Funcionalidade | Arquivo | Status | Detalhes |
|---|---|---|---|
| **Pagamentos (tabela)** | `app/admin/pagamentos/page.tsx` | ✅ Funcional | Tabela com total receita, filtros status, paginação. |
| **Pagamentos one-time** | `app/admin/pagamentos/one-time/page.tsx` | ⚠️ Bug | Idêntica + filtros tipo/método + cards resumo. **Filtro de método quebrado.** Aba "Assinaturas" é placeholder sem implementação. |
| **Detalhe transação** | `app/admin/pagamentos/transacao/[id]/page.tsx` | ✅ Funcional | Mostra `gateway_raw` JSON. |
| **Webhooks processados** | `app/admin/pagamentos/webhooks/page.tsx` | ✅ Funcional | Lista `processed_notifications`. |
| **Status de integrações** | `app/admin/configuracoes/page.tsx` | ⚠️ Superficial | Mostra bolinha verde se env var existe. **Não testa se token é válido.** |

### 1.6 Testes e Scripts

| Funcionalidade | Arquivo | Status | Detalhes |
|---|---|---|---|
| **Testes unitários checkout** | `__tests__/lib/mercadoPagoCheckout.test.ts` | ✅ Passando | Parsing QR code base64, challenge URL 3DS, formato `external_reference`. |
| **Testes unitários webhook** | `__tests__/lib/mercadoPagoWebhook.test.ts` | ✅ Passando | HMAC validation, status map, lowercase normalization. |
| **Simulação de webhook** | `scripts/simulate-mp-webhook.js` | ✅ Funcional | Script ESM. Envia POST com assinatura HMAC válida. |

---

## 2. FUNCIONALIDADES FALTANTES (Gaps vs. Integração Profissional MP)

### 2.1 Funcionalidades de Pagamento

| Funcionalidade | Severidade | Por que falta |
|---|---|---|
| **Wallet Brick (botão "Pagar com Mercado Pago")** | 🔶 Média | Só existe CardPayment Brick. O Wallet Brick permite pagamento com saldo MP, Mercado Crédito, etc. Aumenta conversão. |
| **Boleto bancário** | 🔶 Média | Apenas PIX e cartão. Boleto é relevante para valores maiores e públicos que não usam PIX. |
| **Checkout Pro (redirecionamento)** | 🔶 Média | Só Checkout Transparente. Checkout Pro é útil para mobile (menos atrito) e como fallback. |
| **Parcelamento com juros** | 🔶 Média | Aceita `installments` no schema, mas não calcula nem exibe juros ao usuário. O total mostrado é sempre sem juros. |
| **MP Point (maquininha / QR presencial)** | 🔵 Baixa | Fora do escopo digital atual, mas é uma funcionalidade do ecossistema MP. |

### 2.2 Funcionalidades Pós-Venda

| Funcionalidade | Severidade | Por que falta |
|---|---|---|
| **Cancelamento de order pendente** | 🔴 Alta | Não há endpoint para cancelar uma order `pending` no MP. Usuário que desistir deixa order fantasma aberta. |
| **Reembolso (refund) via API** | 🔴 Alta | Webhook mapeia `refunded`/`charged_back` para `'falhou'` no pagamento, mas **não desativa o presente**. O usuário continua com acesso mesmo após estorno. |
| **Reconciliação automática (cron)** | 🔶 Média | Não há job que varre pagamentos `pendente` há >X horas e consulta MP para atualizar status. Depende apenas de webhook + polling ativo. |
| **Notificações por e-mail nativas MP** | 🔵 Baixa | Não configurado no corpo da order. O MP pode enviar e-mails de confirmação/rejeição automaticamente se `payer.email` for válido. |

### 2.3 Funcionalidades de Segurança e Infra

| Funcionalidade | Severidade | Por que falta |
|---|---|---|
| **Rate limiting nas rotas MP** | 🔴 Alta | Checkout e webhook não têm `enforceRateLimit`. Risco de brute-force no checkout e flood no webhook. |
| **Atomicidade do webhook** | 🔴 Alta | Deduplicação + liberação de presente + registro de cupom são 3 operações separadas. Sem transação, falha parcial deixa sistema inconsistente. |
| **Timeout nas requisições fetch** | 🔶 Média | `mercadoPagoClient.ts` não usa `AbortController`. Pode travar 300s em caso de indisponibilidade MP. |
| **Retry com backoff no cliente MP** | 🔶 Média | Erros 5xx do MP não são retentados automaticamente. |
| **Health check da integração** | 🔶 Média | Admin mostra bolinha verde se env var existe, mas não testa se token é válido chamando `/v1/users/me`. |
| **CSP restrictivo para MP** | ✅ OK | Já configurado no `next.config.ts` com domínios MP. |

### 2.4 Funcionalidades de Testes

| Funcionalidade | Severidade | Por que falta |
|---|---|---|
| **Testes E2E Playwright (checkout completo)** | 🔴 Alta | Nenhum teste cobre wizard → checkout → polling → liberação. |
| **Teste de carga no webhook** | 🔶 Média | Sem teste de concorrência na deduplicação. |

---

## 3. BUGS E INCONSISTÊNCIAS CONFIRMADOS

| # | Problema | Arquivo(s) | Impacto |
|---|---|---|---|
| 1 | **Filtro admin de método nunca funciona** | `app/admin/pagamentos/one-time/page.tsx:32` | Admin filtra por `'pix'`\|`'cartao'`, mas DB guarda `'mercadopago_pix'`\|`'mercadopago_cartao'`. Query retorna vazio sempre. |
| 2 | **Dashboard só suporta PIX** | `app/dashboard/_components/PagamentoDrawer.tsx` | Usuário que criou presente e volta ao dashboard para pagar só pode usar PIX. Sem cartão, sem 3DS. |
| 3 | **Reembolso não desativa presente** | `app/api/mercadopago/webhook/route.ts` | `refunded`/`charged_back` mapeia para `'falhou'` no pagamento, mas `presentes.status_ativo` continua `true`. |
| 4 | **Fallback email hardcoded em produção** | `app/api/mercadopago/checkout/route.ts:106` | Se `payerEmail` e `customerEmail` faltarem, usa `'comprador@espacoamori.com'`. Dados imprecisos no MP. |
| 5 | **Fallback brand do cartão hardcoded** | `app/api/mercadopago/checkout/route.ts:118` | Se `cardBrand` faltar, força `"master"`. Pode causar rejeição. |
| 6 | **Aba "Assinaturas" é placeholder** | `app/admin/pagamentos/page.tsx` | Link aponta para a mesma página de one-time. Sem tabela, API ou lógica de assinaturas. |
| 7 | **Duplicação de página admin** | `app/admin/pagamentos/page.tsx` + `one-time/page.tsx` | Duas páginas com propósito idêntico. Manutenção duplicada. |
| 8 | **Polling timeout curto (5 min)** | `StepCheckout.tsx:76`, `PagamentoDrawer.tsx:131` | PIX pode levar >5 min para compensar. Usuário precisa refresh manual. |
| 9 | **Dead code: `registrarUsoCupom`** | `lib/pagamento/cupomService.ts:77-95` | Exportada mas nunca chamada. Webhook faz insert inline. |
| 10 | **Sandbox hack exposto** | `app/api/mercadopago/checkout/route.ts:115` | `payerFirstName: 'APRO'` em sandbox para forçar aprovação. Não é bug, mas é um hack de teste em código de produção. |

---

## 4. MAPEAMENTO DE ARQUIVOS POR FUNCIONALIDADE

```
valentine-nextjs/
├── app/api/mercadopago/
│   ├── checkout/route.ts              # Cria order (PIX + cartão + 3DS)
│   ├── order/[orderId]/route.ts       # Consulta status (polling backend)
│   └── webhook/route.ts               # Recebe notificações + libera presente
│
├── app/api/admin/pagamentos/
│   ├── route.ts                       # Listagem paginada + total aprovado
│   ├── one-time/route.ts              # Listagem + filtros (BUG no filtro metodo)
│   ├── export/route.ts                # CSV de pagamentos
│   └── webhooks/route.ts              # Lista processed_notifications
│
├── app/api/user/export/route.ts       # Exporta dados do usuário (inclui pagamentos_presentes)
│
├── app/criar/
│   ├── page.tsx                       # Inicializa MP SDK
│   └── _components/steps/
│       └── StepCheckout.tsx            # Wizard: PIX + cartão + polling + 3DS
│
├── app/dashboard/_components/
│   ├── PagamentoDrawer.tsx            # Dashboard: apenas PIX (polling + cupom)
│   └── PresenteAtelierCard.tsx        # Card que chama drawer
│
├── app/comprovante/[id]/page.tsx      # Recibo A4
│
├── app/admin/pagamentos/
│   ├── page.tsx                       # Tabela one-time + abas (inclui placeholder Assinaturas)
│   ├── one-time/page.tsx              # Tabela one-time + filtros + cards (BUG metodo)
│   ├── transacao/[id]/page.tsx        # Detalhe JSON gateway_raw
│   └── webhooks/page.tsx              # Lista processed_notifications
│
├── app/admin/configuracoes/page.tsx   # Status de integrações (superficial)
│
├── lib/pagamento/
│   ├── mercadoPagoClient.ts           # Client HTTP + HMAC validation
│   ├── cupomService.ts                # Aplica cupom (RPC) + dead code registrarUsoCupom
│   └── subscriptionRepository.ts      # LEGADO PAGBANK — não usado para MP
│
├── lib/presente/presenteConfig.ts     # Tabela de preços planos/addons
├── lib/env.ts                         # Validação env vars MP
├── lib/apiHandler.ts                  # Wrapper withApi (inclui dead code PagBank)
│
├── __tests__/lib/
│   ├── mercadoPagoCheckout.test.ts   # Parsing QR code, 3DS, external_reference
│   └── mercadoPagoWebhook.test.ts     # HMAC, status map, lowercase
│
├── scripts/simulate-mp-webhook.js     # Simula webhook local com HMAC
│
├── next.config.ts                     # CSP com domínios MP
├── vercel.json                        # maxDuration 30s webhook / 15s checkout
└── .env.local                         # Variáveis MP configuradas
```

---

## 5. RESUMO EXECUTIVO

| Aspecto | Nota (0–10) | Justificativa |
|---|---|---|
| **Cobertura de métodos de pagamento** | 6/10 | PIX e cartão funcionam. Falta Wallet Brick, boleto, Checkout Pro. |
| **Robustez do webhook** | 7/10 | HMAC, deduplicação, status map OK. Falta atomicidade e reprocessamento de falhas. |
| **Segurança das rotas** | 5/10 | Sem rate limiting. Token validado em env mas não testado contra API MP. |
| **Experiência do usuário (wizard)** | 9/10 | Completo: PIX, cartão, 3DS, cupom, polling. |
| **Experiência do usuário (dashboard)** | 5/10 | Apenas PIX. Sem cartão, sem 3DS. Inconsistência com wizard. |
| **Admin / relatórios** | 6/10 | Funcional, mas com bug de filtro, página duplicada e placeholder de assinaturas. |
| **Testes automatizados** | 6/10 | Unitários cobrem parsing e HMAC. Faltam E2E do fluxo completo. |
| **Pós-venda (reembolsos, cancelamentos)** | 3/10 | Não desativa presente em reembolso. Não cancela orders pendentes. |
| **Infra (timeout, retry, health check)** | 5/10 | Sem timeout nas requisições MP. Sem retry em 5xx. Health check superficial. |

**Nota geral: 6.2/10** — Funcional para operação atual, mas não pronto para escala comercial sem resolver os 5 itens de severidade **Alta**.

---

## 6. PRIORIDADE DE IMPLEMENTAÇÃO (recomendação)

1. **🔴 Corrigir filtro admin de método** — 1 linha (`'mercadopago_pix'` em vez de `'pix'`)
2. **🔴 Rate limiting** nas rotas `/api/mercadopago/checkout` e `/api/mercadopago/webhook`
3. **🔴 Reembolso desativa presente** — no webhook, quando `refunded`/`charged_back`, setar `status_ativo=false`
4. **🔴 Atomicidade do webhook** — transação Supabase ou idempotência segura de reprocessamento
5. **🔴 Testes E2E Playwright** — wizard → checkout → polling → liberação
6. **🔶 Timeout nas requisições MP** — `AbortController` com 10s no `mercadoPagoClient.ts`
7. **🔶 Dashboard com cartão** — unificar lógica do StepCheckout em hook compartilhado
8. **🔶 Reconciliação automática** — cron ou Vercel Cron que varre `pendente` >30min
9. **🔶 Health check real** — endpoint que chama `/v1/users/me` para validar token
10. **🔵 Wallet Brick** — aumentar conversão permitindo pagamento com saldo MP
