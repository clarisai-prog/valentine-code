# RELATÓRIO DE AUDITORIA — MERCADO PAGO CHECKOUT BRICKS
## Espaço AmOri | Data: 2026-05-28

---

## RESUMO EXECUTIVO

**Status geral:** ⚠️ APROVADO COM RESSALVAS — Não pronto para produção com cartão

| Severidade | Qtd | Resumo |
|---|---|---|
| 🔴 CRÍTICA | 0 | Nenhuma |
| 🟠 ALTA | 2 | UI de cartão inexistente; CPF não coletado |
| 🟡 MÉDIA | 2 | Public key sem uso; polling sem expiração de PIX |
| 🟢 BAIXA | 3 | Assinatura webhook condicional; log expõe token; validação email |
| ℹ️ INFO | 1 | Resquício de nomenclatura PagBank eliminado |

**Veredicto:**
- **PIX:** ✅ Pronto para produção
- **Cartão:** ❌ Bloqueado — UI de tokenização nunca implementada

---

## 1. CONFIGURAÇÃO PAINEL MERCADO PAGO

| Item | Status | Observação |
|---|---|---|
| **Application criada** | ✅ | Inferido pelas credenciais configuradas |
| **Public Key no frontend** | ✅ | `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY` via env |
| **Access Token no backend** | ✅ | `MERCADO_PAGO_ACCESS_TOKEN` — nunca exposto ao frontend |
| **Access Token em código** | ✅ | Apenas via `env.MERCADO_PAGO_ACCESS_TOKEN` — sem hardcode |
| **Modo Sandbox** | ✅ | `.env.local` usa `TEST-` tokens; auto-detectado em `isSandbox` |
| **Webhook URL pública** | ✅ | `${NEXT_PUBLIC_BASE_URL}/api/mercadopago/webhook?source_news=webhooks` |
| **Webhook Secret** | ✅ | `MERCADO_PAGO_WEBHOOK_SECRET` obrigatório em produção |
| **Validação de env em produção** | ✅ | `lib/env.ts` — refines que bloqueiam build sem credenciais |

**Regra de ouro verificada:** Access Token **nunca** aparece em código frontend, logs de resposta ou network tab do cliente. ✅

---

## 2. FRONTEND — INICIALIZAÇÃO E BRICKS

### A. SDK Mercado Pago

```typescript
// package.json
"@mercadopago/sdk-react": "^1.0.7"
```

🟠 **[ALTA]** O SDK está instalado mas **não é usado em nenhum componente**. Nenhum `import` de `@mercadopago/sdk-react` existe no projeto. Isso significa que a tokenização de cartão (CardPaymentBrick) **nunca foi integrada ao frontend**.

A `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY` também é declarada no `.env` mas não consumida em nenhum lugar.

**Impacto:** Pagamento com cartão não funciona — o backend aceita `cardToken` mas o frontend nunca gera um.

---

### B. Card Payment Brick

🟠 **[ALTA] Brick de cartão inexistente**

O `PagamentoDrawer.tsx` só implementa PIX. O payload para cartão está mapeado no backend (`CheckoutBodySchema` aceita `cardToken`, `cardBrand`, `cardType`, `installments`) mas não há UI para capturar esses dados.

**Código necessário para implementar o Brick de cartão:**

```tsx
// app/dashboard/_components/CardPaymentBrick.tsx
'use client'
import { useEffect } from 'react'

interface Props {
  publicKey: string
  amount: number
  onSubmit: (formData: {
    token: string
    payment_method_id: string
    installments: number
    issuer_id: string
    payer: { email: string; identification: { type: string; number: string } }
  }) => void
  onError: (error: unknown) => void
}

export function CardPaymentBrick({ publicKey, amount, onSubmit, onError }: Props) {
  useEffect(() => {
    let controller: { unmount: () => void } | null = null

    async function init() {
      const { MercadoPago } = await import('@mercadopago/sdk-js')
      const mp = new MercadoPago(publicKey, { locale: 'pt-BR' })
      const bricks = mp.bricks()
      controller = await bricks.create('cardPayment', 'card-payment-container', {
        initialization: { amount },
        callbacks: {
          onReady: () => {},
          onError,
          onSubmit: async (data) => onSubmit(data as Parameters<typeof onSubmit>[0]),
        },
        customization: {
          paymentMethods: { maxInstallments: 12 },
          visual: { style: { theme: 'default' } },
        },
      })
    }

    init()
    return () => { controller?.unmount() }
  }, [publicKey, amount, onSubmit, onError])

  return <div id="card-payment-container" />
}
```

---

### C. PIX — Status Screen

O QR code é exibido corretamente via `qrCodeBase64` e o código copia-cola via `qrCode`. ✅

Porém:

🟡 **[MÉDIA] Polling sem tratamento de expiração do PIX**

O PIX do Mercado Pago expira em **30 minutos** por padrão. O polling atual roda por até 5 minutos (60 tentativas × 5s), o que é insuficiente. Pior: se o PIX expirar, o status mudará para `expired`/`cancelled`, mas o polling termina antes e o usuário fica em "Aguardando confirmação..." para sempre.

```typescript
// PagamentoDrawer.tsx — polling atual
let tentativas = 0
const timer = setInterval(async () => {
  tentativas++
  if (tentativas > 60) { clearInterval(timer); return } // ← 5 min apenas
```

**Correção sugerida:**

```typescript
// Aumentar para 360 tentativas (30 min) e tratar expiração:
const TERMINAL = ['approved', 'processed', 'accredited', 'rejected', 'cancelled',
                  'refunded', 'charged_back', 'expired', 'failed']

const timer = setInterval(async () => {
  tentativas++
  if (tentativas > 360) { // 30 minutos
    clearInterval(timer)
    setError('PIX expirado. Gere um novo código.')
    setOrderData(null)
    return
  }
  // ...
  if (TERMINAL.includes(json.paymentStatus)) {
    clearInterval(timer)
    if (!['approved', 'processed', 'accredited'].includes(json.paymentStatus)) {
      setError('Pagamento não confirmado. Tente novamente.')
      setOrderData(null)
    }
  }
}, 5000)
```

---

### D. Segurança Frontend

| Item | Status | Observação |
|---|---|---|
| Access Token no frontend | ✅ | Nunca exposto |
| Dados de cartão em localStorage | ✅ | Nenhum armazenamento de dados de cartão |
| `console.log` de dados sensíveis no frontend | ✅ | Nenhum log de token/cartão no `PagamentoDrawer` |
| Hydration mismatch | ✅ | Drawer é `'use client'`, sem SSR de dados de pagamento |
| `iframe` seguro do MP | ✅ | Quando Brick for implementado, usará shadow DOM do MP |

---

### E. Coerência Visual e UX

| Critério | Status | Observação |
|---|---|---|
| Paleta brand | ✅ | Usa `--wiz-rose`, `--wiz-card`, `--wiz-border` consistentemente |
| Responsividade | ✅ | `sm:max-w-md`, `max-h-[90vh]`, `overflow-y-auto` |
| Loading state | ✅ | Spinner + texto "Gerando PIX..." |
| Erros amigáveis | ✅ | Mensagens em português, sem JSON cru |
| Resumo do pedido | ✅ | Subtotal, desconto, total exibidos |
| Cupom de desconto | ✅ | UI de cupom com validação e feedback |
| Formulário de nome/email | 🟢 | Presente; CPF ausente (ver seção 3) |

🟢 **[BAIXA] Validação de email no frontend**

```typescript
// PagamentoDrawer.tsx linha ~107
if (!customerEmail.trim() || !customerEmail.includes('@')) {
```

A validação frontend aceita `@` isolado como e-mail válido. O backend revalida via Zod `z.string().email()`, então não é vulnerabilidade, mas a UX pode confundir o usuário. Correção simples:

```typescript
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
if (!emailRegex.test(customerEmail.trim())) { ... }
```

---

## 3. BACKEND — CRIAÇÃO DE PAGAMENTO

### A. Endpoint de Checkout

```
POST /api/mercadopago/checkout
```

| Item | Status | Observação |
|---|---|---|
| Access Token via env | ✅ | `env.MERCADO_PAGO_ACCESS_TOKEN` — nunca hardcoded |
| X-Idempotency-Key | ✅ | `pagamento.id` (UUID do banco) enviado no header |
| Valor calculado server-side | ✅ | `PLANO_PRECOS[planoTipo]` — frontend não controla o preço |
| Adição de addons validada | ✅ | `ADDON_PRECOS` e `PLANO_INCLUI_ADDONS` aplicados server-side |
| Valor adulterado seria rejeitado | ✅ | Frontend envia `planoTipo`, não o valor — impossível alterar preço |
| `total > 0` validado | ✅ | `if (total <= 0) throw errors.badRequest(...)` |
| Notification URL | ✅ | `${env.NEXT_PUBLIC_BASE_URL}/api/mercadopago/webhook?source_news=webhooks` |
| Rate limiting | ✅ | `enforceRateLimitDistributed('mp_checkout:{ip}', 10, 60_000)` |
| Registro pré-chamada ao MP | ✅ | Insere em `pagamentos_presentes` antes de chamar a API |
| Resposta de erro tratada | ✅ | `MercadoPagoError` capturado e convertido para `errors.upstream()` |

🟠 **[ALTA] CPF não coletado para pagamento com cartão**

O checkout para cartão (`metodo === 'cartao'`) requer CPF no Brasil para antifraude. O backend aceita `payerCpf` via `payerIdentification.number`, mas o formulário do `PagamentoDrawer` não tem campo de CPF.

```typescript
// checkout/route.ts — o backend já aceita:
...(body.payerIdentification?.number ? { payerCpf: body.payerIdentification.number } : {}),
```

Quando o Brick de cartão for implementado, o formulário deve incluir:

```tsx
<label>
  <span>CPF</span>
  <input
    type="text"
    placeholder="000.000.000-00"
    value={cpf}
    onChange={(e) => setCpf(formatCpf(e.target.value))}
    maxLength={14}
  />
</label>
```

🟢 **[BAIXA] `console.error` pode expor token de cartão em logs**

```typescript
// mercadoPagoClient.ts — linha ~87
console.error('[mercadopago.createOrder] failed', {
  status: res.status,
  body: data,
  requestBody: body, // ← body contém o `token` do cartão
})
```

Em produção, `requestBody` pode incluir o campo `transactions.payments[0].payment_method.token`. O token é de uso único (expira em minutos), mas ainda é uma má prática logar tokens em produção.

**Correção:**

```typescript
// Remover requestBody do log de erro — manter apenas status e mensagem
console.error('[mercadopago.createOrder] failed', {
  status: res.status,
  errorMessage: data.message ?? data.error?.message,
  // requestBody removido intencionalmente
})
```

### B. Endpoint PIX

| Item | Status | Observação |
|---|---|---|
| `payment_method.id === 'pix'` | ✅ | `id: 'pix', type: 'bank_transfer'` |
| QR code extraído | ✅ | `qr_code`, `qr_code_base64`, `ticket_url` retornados |
| `paymentId` retornado | ✅ | `pixPayment?.id` retornado para polling |
| Expiração do PIX | ⚠️ | MP retorna `date_of_expiration` no order mas não armazenamos |

---

## 4. BANCO DE DADOS

### Schema de `pagamentos_presentes`

| Campo | Presente? | Tipo inferido | Conforme? |
|---|---|---|---|
| `id` (UUID) | ✅ | UUID PK | ✅ |
| `presente_id` | ✅ | UUID FK | ✅ |
| `tipo` | ✅ | `'plano'` \| `'addon_jogo'` | ✅ |
| `transacao_id` | ✅ | text (order ID do MP) | ✅ |
| `valor` | ✅ | numeric(10,2) | ✅ |
| `metodo` | ✅ | `'mercadopago_pix'` \| `'mercadopago_cartao'` | ✅ |
| `status` | ✅ | `'pendente'` \| `'aprovado'` \| `'falhou'` | ✅ |
| `gateway_raw` | ✅ | jsonb (resposta completa do MP) | ✅ |
| `cupom_id` | ✅ | UUID FK → cupons | ✅ |
| `valor_desconto` | ✅ | numeric(10,2) | ✅ |
| `created_at` | ✅ | timestamptz | ✅ |
| CPF do comprador | ⚠️ | Não armazenado | Depende do LGPD |

**Deduplicação via `processed_notifications`:**
- Tabela dedicada para registrar `notification_id` processados ✅
- Verificação atômica via RPC ✅

**Idempotência:**
- Pagamento registrado antes de chamar o MP ✅
- `pagamento.id` (UUID) usado como `idempotencyKey` ✅
- RPC impede duplo processamento de webhook para o mesmo `order_id` ✅

**LGPD:**
- CPF não é coletado nem armazenado atualmente (PIX não exige) ✅
- Quando cartão for implementado, CPF passará a ser obrigatório — planejar campo + criptografia ou uso de vault

---

## 5. WEBHOOKS

### Endpoint: `POST /api/mercadopago/webhook`

| Item | Status | Observação |
|---|---|---|
| Retorna `200 OK` imediatamente | ✅ | `jsonOk({ received: true })` em todos os caminhos |
| Consulta o MP antes de processar | ✅ | `getOrder()` / `getPayment()` chamados sempre |
| Não confia no payload bruto | ✅ | Status vem da consulta à API, não do body |
| Trata `order` e `payment` topics | ✅ | `if (topic === 'order') ... else if (topic === 'payment')` |
| PIX: `pending` → `approved` | ✅ | statusMap cobre `accredited` e `approved` |
| Cartão: `rejected` tratado | ✅ | statusMap cobre `rejected`, `cancelled` |
| Deduplicação | ✅ | RPC PostgreSQL `processar_webhook_mp()` |
| Atomicidade | ✅ | Liberação de presente + registro cupom na mesma transação PL/pgSQL |
| Tópicos desconhecidos | ✅ | Retorna `200` sem processar (evita retries do MP) |
| Fallback Orders API → Payments API | ✅ | Lida com `pay_` IDs incompatíveis com `/v1/payments` |

🟢 **[BAIXA] Assinatura validada apenas se header presente**

```typescript
// webhook/route.ts
if (env.MERCADO_PAGO_WEBHOOK_SECRET) {
  const xSignature = req.headers.get('x-signature') ?? ''
  const xRequestId = req.headers.get('x-request-id') ?? ''
  if (xSignature && resourceId) { // ← valida só se header presente
    const valid = validateWebhookSignature(...)
    if (!valid) throw errors.forbidden(...)
  }
}
```

Se o header `x-signature` estiver ausente (notificações de plano, assinatura, ou versão legada do MP), a requisição passa **sem validação**. Em produção, o MP sempre envia `x-signature` para webhooks de ordem/pagamento, então o risco prático é baixo.

**Hardening opcional:**

```typescript
// Em produção, rejeitar webhooks sem assinatura se secret configurado:
if (env.MERCADO_PAGO_WEBHOOK_SECRET && env.NODE_ENV === 'production') {
  if (!xSignature || !xRequestId) {
    log.warn('mercadopago.webhook.missing_signature_headers')
    throw errors.forbidden('Headers de assinatura obrigatórios em produção')
  }
}
```

---

## 6. SEGURANÇA

### A. PCI DSS

| Requisito | Status | Evidência |
|---|---|---|
| Número do cartão nunca toca o servidor | ✅ | Backend recebe apenas `cardToken` do Brick |
| CVV nunca armazenado | ✅ | Sem campo CVV no schema |
| Frontend não chama API do MP diretamente | ✅ | Todo pagamento passa por `/api/mercadopago/checkout` |
| Token de cartão não logado | ⚠️ | `console.error` loga `requestBody` (ver seção 3) |

### B. LGPD

| Requisito | Status | Observação |
|---|---|---|
| CPF coletado apenas se necessário | ✅ | PIX não exige CPF; cartão ainda não implementado |
| Dados pessoais protegidos | ✅ | Email armazenado; CPF não armazenado (ainda) |
| Política de privacidade | ⚠️ | Não auditada neste escopo |

### C. HTTPS e Headers de Segurança

| Item | Status | Observação |
|---|---|---|
| HTTPS forçado | ✅ | Vercel força HTTPS por padrão |
| CSP para SDK do MP | ✅ | `next.config.ts` permite `https://sdk.mercadopago.com` e `https://http2.mlstatic.com` |
| Vercel Functions timeout | ✅ | `vercel.json` — checkout: 15s, webhook: 30s |

### D. Validação de Dados

| Item | Status | Evidência |
|---|---|---|
| Preço calculado server-side | ✅ | `PLANO_PRECOS[planoTipo]` — imutável |
| Adulteração de plano bloqueada | ✅ | Frontend envia `planoTipo` int 1-3; backend busca o preço |
| Addon duplicado bloqueado | ✅ | `PLANO_INCLUI_ADDONS` verifica se addon já incluso no plano |
| Valor zero rejeitado | ✅ | `if (total <= 0) throw errors.badRequest(...)` |
| Idempotência no checkout | ✅ | `pagamento.id` como Idempotency Key |

---

## 7. FLUXO COMPLETO — ANÁLISE DE CENÁRIOS

| Cenário | Implementado? | Status |
|---|---|---|
| **PIX sucesso** | ✅ | QR gerado → polling detecta `approved` → `onPaid()` chamado |
| **PIX expirado (>30min)** | ⚠️ | Polling para após 5min; usuário fica em "aguardando" |
| **PIX pago — webhook chega antes do polling** | ✅ | Webhook atualiza banco; próximo poll detecta via `getOrder()` |
| **Cartão aprovado** | ❌ | UI de Brick de cartão não existe |
| **Cartão recusado** | ❌ | UI de Brick de cartão não existe |
| **Duplo clique no pagar** | ✅ | `loading` state desabilita botão; idempotency key no backend |
| **Valor adulterado no frontend** | ✅ | Backend ignora valor do frontend; usa `PLANO_PRECOS` |
| **Webhook duplicado** | ✅ | RPC `processar_webhook_mp()` retorna `already_processed` |
| **Webhook com assinatura inválida** | ✅ | `errors.forbidden()` → 403 |
| **MP fora do ar no checkout** | ✅ | `MercadoPagoError` → `errors.upstream()` → mensagem amigável |

---

## 8. RECOMENDAÇÕES PRIORITÁRIAS

### 🟠 [ALTA] 1 — Implementar Brick de cartão no frontend

O backend está pronto. Falta o componente `CardPaymentBrick` no `PagamentoDrawer`. Usar `@mercadopago/sdk-js` (não o sdk-react que tem problemas com SSR) via dynamic import.

Arquivos a criar/modificar:
- `app/dashboard/_components/CardPaymentBrick.tsx` — componente do Brick
- `app/dashboard/_components/PagamentoDrawer.tsx` — adicionar tab "Cartão" e campo CPF
- `.env` — confirmar que `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY` está preenchida em produção

### 🟠 [ALTA] 2 — Adicionar campo CPF ao formulário de cartão

Quando o Brick de cartão for implementado, adicionar campo CPF com máscara `000.000.000-00`. Enviar no payload como `payerIdentification: { type: 'CPF', number: cpfSomenteNumeros }`.

### 🟡 [MÉDIA] 3 — Estender polling para 30 minutos e tratar expiração

Ver código de correção na seção 2-C. Mostrar mensagem "PIX expirado" e oferecer botão "Gerar novo PIX".

### 🟡 [MÉDIA] 4 — Remover `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY` do env se não for usar Brick

Se a decisão for **não** implementar cartão, remover a variável para evitar confusão. Se for implementar, confirmar que ela está preenchida no Vercel.

### 🟢 [BAIXA] 5 — Remover `requestBody` do `console.error` em `createOrder`

Ver correção na seção 3-A. Uma linha para remover o campo do log.

### 🟢 [BAIXA] 6 — Rejeitar webhooks sem headers de assinatura em produção

Hardening opcional na seção 5. Baixo risco atual pois o MP sempre envia os headers, mas é uma defesa em profundidade.

### 🟢 [BAIXA] 7 — Melhorar validação de email no frontend

Ver regex na seção 2-E. Mudança de 1 linha.

---

## 9. CHECKLIST FINAL DE CONFORMIDADE

### PIX
- [x] Chave Pix gerada via Orders API v1
- [x] QR code base64 exibido
- [x] Código copia-cola disponível
- [x] Polling de status implementado
- [ ] Polling com duração de 30 minutos e tratamento de expiração
- [x] Webhook processa `approved` e libera presente
- [x] Deduplicação atômica via PostgreSQL RPC
- [x] Assinatura HMAC-SHA256 validada

### Cartão
- [ ] Brick de cartão inicializado com `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY`
- [ ] Token de cartão gerado pelo Brick (nunca pelo backend)
- [ ] CPF coletado no formulário
- [ ] 3DS configurado (**backend já tem** `transaction_security`)
- [ ] `challengeUrl` tratada no frontend (redirect para 3DS challenge)
- [ ] Webhook processa `approved`/`rejected` para cartão

### Segurança Geral
- [x] Access Token nunca exposto ao frontend
- [x] Valor calculado server-side
- [x] Idempotency Key em todos os requests ao MP
- [x] Rate limiting em checkout e webhook
- [x] Webhook consulta MP antes de processar
- [ ] `console.error` sem dados sensíveis

---

## VEREDICTO FINAL

> **PIX: ✅ APROVADO PARA PRODUÇÃO**
>
> **Cartão: ❌ NÃO PRONTO — implementar Brick antes do go-live com cartão**

A integração PIX está robusta, segura e bem arquitetada. O webhook é especialmente sólido (atômico, idempotente, com validação de assinatura). As 2 issues de severidade ALTA bloqueam apenas o cartão, não o PIX.
