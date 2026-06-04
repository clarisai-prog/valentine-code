# Plano de Migração: Payment Brick (Bloco de Pagamento Unificado)

> **Status:** Nota de implantação futura — aguardando redesign do checkout (Wizard v2 Emocional)  
> **Criado:** 2026-05-28  
> **Autor:** Claude Code  
> **Dependências:** [[project_wizard_redesign_v2]]

---

## 1. O que é o Payment Brick?

O **Payment Brick** (`<Payment>` do `@mercadopago/sdk-react`) é o bloco de pagamento **unificado** do Mercado Pago. Ele substitui o `<CardPayment>` atual e permite que o usuário escolha entre **cartão, PIX, boleto, Wallet e outros métodos** em uma única interface inline — sem precisarmos de botões custom de seleção de método.

**Documentação oficial:**  
- SDK React: `node_modules/@mercadopago/sdk-react/esm/bricks/payment/type.d.ts`
- MP Docs: https://www.mercadopago.com/developers/pt/docs/checkout-bricks/payment-brick/default-rendering

---

## 2. Por que migrar?

| Benefício | Descrição |
|-----------|-----------|
| UX unificada | Um formulário só para cartão, PIX, boleto, etc. |
| Auto-detecção | O MP esconde métodos não habilitados na conta automaticamente |
| Menos código frontend | Elimina botões custom de método, overlay modal, e lógica de switch |
| Mobile-otimizado | Layout responsivo nativo do MP |
| Menos manutenção | Um componente só em vez de CardPayment + PIX manual + boleto manual |

---

## 3. Arquivos que serão afetados

```
app/checkout/
├── CheckoutClient.tsx          ← REESCREVER (remove botões de método, brick vira inline)
├── _components/
│   ├── MpBrickContainer.tsx    ← SUBSTITUIR (CardPayment → Payment)
│   └── StatusScreenBrick...    ← mantido (não afeta)

app/comprovante/                ← mantido (não afeta)
app/api/mercadopago/checkout/   ← mantido (backend já suporta /v1/payments)
```

---

## 4. Diferenças arquiteturais (CardPayment vs Payment)

### 4.1 Tipagem do `customization`

No **CardPayment**, `customization` é **opcional** (`?`).  
No **Payment**, `customization` é **obrigatório** (`required`). Esquecer = erro de compilação.

```typescript
// ❌ CardPayment — funciona sem customization
<CardPayment
  initialization={{ amount, payer: { email } }}
  onSubmit={handleSubmit}
/>

// ✅ Payment — customization é required
<Payment
  initialization={{ amount, payer: { email } }}
  customization={{ paymentMethods: { ... } }}  // ← obrigatório!
  onSubmit={handleSubmit}
/>
```

### 4.2 `paymentMethods` — discriminated union rígida

O Payment Brick exige que você declare **explicitamente** quais métodos aceita. A tipagem é uma **union discriminada** — não é um objeto plano com todas as chaves opcionais.

```typescript
// ❌ ERRADO — tipagem não aceita objeto plano
paymentMethods: {
  creditCard: 'all',
  debitCard: 'all',
  ticket: 'all',
  bankTransfer: 'all',
}

// ✅ CERTO — conforme union type do SDK
customization: {
  paymentMethods: {
    creditCard: 'all',
    ticket: 'all',
    // cada método é um tipo separado na union
  },
}
```

### 4.3 `onSubmit` retorna payload diferente

```typescript
// CardPayment → formData.token (string)
// Payment     → IPaymentFormData com paymentType discriminated

interface IPaymentFormData {
  paymentType: 'creditCard' | 'ticket' | 'pix' | 'bank_transfer' | ...
  selectedPaymentMethod: string
  formData: {
    token?: string           // só para cartão
    transaction_amount: number
    payment_method_id: string
    payer: { email, identification }
    // ...mais campos por método
  }
}
```

**Dica:** O backend `/api/mercadopago/checkout` (atualmente em `route.ts`) já usa `POST /v1/payments` e já lida com resposta de PIX (`point_of_interaction`). A única mudança no frontend é **rotear o payload correto**.

### 4.4 Visual — inline, não modal

O Payment Brick **não deve** viver num overlay fullscreen como fazemos hoje com o CardPayment. Ele é projetado para ser **inline** na página de checkout, abaixo do resumo do pedido.

**Decisão de UX a tomar antes de migrar:**  
> Redesenhar a página de checkout para ter o brick como elemento central, não como overlay modal. Isso já está no escopo do [[project_wizard_redesign_v2]].

---

## 5. Passo a passo de migração (quando for implementar)

### Passo 0 — Pré-requisitos
- [ ] Wizard v2 emocional aprovado e em desenvolvimento
- [ ] Backend `/api/mercadopago/checkout` confirmado funcionando com `/v1/payments`
- [ ] `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY` configurado na Vercel

### Passo 1 — Criar componente `PaymentBrickContainer.tsx`

```typescript
'use client'

import { useState, useEffect } from 'react'
import { Payment, initMercadoPago } from '@mercadopago/sdk-react'
import type { TPaymentType } from '@mercadopago/sdk-react/esm/bricks/payment/type'

interface Props {
  amount: number
  payerEmail?: string
  onSubmit: TPaymentType['onSubmit']
  onError?: (err: Error) => void
}

let mpInitialized = false

export default function PaymentBrickContainer({ amount, payerEmail, onSubmit, onError }: Props) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!mpInitialized && process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY) {
      initMercadoPago(process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY, { locale: 'pt-BR' })
      mpInitialized = true
    }
  }, [])

  // Só renderiza quando amount > 0 para evitar "Amount property is required"
  if (amount <= 0) return null

  return (
    <Payment
      key={amount}  // força remount quando valor muda
      initialization={{
        amount,
        payer: {
          email: payerEmail || 'comprador@espacoamori.com',
        },
      }}
      customization={{
        paymentMethods: {
          creditCard: 'all',
          ticket: 'all',      // boleto
          bankTransfer: 'all', // PIX
        },
        visual: {
          style: {
            theme: 'flat',
            customVariables: {
              baseColor: '#C97A8E',
              baseColorFirstVariant: '#D4A5B0',
              baseColorSecondVariant: '#E8C4CE',
              textPrimaryColor: '#2D2D2D',
              textSecondaryColor: '#6B6B6B',
              formBackgroundColor: '#FFFFFF',
              inputBackgroundColor: '#FAF7F5',
              successColor: '#22C55E',
              errorColor: '#EF4444',
              outlinePrimaryColor: '#C97A8E',
              buttonTextColor: '#FFFFFF',
              borderRadiusMedium: '12px',
              fontSizeMedium: '16px',
            },
          },
        },
        enableReviewStep: false, // true só se quiser tela de revisão
      }}
      locale="pt-BR"
      onReady={() => setReady(true)}
      onSubmit={onSubmit}
      onError={(err) => onError?.(new Error(err.message))}
    />
  )
}
```

**⚠️ DICA CRÍTICA:** `customization.paymentMethods` é **required** no tipo `TPaymentType`. Sem ele, o TypeScript vai reclamar em `tsc --noEmit`.

### Passo 2 — Adaptar `CheckoutClient.tsx`

1. **Remover** botões de seleção de método (PIX vs Cartão)
2. **Remover** lógica de polling de PIX (o Payment Brick lida com isso internamente)
3. **Adicionar** o brick inline abaixo do resumo do pedido
4. **Manter** `StatusScreenBrick` na página de comprovante (não muda)

```typescript
// CheckoutClient.tsx — trecho do handler onSubmit
const handlePaymentSubmit = useCallback(async (formData: Parameters<TPaymentType['onSubmit']>[0]) => {
  const { paymentType, formData: payload } = formData

  // Monta body conforme método
  const body: Record<string, unknown> = {
    presenteId: presente.id,
    cupom: cupomCodigo || undefined,
    customerName,
    customerEmail,
    metodo: paymentType, // 'creditCard' | 'pix' | 'ticket' | ...
  }

  if (paymentType === 'creditCard') {
    body.token = payload.token
    body.paymentMethodId = payload.payment_method_id
    body.installments = payload.installments
    body.payer = payload.payer
  } else {
    // PIX / boleto — o backend já sabe criar /v1/payments sem token
    body.payer = payload.payer
    body.transactionAmount = payload.transaction_amount
  }

  const res = await fetch('/api/mercadopago/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Erro no pagamento')

  // Redireciona para comprovante
  router.push(`/comprovante/${data.orderId}`)
}, [presente.id, cupomCodigo, customerName, customerEmail])
```

### Passo 3 — Backend `/api/mercadopago/checkout`

**Provavelmente NÃO precisa mudar.** O backend atual já:
- Aceita `token` opcional (cartão)
- Cria `POST /v1/payments` com ou sem `token`
- Retorna `qrCode`, `ticketUrl`, `paymentId` para PIX
- Retorna `status` e `statusDetail` para todos

**Verifique** se o endpoint lida com `payment_method_id` ausente (PIX/boleto). Se sim, zero mudanças.

### Passo 4 — Testes por método

| Método | Como testar | O que esperar |
|--------|-------------|---------------|
| Cartão | Usar cartão de teste MP (ex: `5031 4332 1540 6351`) | Status `approved`, redireciona comprovante |
| PIX | Selecionar PIX no brick | Exibe QR code nativo do brick + redireciona |
| Boleto | Selecionar boleto | Retorna `ticketUrl`, redireciona para comprovante |

---

## 6. Erros comuns e como evitar

| Erro | Causa | Solução |
|------|-------|---------|
| `customization is required` | Esqueceu `customization` no `<Payment>` | Sempre incluir `customization={{ paymentMethods: {...} }}` |
| `paymentMethods type error` | Usou objeto plano em vez de union discriminada | Ver `TPaymentBrickPaymentMethods` no SDK — cada método é um tipo separado |
| `Amount property is required` | Renderizou `<Payment>` com `amount=0` | Só renderizar quando `amount > 0`, usar `key={amount}` |
| `token undefined` | Enviou PIX sem ajustar o payload no `onSubmit` | Usar `paymentType` para rotear corretamente pro backend |
| Hydration mismatch #418 | Brick modifica DOM antes do React hidratar | Usar `next/dynamic` com `ssr: false` no wrapper |
| Build falha `ssr: false` no Server Component | Importou `dynamic` direto numa Server Component | Criar wrapper client-side separado (mesmo padrão do StatusScreenBrick) |

---

## 7. Cores e tema (para copiar e colar)

Use as mesmas variáveis do Card Payment Brick atual para manter consistência de marca:

```typescript
customVariables: {
  baseColor: '#C97A8E',              // Rosa principal AmOri
  baseColorFirstVariant: '#D4A5B0',  // Rosa claro
  baseColorSecondVariant: '#E8C4CE', // Rosa mais claro
  textPrimaryColor: '#2D2D2D',       // Texto principal
  textSecondaryColor: '#6B6B6B',     // Texto secundário
  formBackgroundColor: '#FFFFFF',    // Fundo do formulário
  inputBackgroundColor: '#FAF7F5',   // Creme dos inputs
  successColor: '#22C55E',           // Verde aprovação
  errorColor: '#EF4444',             // Vermelho erro
  outlinePrimaryColor: '#C97A8E',    // Borda foco
  outlineSecondaryColor: '#D4A5B0',  // Borda secundária
  buttonTextColor: '#FFFFFF',        // Texto do botão
  borderRadiusSmall: '8px',
  borderRadiusMedium: '12px',
  borderRadiusLarge: '16px',
  fontSizeMedium: '16px',
  fontSizeSmall: '14px',
}
```

---

## 8. Referências rápidas

- SDK React types: `node_modules/@mercadopago/sdk-react/esm/bricks/payment/type.d.ts`
- CardPayment atual: `app/checkout/_components/MpBrickContainer.tsx`
- CheckoutClient atual: `app/checkout/CheckoutClient.tsx`
- Backend checkout: `app/api/mercadopago/checkout/route.ts`
- Comprovante (não muda): `app/comprovante/[id]/page.tsx`
- Status Screen (não muda): `app/comprovante/_components/StatusScreenBrick.tsx`

---

## 9. Checklist final (quando for implementar)

- [ ] Wizard v2 checkout aprovado em Figma
- [ ] `PaymentBrickContainer.tsx` criado com tipagem correta
- [ ] `CheckoutClient.tsx` refatorado (botões de método removidos)
- [ ] `onSubmit` rotendo corretamente por `paymentType`
- [ ] Backend testado com cartão de teste MP
- [ ] Backend testado com PIX (sandbox)
- [ ] Backend testado com boleto (sandbox)
- [ ] Status Screen Brick funcionando no comprovante
- [ ] `tsc --noEmit` passando
- [ ] `npm run build` passando
- [ ] Deploy em preview testado antes de prod

---

**Nota:** Não iniciar essa migração antes do redesign do checkout. O Payment Brick exige layout inline que conflita com a UI atual de overlay modal.
