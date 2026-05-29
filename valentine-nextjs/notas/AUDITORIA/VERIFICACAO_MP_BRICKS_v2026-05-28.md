# Verificação MP Bricks — Card Payment + Status Screen

> **Data:** 2026-05-28  
> **Base:** Documentação oficial Mercado Pago (card-payment-brick + status-screen-brick)  
> **Arquivos auditados:**
> - `app/checkout/_components/MpBrickContainer.tsx`
> - `app/comprovante/_components/StatusScreenBrick.tsx`
> - `app/api/mercadopago/checkout/route.ts`
> - `lib/pagamento/mercadoPagoClient.ts`

---

## 1. Card Payment Brick — Checklist Documentação vs Implementação

| # | Item da docs | Status | Onde está / Falta | Impacto |
|---|-------------|--------|---------------------|---------|
| 1 | `initialization.amount` | ✅ Implementado | `initialization={{ amount, ... }}` | — |
| 2 | `initialization.payer.email` | ✅ Implementado | `payer: { email: payerEmail \|\| '...' }` | — |
| 3 | `initialization.payer.identification` | ⚠️ Parcial | Não pré-preenchemos CPF. Brick exibe campo manual. | UX: usuário digita do zero |
| 4 | `customization.visual.style.customVariables` | ✅ Implementado | Cores AmOri aplicadas (rosa `#C97A8E`, creme `#FAF7F5`, etc.) | — |
| 5 | `customization.visual.texts` | ✅ Implementado | Todos os 11 textos customizados em PT-BR | — |
| 6 | `customization.paymentMethods.maxInstallments` | ✅ Implementado | `maxInstallments: 12` | — |
| 7 | `customization.paymentMethods.minInstallments` | ✅ Implementado | `minInstallments: 1` | — |
| 8 | `customization.paymentMethods.types.excluded` | ❌ **Faltando** | Não configurado. Aceita `credit_card`, `debit_card`, `prepaid_card` por padrão. | **Risco:** `prepaid_card` pode ser incluído sem querermos |
| 9 | `onSubmit` retorna Promise | ⚠️ **A verificar** | `handleSubmit` é `async` mas não retorna Promise explicitamente pro Brick. O Brick espera `return new Promise(...)` ou `async fn`. | Se o fetch falhar antes de `await`, o brick pode não mostrar loading corretamente |
| 10 | `onSubmit` segundo parâmetro `additionalData` | ❌ **Faltando** | Não usamos `(formData, additionalData)`. Perdemos: `bin`, `lastFourDigits`, `cardholderName`. | **Antifraude / logs:** perdemos dados valiosos para rastreamento e análise de risco |
| 11 | `onBinChange` callback | ❌ **Faltando** | Não implementado. Docs: "callback chamado em tempo real sempre que o bin é atualizado". | **Antifraude:** útil para detectar bandeira e validar BIN em tempo real |
| 12 | `onReady` callback | ⚠️ Mínimo | Só faz `console.log`. Docs recomendam "ocultar loadings do site". | UX: se houver loading externo, não estamos removendo |
| 13 | `hideFormTitle` | ❌ **Redundância** | Nosso overlay tem título custom "Cartão de crédito ou débito" + brick mostra `formTitle: 'Pagar com cartão'`. Duplicado visualmente. | UX poluída: 2 títulos |
| 14 | `hidePaymentButton` | ✅ Não aplicável | Queremos o botão nativo. Não precisamos esconder. | — |
| 15 | `update({ amount })` via `useCardPaymentBrick` | ❌ **Faltando** | Usamos `key={amount}` que força **remount completo** do brick (mais lento, perde estado do formulário). | **Performance/UX:** toda vez que muda valor, o usuário perde o que digitou e o brick recria do zero |
| 16 | `window.cardPaymentBrickController.unmount()` | ❌ **CRÍTICO** | Não destruímos a instância ao fechar o overlay. Docs: **"Sempre que o usuário sair da tela, é necessário destruir a instância atual"**. | **Memory leak:** múltiplas instâncias do Brick acumuladas no DOM/MP SDK ao abrir/fechar |
| 17 | `onError` | ✅ Implementado | Propaga erro pro pai via ref. | — |
| 18 | `locale: 'pt-BR'` | ✅ Implementado | — | — |

### 🔴 Problemas CRÍTICOS (corrigir antes de ir pra produção com volume)

#### A. `unmount()` ausente — Memory Leak
**Onde:** `MpBrickContainer.tsx`  
**O que fazer:** Guardar ref do controller e chamar `.unmount()` no cleanup do useEffect ou quando `visible` muda pra `false`.

```typescript
// Pattern recomendado pela docs
const controllerRef = useRef<any>(null)

useEffect(() => {
  return () => {
    controllerRef.current?.unmount?.()
  }
}, [])

// OU no CardPayment, obter controller via ref (mas SDK React não expõe controller diretamente)
// Alternativa: usar o SDK JS puro se precisar de unmount, ou confiar que o SDK React gerencia.
// VERIFICAR: o SDK React (@mercadopago/sdk-react) faz unmount automaticamente no unmount do componente?
```

**Investigar:** Se `@mercadopago/sdk-react` já faz cleanup no `useEffect` return do componente `CardPayment`, então o `unmount` é automático. Se não, é leak real.

#### B. `key={amount}` força remount — perda de estado do formulário
**Onde:** `MpBrickContainer.tsx:133`  
**O que fazer:** Usar `useCardPaymentBrick()` hook para chamar `update({ amount: novoValor })` em vez de `key={amount}`.

```typescript
import { useCardPaymentBrick } from '@mercadopago/sdk-react'

const { update } = useCardPaymentBrick()

// Quando muda o valor:
update({ amount: novoTotal })
```

**Trade-off:** `useCardPaymentBrick` requer que o `CardPayment` seja renderizado no mesmo componente (não pode ser via `dynamic()` com wrapper). Precisa refatorar se quiser usar.

#### C. `additionalData` (bin, lastFourDigits) não capturado
**Onde:** `handleSubmit` em `MpBrickContainer.tsx:57`  
**O que fazer:** Adicionar segundo parâmetro e enviar pro backend ou logar.

```typescript
const handleSubmit = useCallback(async (formData: CardPaymentFormData, additionalData?: unknown) => {
  const { bin, lastFourDigits, cardholderName } = additionalData as Record<string, string> || {}
  // enviar pro backend junto com o pagamento para análise de risco
  // ou logar em ferramenta de antifraude
}, [])
```

---

## 2. Status Screen Brick — Checklist Documentação vs Implementação

| # | Item da docs | Status | Onde está / Falta | Impacto |
|---|-------------|--------|---------------------|---------|
| 1 | `initialization.paymentId` | ✅ Implementado | `initialization={{ paymentId }}` | — |
| 2 | `onReady` | ⚠️ Mínimo | Só `console.log`. | — |
| 3 | `onError` | ✅ Implementado | `console.error` | — |
| 4 | `customization.visual.showExternalReference` | ❌ **Faltando** | Não exibimos `external_reference` (ex: ID do presente) no status screen. | UX: comprador não vê "Pedido #123" no comprovante oficial MP |
| 5 | `customization.backUrls` | ❌ **Faltando** | Não configuramos URLs de retorno. | UX: se pagamento der erro, não há botão "Tentar novamente". Se aprovado, não há botão "Voltar à loja" |
| 6 | `customization.visual.hideTransactionDate` | ❌ **Faltando** | Data da transação aparece no brick. | Não é problema, mas podemos querer ocultar se duplicar com nosso recibo |
| 7 | `customization.visual.hideStatusDetails` | ❌ **Faltando** | Detalhes de processamento aparecem. | Não é problema |
| 8 | `customization.visual.texts.ctaReturnLabel` | ❌ **Faltando** | Texto padrão do botão de retorno. | Podemos customizar para "Voltar ao Espaço AmOri" |
| 9 | `customization.visual.texts.ctaGeneralErrorLabel` | ❌ **Faltando** | Texto padrão do botão em erro. | — |
| 10 | `window.statusScreenBrickController.unmount()` | ❌ **Faltando** | Mesma questão do CardPayment. | Possível memory leak |
| 11 | `locale: 'pt-BR'` | ✅ Implementado | — | — |

### 🟡 Melhorias recomendadas no Status Screen

#### D. `showExternalReference: true`
Mostrar o `external_reference` (ex: `presente.id` ou `pagamento.id`) ajuda o comprador a reconhecer a compra.

#### E. `backUrls` configurados
```typescript
customization: {
  backUrls: {
    return: 'https://app.espacoamori.com/dashboard',
    error: 'https://app.espacoamori.com/checkout',
  },
}
```

**Atenção:** A docs diz "somente serão aceitas URLs do mesmo domínio". Se o brick carrega em `app.espacoamori.com`, as URLs devem ser desse domínio (não do landing). Nosso app Next.js roda no mesmo domínio, então ok.

---

## 3. Backend — Checklist Documentação vs Implementação

| # | Item da docs | Status | Onde está / Falta | Impacto |
|---|-------------|--------|---------------------|---------|
| 1 | `POST /v1/payments` | ✅ Implementado | `lib/pagamento/mercadoPagoClient.ts::createPayment()` | — |
| 2 | Campos mínimos: `token` | ✅ Implementado | Enviado quando cartão | — |
| 3 | Campos mínimos: `transaction_amount` | ✅ Implementado | `transaction_amount: total` | — |
| 4 | Campos mínimos: `installments` | ✅ Implementado | `installments: 1` (hardcoded?) | ⚠️ Verificar se respeita escolha do usuário no brick |
| 5 | Campos mínimos: `payment_method_id` | ✅ Implementado | `payment_method_id: data.brand` | — |
| 6 | Campos mínimos: `payer.email` | ✅ Implementado | `payer: { email, ... }` | — |
| 7 | `X-Idempotency-Key` | ❌ **Faltando** | Docs: **"deverá enviar obrigatoriamente"**. Nosso `mpHeaders()` não inclui. | **Risco de pagamento duplicado:** se usuário der double-click ou houver retry de rede, pode criar 2 pagamentos |
| 8 | `description` | ❌ **Faltando** | Não enviamos. Aparece no extrato do comprador como genérico. | UX: comprador não reconhece a compra no extrato do cartão |
| 9 | `external_reference` | ⚠️ A verificar | Verificar se enviamos. Útil para reconciliação e `showExternalReference` no Status Screen. | Reconciliação / suporte |
| 10 | `issuer_id` | ❌ **Faltando** | O Brick retorna `issuer_id` no `formData`. Não estamos enviando pro MP. | O MP recomenda enviar para melhorar aprovação |
| 11 | 3DS 2.0 | ❌ **Faltando** | Docs recomendam explicitamente. Não implementamos. | **Aprovação:** sem 3DS, taxa de aprovação pode ser menor em cartões suspeitos |
| 12 | Validação de dados antes de enviar | ⚠️ Parcial | Verificamos `token` no frontend, mas no backend não comparamos dados da sessão com o payload. | Segurança: docs recomendam comparar com sessão se houver |

### 🔴 Problemas CRÍTICOS no Backend

#### F. `X-Idempotency-Key` ausente
**Onde:** `lib/pagamento/mercadoPagoClient.ts::mpHeaders()` e `createPayment()`  
**O que fazer:** Gerar UUID v4 no frontend (ou backend) e enviar em todo `POST /v1/payments`.

```typescript
import { nanoid } from 'nanoid'

const idempotencyKey = nanoid() // ou crypto.randomUUID()

const headers = {
  ...mpHeaders(token),
  'X-Idempotency-Key': idempotencyKey,
}
```

**Onde guardar:** O `idempotencyKey` deve ser gerado no início do fluxo de checkout (quando o usuário clica em "Pagar") e reusado em retries. Se gerar um novo a cada retry, não protege contra duplicação.

#### G. `description` ausente
**O que fazer:**
```typescript
body: {
  ...
  description: `Plano AmOri - ${planoLabel} (Presente ${presenteId})`,
}
```

#### H. `installments` hardcoded vs escolha do brick
**Verificar:** Se o usuário escolhe 3x no brick, enviamos `installments: 3` ou `installments: 1`?  
**Onde:** `CheckoutClient.tsx` passa `installments` via `cardData.installments`. Verificar se o backend usa esse valor.

---

## 4. Resumo — Prioridade de Correção

### 🔴 CRÍTICO (fazer antes de produção com pagamento real)

| # | Problema | Arquivo | Esforço |
|---|---------|---------|---------|
| F | `X-Idempotency-Key` ausente no backend | `lib/pagamento/mercadoPagoClient.ts` | Pequeno |
| A | Verificar se SDK React faz `unmount` automático | `MpBrickContainer.tsx` | Investigação rápida |
| B | `key={amount}` perde estado do formulário | `MpBrickContainer.tsx` | Médio (refatorar pra `update()`) |
| C | `additionalData` (bin/last4) não capturado | `MpBrickContainer.tsx` + backend | Pequeno |
| H | `installments` pode estar hardcoded | `lib/pagamento/mercadoPagoClient.ts` | Pequeno |

### 🟡 IMPORTANTE (fazer em breve)

| # | Problema | Arquivo | Esforço |
|---|---------|---------|---------|
| 8 | Excluir `prepaid_card` se não quisermos | `MpBrickContainer.tsx` | 1 linha |
| D | `showExternalReference: true` no Status Screen | `StatusScreenBrick.tsx` | 1 linha |
| E | `backUrls` no Status Screen | `StatusScreenBrick.tsx` | 3 linhas |
| G | `description` no pagamento | `lib/pagamento/mercadoPagoClient.ts` | 1 linha |
| I | `issuer_id` no backend | `lib/pagamento/mercadoPagoClient.ts` | 1 linha |
| 3 | Pré-preencher CPF se tivermos no perfil | `MpBrickContainer.tsx` + `CheckoutClient.tsx` | Médio |

### 🟢 NICE TO HAVE

| # | Problema | Arquivo |
|---|---------|---------|
| 11 | `onBinChange` para antifraude | `MpBrickContainer.tsx` |
| 12 | `onReady` remover loading externo | `MpBrickContainer.tsx` |
| H | 3DS 2.0 | Backend + Frontend |
| 13 | `hideFormTitle` ou remover título custom | `MpBrickContainer.tsx` + CSS |

---

## 5. Snippets prontos para copiar

### 5.1 `X-Idempotency-Key` no backend

```typescript
// lib/pagamento/mercadoPagoClient.ts
import { nanoid } from 'nanoid'

export async function createPayment(
  token: string,
  body: Record<string, unknown>,
  idempotencyKey?: string,
) {
  const key = idempotencyKey || nanoid()
  const res = await fetch('https://api.mercadopago.com/v1/payments', {
    method: 'POST',
    headers: {
      ...mpHeaders(token),
      'X-Idempotency-Key': key,
    },
    body: JSON.stringify(body),
  })
  return res
}
```

### 5.2 `additionalData` no frontend

```typescript
// MpBrickContainer.tsx
const handleSubmit = useCallback(async (formData: CardPaymentFormData, additionalData?: unknown) => {
  const { bin, lastFourDigits, cardholderName } = (additionalData as Record<string, string> || {})
  // ...enviar pro backend junto com cardData
  await onSubmitRef.current?.({
    ...cardData,
    bin,
    lastFourDigits,
    cardholderName,
  })
}, [])
```

### 5.3 `backUrls` no Status Screen

```typescript
// StatusScreenBrick.tsx
<StatusScreen
  initialization={{ paymentId }}
  customization={{
    visual: {
      showExternalReference: true,
    },
    backUrls: {
      return: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard`,
      error: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout`,
    },
  }}
  locale="pt-BR"
/>
```

### 5.4 Excluir `prepaid_card`

```typescript
// MpBrickContainer.tsx - dentro de customization.paymentMethods
paymentMethods: {
  maxInstallments: 12,
  minInstallments: 1,
  types: {
    excluded: ['prepaid_card'],
  },
}
```

---

**Próximo passo recomendado:** Corrigir itens 🔴 CRÍTICOS (F, A, B, C, H) antes de processar pagamentos reais.
