# RELATÓRIO COMPLETO — FLUXO DE CHECKOUT
## Espaço AmOri | Data: 2026-05-28

---

## 1. ARQUITETURA GERAL

O checkout tem **DUAS implementações paralelas** e independentes:

| Implementação | Rota UI | Quando aparece |
|---|---|---|
| **A — Wizard Step 7** | `/criar` | Criando um presente pela primeira vez |
| **B — PagamentoDrawer** | `/dashboard` | Ativando um presente já criado |

Ambas chamam as mesmas APIs de backend, mas têm código frontend completamente diferente.

---

## 2. MAPA DE ARQUIVOS

### Frontend — Implementação A (Wizard)

```
app/criar/page.tsx                              ← Orquestrador; chama initMercadoPago; monta brickApiRef
app/criar/_components/
  MpBrickContainer.tsx                          ← Overlay persistente fora do AnimatePresence
  steps/
    StepPlano.tsx                               ← Step 6: escolha de plano + addons
    StepCheckout.tsx                            ← Step 7: resumo + formulário + pagamento
```

### Frontend — Implementação B (Dashboard)

```
app/dashboard/page.tsx                          ← Lista presentes; abre PagamentoDrawer
app/dashboard/_components/
  PresenteAtelierCard.tsx                       ← Card do presente; botão "Ativar presente"
  PagamentoDrawer.tsx                           ← Drawer completo (PIX + Cartão + Histórico)
  CardPaymentBrick.tsx                          ← Wrapper do CardPayment Brick (novo)
  DashboardPagamentoHistorico.tsx               ← Histórico de tentativas
  DashboardSolicitacaoModal.tsx                 ← Modal cancelamento/reembolso
```

### Backend — APIs

```
app/api/mercadopago/
  checkout/route.ts                             ← POST — cria order no MP + registro no banco
  order/[orderId]/route.ts                      ← GET  — polling de status
  webhook/route.ts                              ← POST — recebe notificações do MP (HMAC)

app/api/cupom/
  validar/route.ts                              ← POST — valida cupom (requer login)

app/api/pagamentos/
  presente/[presenteId]/route.ts                ← GET  — histórico de pagamentos
  [id]/solicitar-acao/route.ts                  ← POST — solicita cancelamento/reembolso

app/api/admin/pagamentos/
  [id]/cancelar/route.ts                        ← POST — admin cancela no MP
  [id]/reembolsar/route.ts                      ← POST — admin reembolsa no MP
  [id]/desativar-presente/route.ts              ← POST — admin desativa presente
  export/route.ts                               ← GET  — CSV de pagamentos

app/comprovante/[id]/page.tsx                   ← Página de recibo (print)
```

### Libs

```
lib/presente/presenteConfig.ts                  ← Preços, limites, addons por plano
lib/presente/presenteRepository.ts             ← CRUD presentes, activatePresente
lib/pagamento/mercadoPagoClient.ts             ← HTTP client do MP (createOrder, getOrder...)
lib/pagamento/cupomService.ts                  ← Lógica de cupons
lib/pagamento/adminPagamentoActions.ts         ← Cancelar/reembolsar (admin)
```

---

## 3. PREÇOS (fonte: `lib/presente/presenteConfig.ts`)

```
Plano 1 — Essencial:    R$ 47
Plano 2 — Universo:     R$ 79   (inclui: Jornada + Céu Estelar)
Plano 3 — Amor Eterno:  R$ 97   (inclui: Jornada + Céu Estelar + Momento Final)

Add-ons avulsos:
  Jornada Jogável:  R$ 19
  Céu Estelar:      R$ 19
  Momento Final:    R$ 27
```

---

## 4. FLUXO DE DADOS — PIX

```
[StepCheckout / PagamentoDrawer]
  ↓ POST /api/mercadopago/checkout
    { presenteId, planoTipo, metodo:'pix', customerName, customerEmail, cupomCodigo? }
  ↓ Backend calcula preço server-side (PLANO_PRECOS)
  ↓ Insere em pagamentos_presentes (status='pendente')
  ↓ Chama MP Orders API: POST /v1/orders
  ↓ Retorna: { orderId, paymentId, qrCode, qrCodeBase64, ticketUrl, total }
[Frontend]
  ↓ Exibe QR code
  ↓ Polling GET /api/mercadopago/order/{orderId} (5s)
  ↓ [Paralelo] Webhook POST /api/mercadopago/webhook
      → RPC processar_webhook_mp()
      → status='aprovado' + presente.status_ativo=true
```

---

## 5. FLUXO DE DADOS — CARTÃO

```
[MpBrickContainer (Wizard) / CardPaymentBrick (Dashboard)]
  ↓ Brick tokeniza cartão → token (nunca toca nosso servidor)
  ↓ onSubmit callback com { token, payment_method_id, installments, payer }
[StepCheckout / PagamentoDrawer]
  ↓ POST /api/mercadopago/checkout
    { presenteId, planoTipo, metodo:'cartao', cardToken, cardBrand, cardType,
      installments, payerEmail, payerIdentification }
  ↓ Backend chama MP Orders API com token + 3DS (on_fraud_risk)
  ↓ Retorna: { orderId, status, challengeUrl? }
[Frontend]
  ↓ Se challengeUrl → redirecionar/iframe 3DS
  ↓ Polling GET /api/mercadopago/order/{orderId}
  ↓ [Paralelo] Webhook confirma
```

---

## 6. 🐛 BUGS ENCONTRADOS

---

### 🔴 BUG 1 — CRÍTICO | Cupom nunca desconta no Wizard

**Arquivo:** `app/criar/_components/steps/StepCheckout.tsx` — linha 132–133

**Problema:** A resposta da API `/api/cupom/validar` retorna `valorDesconto`, mas o código lê `json.desconto` (campo que não existe):

```typescript
// ERRADO — json.desconto é sempre undefined
setDescontoAplicado(json.desconto ?? 0)
setCupomAplicadoMsg(`Cupom aplicado: -R$ ${(json.desconto ?? 0).toFixed(2)}`)
```

**O que acontece:** Cupom válido é aceito, mas o desconto aplicado é sempre R$ 0,00. A mensagem mostra "Cupom aplicado: -R$ 0.00" e o total não muda. O campo correto da resposta é `valorDesconto`.

**Correção:**
```typescript
// CORRETO
setDescontoAplicado(json.valorDesconto ?? 0)
setCupomAplicadoMsg(`Cupom aplicado: -R$ ${(json.valorDesconto ?? 0).toFixed(2)}`)
```

---

### 🔴 BUG 2 — CRÍTICO | Polling não detecta aprovação no Wizard

**Arquivo:** `app/criar/_components/steps/StepCheckout.tsx` — linhas 82–97

**Problema:** O polling atualiza o status mas nunca para o interval ao aprovar, nem notifica o pai da aprovação:

```typescript
// ERRADO — sem clearInterval e sem reação à aprovação
if (json.paymentStatus && json.paymentStatus !== orderData.status) {
  setOrderData((prev) => prev ? { ...prev, status: json.paymentStatus } : null)
  // ← FALTA: clearInterval(timer) + ação de sucesso
}
```

**O que acontece:** Mesmo após pagamento aprovado, o polling continua fazendo requisições até atingir 60 tentativas (5 minutos extras desnecessários). O wizard não exibe nenhuma transição de "sucesso" proativa — o usuário fica em estado limbo.

**Correção:**
```typescript
if (json.paymentStatus && json.paymentStatus !== orderData.status) {
  setOrderData((prev) => prev ? { ...prev, status: json.paymentStatus } : null)
  if (['approved', 'processed', 'accredited'].includes(json.paymentStatus)) {
    clearInterval(timer)
    // disparar ação de sucesso (avançar wizard, etc.)
  } else if (['rejected', 'cancelled', 'failed', 'expired'].includes(json.paymentStatus)) {
    clearInterval(timer)
    setError('Pagamento não aprovado. Tente novamente.')
    setOrderData(null)
  }
}
```

---

### 🟠 BUG 3 — ALTO | PIX no Wizard não exibe QR code próprio

**Arquivo:** `app/criar/_components/steps/StepCheckout.tsx` — linhas 198–203  
**Arquivo:** `app/criar/_components/MpBrickContainer.tsx` — linhas 149–156

**Problema:** Após criar o pagamento PIX, o wizard tenta mostrar o `StatusScreen` Brick do MP com o `paymentId` da Orders API (formato `pay_xxx`). O StatusScreen Brick espera um ID do legacy Payments API (numérico). Se o Brick não aceitar o `pay_xxx`, o PIX fica sem QR exibido.

O `qrCodeBase64` e `qrCode` retornados pelo backend **não são usados em nenhum lugar do StepCheckout**. O PagamentoDrawer usa corretamente os valores base64 diretamente, mas o Wizard não.

**Linha 198:**
```typescript
// Tenta StatusScreen Brick — pode falhar com IDs da Orders API
brickApiRef.current?.setPixPaymentId(json.paymentId)  // pode ser null ou incompatível
```

**Correção:** Exibir o `qrCodeBase64` diretamente na tela quando disponível (como o PagamentoDrawer faz), usando o StatusScreen Brick apenas como complemento.

---

### 🟠 BUG 4 — ALTO | Wizard: cartão abre Brick mas sem validação de email antes

**Arquivo:** `app/criar/_components/steps/StepCheckout.tsx` — linhas 325–346

**Problema:** O botão "Pagar com cartão" verifica o email antes de abrir o Brick:

```typescript
onClick={() => {
  if (!customerEmail.trim()) {
    setError('E-mail é obrigatório')
    return
  }
  brickApiRef.current?.setAmount(total)
  brickApiRef.current?.setVisible(true)
}}
```

Isso funciona, mas o `customerEmail` não é passado para o Brick como `payer.email` inicial. O usuário terá que digitar o email novamente dentro do Brick, gerando dupla digitação.

**Correção:** Passar email para o Brick via uma API de pré-preenchimento ou inicializar o Brick com `initialization: { amount, payer: { email: customerEmail } }`.

---

### 🟡 BUG 5 — MÉDIO | `initMercadoPago` com key undefined em desenvolvimento

**Arquivo:** `app/criar/page.tsx` — linha 28–30

```typescript
if (!mpInitialized && process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY) {
  initMercadoPago(process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY, { locale: 'pt-BR' })
```

Se `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY` não estiver no `.env.local`, o `initMercadoPago` nunca é chamado. O `MpBrickContainer` importa `CardPayment` e `StatusScreen` **estaticamente** — ao tentar renderizar o Brick, o SDK lança erro porque não foi inicializado.

**Resultado visível:** Tela branca/crash na rota `/criar` quando env var está ausente.

---

### 🟡 BUG 6 — MÉDIO | StepCheckout: wizard não tem QR code na própria tela após PIX gerado

**Arquivo:** `app/criar/_components/steps/StepCheckout.tsx`

**Problema:** Após criar o PIX, o wizard abre o `MpBrickContainer` (overlay) com o StatusScreen Brick. Mas se o usuário fechar o overlay (clicando fora), não há como reabri-lo ou ver o QR novamente — os dados de `qrCode` e `qrCodeBase64` retornados pelo backend não são armazenados no state.

**O que acontece:** Usuário fecha o overlay por acidente → perde o QR code → precisa gerar novo.

---

### 🟢 BUG 7 — BAIXO | StepCheckout: handleSubmit usa `additionalData.paymentTypeId`

**Arquivo:** `app/criar/_components/MpBrickContainer.tsx` — linha 73

```typescript
type: additionalData?.paymentTypeId ?? 'credit_card',
```

Na versão atual do `@mercadopago/sdk-react`, o `onSubmit` do CardPayment recebe apenas `formData` (um único parâmetro), sem `additionalData`. O `paymentTypeId` será sempre `undefined`, defaultando para `'credit_card'`. Para débito isso seria incorreto.

---

### 🟢 BUG 8 — BAIXO | Mensagem de erro do cupom usa campo errado

**Arquivo:** `app/criar/_components/steps/StepCheckout.tsx` — linha 129

```typescript
// A resposta de erro da API tem campo 'error' ou 'message', não 'error'
setCupomAplicadoMsg(json.error ?? 'Cupom inválido')
```

A API de cupom inválido retorna `{ valido: false, mensagem: "Cupom inválido" }`. O campo correto é `json.mensagem`, não `json.error`.

```typescript
// CORRETO
setCupomAplicadoMsg(json.mensagem ?? 'Cupom inválido')
```

---

## 7. RESUMO DOS BUGS

| # | Severidade | Arquivo | Bug | Impacto |
|---|---|---|---|---|
| 1 | 🔴 CRÍTICO | StepCheckout.tsx:132 | `json.desconto` → deve ser `json.valorDesconto` | Cupom nunca desconta no wizard |
| 2 | 🔴 CRÍTICO | StepCheckout.tsx:82 | Polling não para ao aprovar + não reage | Wizard fica em limbo após pagamento |
| 3 | 🟠 ALTO | StepCheckout.tsx:198 + MpBrickContainer.tsx:149 | PIX usa StatusScreen com `pay_xxx` incompatível; qrCodeBase64 não exibido | PIX pode não mostrar QR code |
| 4 | 🟠 ALTO | StepCheckout.tsx:329 | Email não pré-preenche o Brick de cartão | UX ruim; dupla digitação |
| 5 | 🟡 MÉDIO | criar/page.tsx:28 | Brick crasha se public key ausente | Tela branca em dev sem env |
| 6 | 🟡 MÉDIO | StepCheckout.tsx | qrCode/qrCodeBase64 não armazenados | PIX perdido ao fechar overlay |
| 7 | 🟢 BAIXO | MpBrickContainer.tsx:73 | `additionalData.paymentTypeId` inexistente no SDK atual | Débito registrado como crédito |
| 8 | 🟢 BAIXO | StepCheckout.tsx:129 | `json.error` → deve ser `json.mensagem` | Mensagem de erro do cupom errada |

---

## 8. O QUE FUNCIONA CORRETAMENTE

| Item | Status |
|---|---|
| Backend: cálculo de preço server-side | ✅ |
| Backend: idempotency key | ✅ |
| Backend: webhook HMAC + RPC atômica | ✅ |
| Backend: cupom server-side | ✅ |
| PagamentoDrawer (dashboard): PIX completo | ✅ |
| PagamentoDrawer (dashboard): CartãoBrick | ✅ (novo) |
| PagamentoDrawer (dashboard): polling 30min | ✅ (corrigido) |
| Admin: cancelar/reembolsar | ✅ |
| Webhook: deduplicação | ✅ |

---

## 9. PRIORIDADE DE CORREÇÃO

```
1. Bug #1 — Cupom (1 linha) → CORRIGIR AGORA
2. Bug #2 — Polling aprovação (5 linhas) → CORRIGIR AGORA
3. Bug #8 — Mensagem erro cupom (1 linha) → CORRIGIR JUNTO
4. Bug #3 — PIX QR code exibição → CORRIGIR (refatorar exibição do QR no wizard)
5. Bug #6 — QR perdido ao fechar overlay → CORRIGIR JUNTO com #3
6. Bug #4 — Email pré-preenchido no Brick → MELHORAR
7. Bug #7 — additionalData.paymentTypeId → BAIXO RISCO
8. Bug #5 — Key ausente → apenas dev, não prod
```
