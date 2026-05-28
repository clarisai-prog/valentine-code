# Plano de Implementação Frontend — Admin Controle de Pagamentos + Dashboard Solicitações

> **Skill:** /frontend (Next.js 15, React 19, Tailwind, Framer Motion)  
> **Data:** 2026-05-28  
> **Escopo:** UI admin (ações de cancelar/reembolsar/desativar) + UI dashboard (histórico + solicitações)  
> **Padrão visual:** Admin dark mode (`bg-gray-950 text-white` com `white/5` `white/10` cards)

---

## 1. ARQUITETURA DE COMPONENTES

### 1.1 Componentes Admin (novos)

| Componente | Path | Descrição |
|---|---|---|
| `AdminPagamentoActions` | `components/admin/AdminPagamentoActions.tsx` | Botões Cancelar/Reembolsar/Desativar na lista e no detalhe |
| `AdminPagamentoStatusBadge` | `components/admin/AdminPagamentoStatusBadge.tsx` | Badge de status com cores (pendente=amarelo, aprovado=verde, falhou=vermelho) |
| `AdminGatewayRawCard` | `components/admin/AdminGatewayRawCard.tsx` | Interpreta `gateway_raw` em cards legíveis |
| `AdminConfirmModal` | `components/admin/AdminConfirmModal.tsx` | Modal de confirmação para ações perigosas (cancelar/reembolsar/desativar) |
| `AdminSolicitacoesList` | `components/admin/AdminSolicitacoesList.tsx` | Lista de solicitações de usuários pendentes |
| `AdminWebhookRow` | `components/admin/AdminWebhookRow.tsx` | Linha da tabela de webhooks enriquecida |

### 1.2 Pages Admin (modificar)

| Page | Path | O que muda |
|---|---|---|
| `AdminPagamentosOneTime` | `app/admin/pagamentos/one-time/page.tsx` | Adicionar coluna "Ações" com `AdminPagamentoActions`. Corrigir filtro método (`mercadopago_pix`/`mercadopago_cartao`). Adicionar card de "Ações pendentes". |
| `AdminTransacaoDetail` | `app/admin/pagamentos/transacao/[id]/page.tsx` | Substituir JSON cru por `AdminGatewayRawCard`. Adicionar `AdminPagamentoActions`. Adicionar link para presente. |
| `AdminPagamentosWebhooks` | `app/admin/pagamentos/webhooks/page.tsx` | Adicionar colunas topic, resource_id, result, status. Criar `AdminWebhookRow`. |
| `AdminSolicitacoes` | `app/admin/pagamentos/solicitacoes/page.tsx` | **NOVA PÁGINA** — lista de solicitações de usuários com botão resolver. |

### 1.3 Componentes Dashboard (novos)

| Componente | Path | Descrição |
|---|---|---|
| `DashboardPagamentoHistorico` | `app/dashboard/_components/DashboardPagamentoHistorico.tsx` | Lista de tentativas de pagamento do presente |
| `DashboardSolicitacaoModal` | `app/dashboard/_components/DashboardSolicitacaoModal.tsx` | Modal para solicitar cancelamento/reembolso |
| `DashboardPagamentoStatus` | `app/dashboard/_components/DashboardPagamentoStatus.tsx` | Badge de status do pagamento com ações disponíveis |

### 1.4 Pages Dashboard (modificar)

| Page | Path | O que muda |
|---|---|---|
| `PagamentoDrawer` | `app/dashboard/_components/PagamentoDrawer.tsx` | Adicionar aba "Histórico" com `DashboardPagamentoHistorico`. Adicionar aba "Solicitações". |
| `PresenteAtelierCard` | `app/dashboard/_components/PresenteAtelierCard.tsx` | Mostrar status do pagamento abaixo do banner "Ativar". Mostrar comprovante/link de solicitação. |

---

## 2. DETALHE DOS COMPONENTES

### 2.1 `AdminPagamentoActions`

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  pagamentoId: string
  status: 'pendente' | 'aprovado' | 'falhou'
  presenteAtivo: boolean
  transacaoId?: string | null
  onAction?: () => void
}

// Estados: idle | confirming_cancel | confirming_refund | confirming_deactivate | loading
```

**Regras de visibilidade:**
- `status === 'pendente'` → mostra "Cancelar order"
- `status === 'aprovado'` → mostra "Reembolsar" + "Desativar presente"
- `status === 'falhou'` → não mostra nada (ou "Reativar" — fora do escopo)

**Fluxo:**
1. Usuário clica botão → state = `confirming_*`
2. Renderiza `AdminConfirmModal` com texto específico
3. Confirma → `fetch POST /api/admin/pagamentos/${id}/{acao}`
4. Sucesso → `router.refresh()` + toast (opcional)
5. Erro → mostra erro no modal

**Estilo:**
- Botões: `px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/60 hover:text-white hover:bg-white/10`
- Cancelar: hover `text-red-300 hover:border-red-500/30`
- Reembolsar: hover `text-red-300 hover:border-red-500/30`
- Desativar: hover `text-orange-300 hover:border-orange-500/30`
- Loading: `disabled:opacity-40` + spinner

### 2.2 `AdminConfirmModal`

```tsx
interface Props {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  variant: 'danger' | 'warning' | 'info'
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
  error?: string | null
}
```

**Backdrop:** `fixed inset-0 bg-black/50 z-50` com Framer Motion `AnimatePresence`
**Panel:** `bg-gray-900 border border-white/10 rounded-2xl p-6 max-w-sm mx-auto mt-[20vh]`
**Variante danger:** botão confirmar `bg-red-500/20 text-red-300 border-red-500/40`
**Variante warning:** botão confirmar `bg-orange-500/20 text-orange-300 border-orange-500/40`

### 2.3 `AdminGatewayRawCard`

**Input:** `gateway_raw: Json` (resposta do Mercado Pago)
**Output:** Cards organizados:
- Status MP + tradução
- Método de pagamento (PIX / Cartão — tipo e brand)
- Data de criação / aprovação
- Order ID / Payment ID
- Valor
- Status detail (mensagem legível)

```tsx
const statusTranslations: Record<string, string> = {
  approved: 'Aprovado', pending: 'Pendente', in_process: 'Em processamento',
  rejected: 'Rejeitado', cancelled: 'Cancelado', refunded: 'Reembolsado',
  charged_back: 'Chargeback', expired: 'Expirado', failed: 'Falhou',
}
```

**Layout:** Grid 2 colunas (`grid-cols-1 md:grid-cols-2 gap-4`) com cards estilo `bg-white/5 border border-white/10 rounded-xl p-5`.

### 2.4 `AdminSolicitacoesList`

```tsx
interface Solicitacao {
  id: string
  pagamento_id: string
  usuario_id: string
  usuario_email?: string
  tipo: 'cancelamento' | 'reembolso'
  motivo?: string
  status: 'pendente' | 'aprovado' | 'rejeitado'
  created_at: string
}
```

**Colunas:**
1. Usuário (email)
2. Tipo (badge: cancelamento=amarelo, reembolso=vermelho)
3. Motivo
4. Data
5. Status (pendente=amarelo, aprovado=verde, rejeitado=cinza)
6. Ação (botão "Resolver" abre modal)

**Ação:**
- Admin clica "Resolver" → modal com 2 botões: "Aprovar e executar" / "Rejeitar"
- Se aprovar: chama endpoint correspondente (cancelar/reembolsar) + marca solicitacao como `aprovado`
- Se rejeitar: marca solicitacao como `rejeitado`

### 2.5 `DashboardPagamentoHistorico`

```tsx
interface Props {
  presenteId: string
}
```

**Fetch:** `GET /api/pagamentos/presente/${presenteId}`
**Lista:**
- Data
- Método (PIX/Cartão)
- Valor
- Status (badge colorido)
- Order ID (monospace)
- Ação (botão Cancelar se pendente, Solicitar reembolso se aprovado)

**Estilo:** consistente com o drawer atual (`bg-white/5 border border-white/10 rounded-xl overflow-hidden` + table)

### 2.6 `DashboardSolicitacaoModal`

```tsx
interface Props {
  open: boolean
  pagamentoId: string
  tipo: 'cancelamento' | 'reembolso'
  onClose: () => void
  onSubmitted: () => void
}
```

**Conteúdo:**
- Título: "Solicitar {tipo}"
- Descrição: "Explique o motivo da sua solicitação (opcional)"
- Textarea para motivo
- Botão "Enviar solicitação"

**Fetch:** `POST /api/pagamentos/${pagamentoId}/solicitar-acao`
**Body:** `{ tipo, motivo }`

---

## 3. PAGES — DETALHE DAS MUDANÇAS

### 3.1 `/admin/pagamentos/one-time/page.tsx`

**Mudanças:**
1. **Corrigir filtro método** (linha 32): `'mercadopago_pix' | 'mercadopago_cartao'` em vez de `'pix' | 'cartao'`
2. **Adicionar coluna "Ações"** no `<th>` e `<td>` da tabela
3. **Passar `presenteAtivo` para `AdminPagamentoActions`** — buscar no `presenteMap`
4. **Adicionar card "Ações pendentes"** no topo (ao lado dos cards de resumo)
   - Buscar pagamentos `pendente` com `created_at` há > 24h
   - Mostrar contagem e link para filtro automático

### 3.2 `/admin/pagamentos/transacao/[id]/page.tsx`

**Mudanças:**
1. **Substituir bloco `gateway_raw` JSON** por `<AdminGatewayRawCard gatewayRaw={pagamento.gateway_raw} />`
2. **Adicionar seção "Ações"** abaixo dos dados do presente
   - `<AdminPagamentoActions pagamentoId={id} status={pagamento.status} presenteAtivo={presente?.status_ativo ?? false} transacaoId={pagamento.transacao_id} />`
3. **Adicionar link "→ Ver presente"** que leva para `/p/{hash}`
4. **Adicionar seção "Dados do comprador"** — email do `profiles`

### 3.3 `/admin/pagamentos/webhooks/page.tsx`

**Mudanças:**
1. **Adicionar colunas** no `<th>`:
   - Topic, Resource ID, Result, Status, Pagamento, Presente
2. **Criar `AdminWebhookRow`** que busca os dados enriquecidos
3. **Novo fetch:** `GET /api/admin/pagamentos/webhooks?enriched=true` (ou usar dados locais se já estiverem na tabela)

**Nota:** como a migration de enriquecimento ainda não foi aplicada, esta página pode ser implementada em 2 fases:
- Fase 1: estrutura pronta com dados mock/placeholder
- Fase 2: conectar com API real após migration aplicada

### 3.4 `/admin/pagamentos/solicitacoes/page.tsx` (NOVA)

**Layout:**
- Título: "Solicitações de Usuários"
- Subtítulo: "Cancelamentos e reembolsos pendentes"
- Tabela: `<AdminSolicitacoesList />`
- Tabs: `[Pendentes*] [Aprovadas] [Rejeitadas] [Todas]`

**Fetch:** `GET /api/admin/solicitacoes?status=pendente`

### 3.5 `/dashboard/_components/PagamentoDrawer.tsx`

**Mudanças:**
1. **Adicionar tabs** no header do drawer:
   - `[Pagar*] [Histórico] [Solicitações]`
2. **Tab "Pagar"**: conteúdo atual (PIX + cupom)
3. **Tab "Histórico"**: `<DashboardPagamentoHistorico presenteId={presenteId} />`
4. **Tab "Solicitações"**: lista de solicitações do usuário para este presente

**Implementação das tabs:**
```tsx
const [tab, setTab] = useState<'pagar' | 'historico' | 'solicitacoes'>('pagar')
```
- Pílulas estilo botões do admin: `px-3 py-1.5 rounded-md text-sm`
- Ativa: `bg-white/10 text-white`
- Inativa: `text-white/40 hover:text-white/80 hover:bg-white/5`

### 3.6 `/dashboard/_components/PresenteAtelierCard.tsx`

**Mudanças:**
1. **No banner "Ativar"** (quando `!data.statusAtivo`), mostrar também:
   - Se existe pagamento pendente: "Pagamento pendente — escaneie o QR Code"
   - Se existe pagamento falhou: "Pagamento falhou — clique para tentar novamente"
2. **Adicionar link "Solicitar reembolso"** (quando `data.statusAtivo && data.pagamentoId`)
   - Abre `DashboardSolicitacaoModal`
3. **Timeline**: adicionar step "Pagamento" entre "Criado" e "Ativo"

---

## 4. API ROUTES (stub/mock para desenvolvimento frontend)

Durante o desenvolvimento frontend, os endpoints backend podem não existir. Criar stubs temporários:

### 4.1 Stubs para Admin

```
POST /api/admin/pagamentos/:id/cancelar        → retorna { success: true } após 500ms
POST /api/admin/pagamentos/:id/reembolsar      → retorna { success: true } após 500ms
POST /api/admin/pagamentos/:id/desativar-presente → retorna { success: true } após 500ms
GET  /api/admin/solicitacoes                   → retorna mock array
POST /api/admin/solicitacoes/:id/resolver      → retorna { success: true }
```

### 4.2 Stubs para Dashboard

```
POST /api/pagamentos/:id/solicitar-acao        → retorna { success: true }
GET  /api/pagamentos/presente/:presenteId        → retorna mock array
```

**Arquivos stub:** `app/api/admin/pagamentos/[id]/cancelar/route.ts`, etc.

---

## 5. ESTILOS E PADRÕES VISUAIS

### 5.1 Cores Admin (existentes — manter)
- Fundo: `bg-gray-950`
- Cards: `bg-white/5 border border-white/10 rounded-xl`
- Texto primário: `text-white`
- Texto secundário: `text-white/60`
- Texto terciário: `text-white/30`
- Hover linha tabela: `hover:bg-white/5`
- Botão default: `bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10`
- Botão perigo: `bg-red-500/20 border-red-500/40 text-red-300 hover:bg-red-500/30`

### 5.2 Cores Dashboard (existentes — manter)
- Fundo card: `var(--wiz-card)`
- Borda: `var(--wiz-border)`
- Texto: `var(--wiz-text)`
- Muted: `var(--wiz-muted)`
- Rose (primário): `var(--wiz-rose)`
- Input: `var(--wiz-input-bg)`

### 5.3 Badges de Status (novo padrão)
```
pendente  → bg-yellow-500/20 text-yellow-300
aprovado  → bg-green-500/20  text-green-300
falhou    → bg-red-500/20    text-red-300
cancelado → bg-gray-500/20   text-gray-300
reembolsado → bg-purple-500/20 text-purple-300
desativado → bg-orange-500/20 text-orange-300
```

---

## 6. ANIMAÇÕES (Framer Motion)

### 6.1 Modal
```tsx
<AnimatePresence>
  {open && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
      >
        {/* panel */}
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
```

### 6.2 Tabs do Drawer
```tsx
<AnimatePresence mode="wait">
  <motion.div
    key={tab}
    initial={{ opacity: 0, x: 12 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -12 }}
    transition={{ duration: 0.2 }}
  >
    {/* tab content */}
  </motion.div>
</AnimatePresence>
```

### 6.3 Loading Spinner
```tsx
<span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
```

---

## 7. ACESSIBILIDADE

- Todos os botões de ação têm `aria-label` descritivo
- Modal usa `role="dialog"` + `aria-modal="true"`
- Focus trap no modal (usar ref + event listener de Tab)
- Toast/alerta de sucesso/erro com `role="alert"` ou `role="status"`
- Badges de status com `aria-label` (ex: "Status: aprovado")

---

## 8. ORDEM DE IMPLEMENTAÇÃO

### Fase 1 — Fundação (1h)
1. Criar `AdminConfirmModal` (componente genérico reutilizado em todas as ações)
2. Criar `AdminPagamentoStatusBadge`
3. Criar stubs de API (para poder testar frontend sem backend)

### Fase 2 — Admin Lista + Ações (2h)
4. Modificar `/admin/pagamentos/one-time/page.tsx`:
   - Corrigir filtro método
   - Adicionar coluna Ações com `AdminPagamentoActions`
   - Adicionar card "Ações pendentes"
5. Criar `AdminPagamentoActions` com fluxo completo (idle → confirm → loading → done)

### Fase 3 — Admin Detalhe (1.5h)
6. Modificar `/admin/pagamentos/transacao/[id]/page.tsx`:
   - Criar `AdminGatewayRawCard`
   - Adicionar ações
   - Adicionar dados do comprador
   - Adicionar link para presente

### Fase 4 — Admin Webhooks + Solicitações (1.5h)
7. Modificar `/admin/pagamentos/webhooks/page.tsx`
8. Criar `/admin/pagamentos/solicitacoes/page.tsx`
9. Criar `AdminSolicitacoesList`

### Fase 5 — Dashboard (2h)
10. Modificar `PagamentoDrawer.tsx` (tabs + histórico)
11. Criar `DashboardPagamentoHistorico`
12. Criar `DashboardSolicitacaoModal`
13. Modificar `PresenteAtelierCard.tsx` (mostrar status de pagamento + solicitação)

### Fase 6 — Polish (1h)
14. Testar typecheck (`npm run typecheck`)
15. Testar lint (`npm run lint`)
16. Verificar acessibilidade (tab order, aria-labels)
17. Verificar responsividade (mobile)

**Total estimado: ~9h de implementação frontend pura.**

---

## 9. PONTOS DE ATENÇÃO PARA O DEV

1. **O admin usa Server Components (async pages)** — ações de mutação (cancelar/reembolsar) precisam de Client Components (`'use client'`). Usar padrão já existente (`AdminProjectActions` é client).
2. **O dashboard usa Client Components** — todo o drawer é `'use client'`. Fetch via `useEffect` + `useState`.
3. **Não quebrar o layout responsivo** — admin tem sidebar fixa (`w-52`), main flexível. Drawer do dashboard é mobile-first (`fixed inset-0 z-50`).
4. **Consistência de tipos** — usar `zod` para validar respostas de API quando possível.
5. **Error handling** — toda ação deve ter estado de erro visível (no modal ou inline).
6. **Otimismo** — após ação bem-sucedida, chamar `router.refresh()` (admin) ou re-fetch (dashboard). Não mutar estado local diretamente.
