# Plano Completo de Implantação — Integração PagBank

> **Projeto:** valentine-nextjs (Espaço AmOri)
> **Data:** 2026-05-27
> **Integração:** PagBank API (Orders + ClubPag Settings + Webhooks)
> **Ambiente de destino:** `https://app.espacoamori.com`

---

## 1. Visão Geral da Integração

### Objetivo
Habilitar pagamentos digitais (PIX e cartão de crédito) para planos de presentes e add-ons, além de permitir a atualização de configurações do programa ClubPag via API.

### Endpoints Principais

| API | Endpoint Base (Sandbox) | Endpoint Base (Produção) | Uso no Projeto |
|---|---|---|---|
| **Orders** | `https://sandbox.api.pagseguro.com/orders` | `https://api.pagseguro.com/orders` | Criar pedidos Pix/cartão |
| **ClubPag Settings** | `https://sandbox.api.pagseguro.com/clubepag/settings` | `https://api.pagseguro.com/clubepag/settings` | Atualizar configurações |
| **Subscriptions** | `https://sandbox.api.pagseguro.com/subscriptions` | `https://api.pagseguro.com/subscriptions` | Planos recorrentes (infra pronta) |
| **Webhooks** | `POST` em nosso endpoint | `POST` em nosso endpoint | Receber notificações |

### Métodos HTTP
- `POST` — Criar pedidos, assinaturas, webhooks
- `PUT` — Atualizar configurações ClubPag
- `GET` — Consultar pedidos, assinaturas

---

## 2. Pré-requisitos

### Conta PagBank
- **Tipo:** Cliente direto (vende em nome próprio)
- **Requisito:** Conta PagBank comercial verificada (CNPJ ou CPF)
- **Sandbox:** Conta de teste em `https://sandbox.pagseguro.com.br`

### Credenciais Necessárias

| Credencial | Origem | Ambiente | Uso |
|---|---|---|---|
| `PAGBANK_TOKEN` | Dashboard PagBank → Integrações → Token | Sandbox/Prod | Bearer token em todas as chamadas |
| `PAGBANK_WEBHOOK_SECRET` | Dashboard PagBank → Webhooks | Prod | Validar assinatura HMAC-SHA256 |
| `client_id` | API Connect (se plataforma) | Sandbox/Prod | OAuth2 (não usado no projeto atual) |
| `client_secret` | API Connect (se plataforma) | Sandbox/Prod | OAuth2 (não usado no projeto atual) |

### Dependências
- `@upstash/redis` e `@upstash/ratelimit` (já instalados)
- `resend` (já instalado — e-mails transacionais)

---

## 3. Configuração do Ambiente

### 3.1 Sandbox

```
Base URL Orders:     https://sandbox.api.pagseguro.com
Base URL Transfer:   https://secure.sandbox.api.pagseguro.com
Dashboard:           https://sandbox.pagseguro.com.br
```

**Cartões de Teste:**

| Bandeira | Número | CVV | Validade | Resultado |
|---|---|---|---|---|
| Visa (sucesso) | `4539620659922097` | `123` | `12/2026` | `PAID` |
| Visa (falha) | `4929291898380766` | `123` | `12/2026` | `DECLINED` |
| Mastercard (sucesso) | `5240082975622454` | `123` | `12/2026` | `PAID` |
| Mastercard (falha) | `5530062640663264` | `123` | `12/2026` | `DECLINED` |
| Amex (sucesso) | `345817690311361` | `1234` | `12/2026` | `PAID` |
| Amex (falha) | `372938001199778` | `1234` | `12/2026` | `DECLINED` |
| Elo (sucesso) | `4514161122113757` | `123` | `12/2026` | `PAID` |
| Elo (falha) | `4389350446134811` | `123` | `12/2026` | `DECLINED` |
| Hiper (sucesso) | `6062828598919021` | `123` | `12/2026` | `PAID` |
| Hiper (falha) | `6062822916014409` | `123` | `12/2026` | `DECLINED` |

**PIX em Sandbox:**
- Gera QR Code real (mas não processa pagamento real).
- Use o endpoint de simulação de pagamento ou aguarde webhook de teste.

### 3.2 Produção

```
Base URL Orders:     https://api.pagseguro.com
Base URL Transfer:   https://secure.api.pagseguro.com
Dashboard:           https://pagseguro.com.br
```

**Antes de ativar produção:**
1. Homologação obrigatória enviada à PagBank (SLA: 4 dias úteis)
2. Certificado digital configurado (se exigido)
3. Webhook URL apontando para domínio oficial
4. `PAGBANK_WEBHOOK_SECRET` configurado

---

## 4. Autenticação

### Modelo Atual (Cliente Direto)
O projeto usa **Bearer Token** simples (campo `Authorization: Bearer <PAGBANK_TOKEN>`), obtido diretamente no dashboard PagBank.

### OAuth2 (API Connect) — Não Usado Atualmente
Se futuramente o projeto virar plataforma/marketplace:

1. **Solicitar autorização:**
   ```
   GET https://connect.pagseguro.uol.com.br/oauth2/authorize?
     client_id={client_id}
     &redirect_uri={redirect_uri}
     &scope=payments.read+payments.create
     &response_type=code
   ```

2. **Trocar código por token:**
   ```
   POST https://connect.pagseguro.uol.com.br/oauth2/token
   Body: grant_type=authorization_code&code={code}&redirect_uri={uri}
   ```

3. **Renovar token:**
   ```
   POST https://connect.pagseguro.uol.com.br/oauth2/token
   Body: grant_type=refresh_token&refresh_token={refresh}
   ```

**Escopos disponíveis:** `payments.read`, `payments.create`, `payments.refund`, `accounts.read`

---

## 5. Implementação Técnica

### 5.1 Estrutura de Arquivos (existente)

```
lib/pagamento/
  pagbankClient.ts          ← Cliente server-only da API
app/api/pagbank/
  checkout/route.ts         ← Cria pedido Pix/cartão
  webhook/route.ts          ← Recebe notificações PagBank
  order/[id]/route.ts       ← Polling de status
  addon-jogo/route.ts       ← Add-on específico
  subscription/route.ts     ← Lista planos/assinaturas
scripts/
  pagbank-setup.ts          ← CLI para criar planos recorrentes
supabase/migrations/
  003_pagbank.sql           ← Tabelas plans/subscriptions/pagamentos
```

### 5.2 Variáveis de Ambiente

Adicione ao `.env.local`:

```env
# ─── PagBank ──────────────────────────────────────────────
# Token de autenticação (obtido no dashboard PagBank)
PAGBANK_TOKEN=seu-token-aqui

# Secret para validar assinatura de webhooks (obrigatório em produção)
PAGBANK_WEBHOOK_SECRET=seu-secret-aqui

# Força sandbox mesmo em produção (útil para testes)
# PAGBANK_ENV=sandbox

# URL base do app (usada para montar webhook URL)
NEXT_PUBLIC_BASE_URL=https://app.espacoamori.com
```

**Validação em `lib/env.ts`:**
- Se `NODE_ENV === 'production'` e `PAGBANK_TOKEN` existe → `PAGBANK_WEBHOOK_SECRET` é obrigatória.

### 5.3 Cliente API (`lib/pagamento/pagbankClient.ts`)

Já implementado. Pontos-chave:

```typescript
// Sandbox vs Produção
const BASE_URL =
  process.env.PAGBANK_ENV === 'sandbox' || process.env.NODE_ENV !== 'production'
    ? 'https://sandbox.api.pagseguro.com'
    : 'https://api.pagseguro.com'

// Headers em todas as requisições
{
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken()}`,
}
```

**Funções exportadas:**
- `getOrder(orderId)` — Consulta pedido
- `createPixOrder(params)` — Cria pedido PIX
- `createCardOrder(params)` — Cria pedido cartão (requer `cardId` tokenizado)
- `createSubscription(params)` — Cria assinatura recorrente
- `getSubscription(id)` / `cancelSubscription(id)` — Gerenciar assinaturas
- `extractPixQrCode(order)` — Extrai QR Code do pedido
- `isOrderPaid(order)` — Verifica se pedido está pago

### 5.4 Endpoint de Atualizar Configurações (ClubPag)

Novo serviço a ser criado:

```typescript
// lib/pagamento/pagbankConfig.ts
import 'server-only'

const BASE_URL =
  process.env.PAGBANK_ENV === 'sandbox' || process.env.NODE_ENV !== 'production'
    ? 'https://sandbox.api.pagseguro.com'
    : 'https://api.pagseguro.com'

export async function updateClubPagSettings(settings: ClubPagSettings): Promise<void> {
  const res = await fetch(`${BASE_URL}/clubepag/settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.PAGBANK_TOKEN}`,
      'X-API-VERSION': '1.0',
    },
    body: JSON.stringify({ settings }),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`PagBank config update failed: ${res.status} ${body}`)
  }
}

export interface ClubPagSettings {
  // Campos conforme documentação oficial
  // Nota: documentação não detalha propriedades internas do objeto settings
  // Implementar após confirmação dos campos com PagBank
  [key: string]: unknown
}
```

**Rota API:**

```typescript
// app/api/pagbank/config/route.ts
import { withApi, jsonOk } from '@/lib/apiHandler'
import { updateClubPagSettings } from '@/lib/pagamento/pagbankConfig'
import { errors } from '@/lib/errors'

export const PUT = withApi('pagbank.config', async (req) => {
  const body = await req.json()
  // Validação Zod do body
  await updateClubPagSettings(body.settings)
  return jsonOk({ updated: true })
})
```

### 5.5 Schema de Configurações

> ⚠️ **Pendente de confirmação:** A documentação oficial do endpoint `PUT /clubepag/settings` não detalha as propriedades internas do objeto `settings`. Recomenda-se:
> 1. Consultar suporte PagBank para obter schema completo
> 2. Ou fazer `GET /clubepag/settings` primeiro para inferir campos

---

## 6. Testes

### 6.1 Cenários de Teste Obrigatórios

| # | Cenário | Como Testar |
|---|---|---|
| 1 | Criar pedido Pix | `POST /api/pagbank/checkout` com `metodo: 'pix'` |
| 2 | Criar pedido cartão | Requer tokenização PagBank.js frontend → `POST /api/pagbank/checkout` com `cardId` |
| 3 | Receber webhook PAID | Simular POST PagBank para `/api/pagbank/webhook` com payload de order paga |
| 4 | Receber webhook DECLINED | Simular POST com charge `DECLINED` → verificar status atualizado para `falhou` |
| 5 | Idempotência de webhook | Enviar mesmo `notification_id` 2× → segunda deve ser ignorada |
| 6 | Webhook sem assinatura | POST sem header `x-pagbank-signature` → deve retornar 401 |
| 7 | Webhook com assinatura inválida | POST com signature errada → deve retornar 401 |
| 8 | Atualizar configurações ClubPag | `PUT /api/pagbank/config` com objeto settings válido |
| 9 | Configurações com token inválido | Enviar request com token errado → deve retornar 401 |
| 10 | Polling de status Pix | `GET /api/pagbank/order/{id}` após criação → deve retornar status pendente |

### 6.2 Dados de Teste

**Checkout Pix:**
```json
{
  "presenteId": "uuid-do-presente",
  "planoTipo": 2,
  "metodo": "pix",
  "taxId": "12345678909"
}
```

**Webhook Order Paid:**
```json
{
  "id": "ORDE_XXXXXXXXXXXX",
  "reference_id": "ref-do-pedido",
  "type": "ORDER"
}
```

---

## 7. Homologação

### Checklist PagBank

- [ ] Conta PagBank verificada (CNPJ/CPF e dados bancários)
- [ ] Integração testada em Sandbox (mínimo 10 transações)
- [ ] Logs de request/response salvos (formato curl + headers + body)
- [ ] Webhook configurado e testado
- [ ] Fluxo de erro testado (cartão recusado, timeout, retry)
- [ ] Política de privacidade e termos de uso publicados
- [ ] Dados do responsável técnico cadastrados

### Processo
1. Acesse: https://pagseguro.com.br/homologação (ou canal do vendedor)
2. Envie logs de sandbox para `integracoes@pagseguro.com.br`
3. Aguarde aprovação (SLA: 4 dias úteis)
4. Receba liberação para produção

---

## 8. Segurança

### Ficha de Segurança

| Item | Status | Medida |
|---|---|---|
| Token armazenado | ✅ Server-only | `lib/pagamento/pagbankClient.ts` usa `process.env` |
| Webhook validado | ✅ HMAC-SHA256 | `verifyPagBankSignature` em `webhook/route.ts` |
| Dados de cartão | ✅ Nunca tocam nosso servidor | `rejectRawCard` em `checkout/route.ts` |
| Rate limit | ✅ Redis distribuído | `enforceRateLimitDistributed` em rotas de checkout |
| Idempotência | ✅ ON CONFLICT | `processed_notifications` em webhook |
| TLS | ✅ Obrigatório | Todas as chamadas usam HTTPS |

### PCI DSS
- **Scope:** Nível 4 (menos de 20k transações Visa/Mastercard por ano)
- **Responsabilidade:** Como não processamos dados raw de cartão (tokenização no browser), o escopo é reduzido.
- **Requisito:** Manter política de segurança documentada.

---

## 9. Webhooks e Notificações

### Configuração no Dashboard PagBank

**URL:** `https://app.espacoamori.com/api/pagbank/webhook`

**Eventos recomendados:**
- `CHARGE_PAID` — Pagamento confirmado
- `CHARGE_DECLINED` — Pagamento recusado
- `CHARGE_CANCELED` — Pagamento cancelado

**Headers enviados pelo PagBank:**
- `x-pagbank-signature` — HMAC-SHA256 do body (validado no nosso servidor)
- `x-product-origin` — `ORDER` ou `CHECKOUT`
- `x-product-id` — ID do pedido (ex: `ORDE_XXXXXXXXXXXX`)

**Validação no servidor (`app/api/pagbank/webhook/route.ts`):**
```typescript
async function verifyPagBankSignature(req: NextRequest, rawBody: string): Promise<boolean> {
  const secret = process.env.PAGBANK_WEBHOOK_SECRET
  if (!secret) return process.env.NODE_ENV !== 'production'
  const signature = req.headers.get('x-pagbank-signature') ?? req.headers.get('x-signature')
  if (!signature) return false
  // Comparação em tempo constante via crypto.subtle.sign('HMAC', key, body)
}
```

---

## 10. Monitoramento e Observabilidade

### Logs
- Todos os eventos de pagamento logam via `logger.child({ route: 'pagbank/webhook' })`
- Estrutura: `{ event, orderId, presenteId, status, amount }`

### Métricas
| Métrica | Fonte | Alerta |
|---|---|---|
| Taxa de webhook 500 | Vercel Logs | >5% em 1h |
| Tempo médio de checkout | `withApi` tracing | >5s |
| Pagamentos pendentes >24h | Supabase query | >10 |
| Chargebacks | PagBank Dashboard | Qualquer |

### Dashboard
- PagBank Dashboard nativo (transações, chargebacks, conciliação)
- Vercel Analytics (latência, erros 5xx)
- Sentry (se configurado `SENTRY_DSN`)

---

## 11. Plano de Rollback

### Procedimento de Emergência
1. **Desativar webhook:** No dashboard PagBank, remover URL de notificação
2. **Reverter envs:** No Vercel Dashboard, restaurar versão anterior das envs (`PAGBANK_TOKEN`, etc.)
3. **Rollback de código:** Usar "Instant Rollback" no Vercel (deploy anterior)
4. **Notificar clientes:** Se houver transações pendentes, enviar comunicação manual

### Backup de Configurações
- `.env.local` nunca deve ser commitado (já está no `.gitignore`)
- Variáveis de ambiente no Vercel têm histórico de alterações

---

## 12. Cronograma de Implantação

| Fase | Atividade | Duração | Responsável |
|---|---|---:|---|
| 1 | Criar conta Sandbox + obter token | 30 min | Dev |
| 2 | Configurar `.env.local` e testar checkout Pix | 1h | Dev |
| 3 | Testar webhook com ngrok/simulador | 1h | Dev |
| 4 | Implementar endpoint ClubPag Settings | 2h | Dev |
| 5 | Testes unitários e integração | 2h | QA/Dev |
| 6 | Preparar logs para homologação | 1h | Dev |
| 7 | Enviar homologação PagBank | — | Dev |
| 8 | Aguardar aprovação (4 dias úteis) | 4 dias | PagBank |
| 9 | Configurar produção (token + webhook secret) | 30 min | DevOps |
| 10 | Deploy em produção | 15 min | DevOps |
| 11 | Monitoramento pós-deploy | 1 semana | Todo time |

---

## 13. Riscos e Mitigação

| Risco | Impacto | Probabilidade | Mitigação |
|---|---|---:|---|
| PagBank API indisponível | Alto | Baixa | Retry com backoff; timeout 30s no webhook |
| Webhook duplicado | Médio | Média | Tabela `processed_notifications` com ON CONFLICT |
| Token expirado/revogado | Alto | Baixa | Monitoramento diário de falhas 401 |
| Assinatura de webhook inválida | Alto | Baixa | Logar e rejeitar; alertar em 401 massivo |
| Cartão não tokenizado | Médio | Alta | Desabilitar botão de cartão até implementar PagBank.js |
| Homologação reprovada | Alto | Média | Seguir checklist rigorosamente; testar tudo em sandbox |

---

## 14. Checklist Final de Implantação

```markdown
### Pré-deploy (Sandbox)
- [ ] Conta PagBank Sandbox criada
- [ ] `PAGBANK_TOKEN` obtido e testado
- [ ] `POST /api/pagbank/checkout` cria order Pix com sucesso
- [ ] QR Code é gerado e retornado ao frontend
- [ ] Webhook simulado ativa presente no banco
- [ ] E-mail E1 é enviado após ativação
- [ ] Idempotência de webhook testada (mesmo ID 2×)
- [ ] Rate limit de checkout funciona (4 requests bloqueiam)

### Homologação
- [ ] Logs de request/response salvos (mínimo 10 transações)
- [ ] Fluxo de erro documentado (cartão recusado, timeout)
- [ ] Webhook testado com signature válida e inválida
- [ ] Política de privacidade publicada em `/privacy`
- [ ] Termos de serviço publicados em `/terms`
- [ ] E-mail de contato configurado: `privacidade@espacoamori.com.br`
- [ ] Logs enviados para PagBank

### Produção
- [ ] Conta PagBank Produção verificada
- [ ] `PAGBANK_TOKEN` de produção configurado no Vercel
- [ ] `PAGBANK_WEBHOOK_SECRET` configurado no Vercel
- [ ] `NEXT_PUBLIC_BASE_URL=https://app.espacoamori.com` no Vercel
- [ ] Webhook URL registrado no dashboard PagBank
- [ ] Eventos `CHARGE_PAID`, `CHARGE_DECLINED` ativados
- [ ] Deploy realizado com sucesso
- [ ] Teste de compra real (PIX) concluído
- [ ] Teste de webhook em produção concluído
- [ ] Monitoramento ativo (Sentry/Vercel Logs)
```

---

## 15. Documentação Oficial

- [Developer PagBank](https://developer.pagbank.com.br)
- [Primeiros Passos](https://developer.pagbank.com.br/reference/primeiros-passos)
- [Ambientes](https://developer.pagbank.com.br/reference/ambientes-disponiveis)
- [Token de Autenticação](https://developer.pagbank.com.br/reference/token-de-autenticacao)
- [API Connect](https://developer.pagbank.com.br/reference/introducao-connect)
- [Webhooks](https://developer.pagbank.com.br/reference/webhooks)
- [Cartões de Teste](https://developer.pagbank.com.br/reference/cartoes-de-teste)

---

## Notas do Projeto

### Estado Atual (2026-05-27)
- ✅ Cliente `pagbankClient.ts` implementado
- ✅ Webhook com idempotência (`processed_notifications`)
- ✅ Checkout Pix funcional
- ✅ Polling de status implementado
- ✅ Rate limit distribuído (Redis/Upstash)
- ⚠️ Cartão tokenizado não implementado (TODO no `StepCheckout.tsx`)
- ⚠️ Assinaturas recorrentes não expostas no checkout
- ⚠️ Email de confirmação de add-on não implementado

### Próximos Passos Após Este Plano
1. Implementar tokenização PagBank.js no frontend (para habilitar cartão)
2. Decidir se planos recorrentes (Pro Mensal/Anual) serão oferecidos
3. Implementar e-mail de confirmação de add-on jogo
