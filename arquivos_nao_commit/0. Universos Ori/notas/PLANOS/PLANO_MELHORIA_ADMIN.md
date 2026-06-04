# Plano de Melhoria — Painel de Admin Espaço AmOri

> **Status:** Fases 1–3 concluídas ✅ | Sidebar nested nav concluído ✅ | Fase 4 pendente ⏳ | Fase 5 (API MP) concluída ✅ | Deploy em andamento 🚀  
> **Data:** 2026-05-28  
> **Skill ativa:** `design-engineer`  
> **Dependências:** [[project_dashboard_navbar_fix]], [[project_brand_tokens]]

---

## 1. Diagnóstico Atual

### 1.1 Estrutura
```
app/admin/
├── layout.tsx              # bg-gray-950, sidebar AdminNav
├── page.tsx                # KPIs + tabela últimos presentes
├── projetos/
│   ├── page.tsx            # Lista com busca/filtro/paginação
│   └── [id]/page.tsx       # Detalhe do presente
├── usuarios/
│   ├── page.tsx            # Lista com busca/paginação
│   └── [id]/page.tsx       # Detalhe do usuário
├── pagamentos/
│   ├── page.tsx            # Lista one-time + receita total
│   ├── one-time/page.tsx   # (redundante?)
│   ├── webhooks/page.tsx   # Log de webhooks MP
│   ├── solicitacoes/page.tsx # Solicitações pendentes
│   └── transacao/[id]/     # Detalhe da transação
└── configuracoes/page.tsx  # Config gerais
```

### 1.2 Problemas Identificados

| # | Problema | Impacto | Prioridade |
|---|---------|---------|-----------|
| 1 | **Emojis na navegação** (`📊`, `👤`, `💝`, `💳`, `⚙️`) | Inconsistência com dashboard (que usa Lucide + Tilda SVG). Visual amador | 🔴 Alta |
| 2 | **Tema dark hardcoded** — Tailwind puro (`bg-gray-950`, `white/10`, `white/30`) | **Não é o tema oficial da marca.** Deve seguir o padrão romântico/claro do resto da aplicação | 🔴 Alta |
| 3 | **Não usa tokens da marca** — zero `--ori-*` ou `--wiz-*` | Quebra a consistência visual com dashboard, checkout, wizard | 🔴 Alta |
| 4 | **Tabelas repetidas em 3 páginas** — código duplicado (projetos, usuários, pagamentos) | Manutenção difícil. Inconsistências inevitáveis | 🔴 Alta |
| 5 | **Zero animações/feedback** | Server Components sem loading states. Transições bruscas entre páginas | 🟡 Média |
| 6 | **Navegação sem mobile** — sidebar 208px fixa, sem drawer/menu hamburger | Inutilizável em mobile/tablet | 🟡 Média |
| 7 | **Falta de loading states** — `dynamic = 'force-dynamic'` sem Suspense | Páginas travadas em carregamento, sem feedback | 🟡 Média |
| 8 | **KPIs estáticos** — sem tendência (comparação com período anterior) | Dashboard admin não conta história. Não sabe se está crescendo | 🟢 Baixa |
| 9 | **Badge de status inconsistente** — `green-500/20` inline em cada página | Design system não aplicado | 🟡 Média |
| 10 | **Falta de gráficos/charts** — receita, crescimento de usuários, conversão | Admin é tabelas apenas. Não escala cognitivamente | 🟢 Baixa |
| 11 | **Busca sem debounce** — `form` com submit manual | UX defasada. Deveria buscar em tempo real | 🟡 Média |
| 12 | **Sem empty states ilustrados** — apenas texto "Nenhum..." | Depressivo. Não guia o admin para próxima ação | 🟡 Média |

---

## 2. Visão Final (North Star)

Um **admin profissional, coeso e romântico** que:
- Usa **exclusivamente os tokens oficiais da marca** (`--ori-*` definidos em `lib/brand.ts` e `globals.css`)
- Compartilha **componentes** com o dashboard (sidebar, cards, tabelas, ícones)
- Tem o **mesmo tema romântico/claro** do resto da aplicação (nada de dark mode genérico)
- Oferece **feedback visual** em todas as interações
- É **mobile-responsive** com drawer navigation
- Apresenta **dados como insights** (KPIs com tendência, gráficos de receita)

---

## 3. Plano de Fases

### FASE 1 — Fundação (tokens da marca + componentes compartilhados) ✅
**Duração:** ~2h (batch)  
**Objetivo:** Criar base de design system para o admin usando tokens existentes

- [x] **Eliminar todo hardcoded dark** de `app/admin/layout.tsx`
  - Remover `bg-gray-950`, `white/10`, `white/30`, `white/5`
  - Substituir por `--color-bg`, `--color-surface`, `--color-surface-dim`
- [x] **Usar tokens da marca** (`--color-*`, `--ori-*`) — fonte única em `globals.css`
  - Cores: `bg`, `surface`, `surface-dim`, `text`, `text-variant`, `text-muted`, `border`
  - Glass tokens: `glass-bg-low`, `glass-bg-mid`, `glass-bg-high`, `glass-border`
- [x] **Criar componentes admin genéricos** em `components/admin/ui/`
  - `AdminTable` — tabela composable (Head, Body, Row, Cell, HeaderCell, Empty)
  - `AdminCard` — card com label, value, sub, icon, tooltip
  - `AdminBadge` — badge de status com 10 variants (active, inactive, pending, approved, failed, warning, admin, user, primary, secondary)
  - `AdminButton` — botões com variants (primary, secondary, ghost, danger) + href/link support
  - `AdminSkeleton` — skeleton para tabelas, cards e textos
- [x] **Criar `AdminSearch`** — debounce client component (300ms)
- [x] **Refatorar `AdminNav.tsx`**
  - Substituir emojis por ícones Lucide (`LayoutDashboard`, `Users`, `Heart`, `CreditCard`, `Settings`)
  - Usar tokens da marca (fundo creme, texto marrom, accent rosa)
  - Marca "Espaço AmOri" em vez de "Valentine"

### FASE 2 — Refatorar Páginas (aplicar componentes) ✅
**Duração:** ~2h (batch)  
**Objetivo:** Migrar todas as páginas para usar os novos componentes + tokens da marca

- [x] **`page.tsx` (Dashboard/KPIs)**
  - Usar `AdminCard` para KPIs com glass/creme
  - `Suspense` + `AdminSkeleton` para streaming
  - Tabela de últimos presentes com `AdminTable` + `AdminBadge`
- [x] **`projetos/page.tsx`**
  - `AdminTable` com busca debounce (`AdminSearch`)
  - Filtro por status, paginação
  - Empty state com `AdminTableEmpty`
- [x] **`usuarios/page.tsx`**
  - `AdminTable` + `AdminSearch` debounce
  - Badge admin/user com `AdminBadge`
- [x] **`pagamentos/page.tsx` + `one-time/page.tsx`**
  - `AdminTable` + `AdminCard` para receita/resumo
  - Tab navigation estilizada com tokens
  - Exportar CSV mantido
- [x] **`webhooks/page.tsx` + `solicitacoes/page.tsx`**
  - `AdminTable` + tabs estilizadas
  - `AdminSolicitacoesList` refatorado com `AdminBadge` + `AdminConfirmModal`
- [x] **`projetos/[id]/page.tsx` + `usuarios/[id]/page.tsx`**
  - Cards de info com `glass`
  - Tabelas com `AdminTable`
  - Links de volta com ícone Lucide
- [x] **`pagamentos/transacao/[id]/page.tsx`**
  - Cards glass para status/valor/método/tipo
  - `AdminGatewayRawCard` refatorado com tokens da marca
- [x] **`configuracoes/page.tsx`**
  - Cards glass para integrações
  - Indicadores de status com cores da marca
- [x] **Todos os componentes client refatorados**
  - `AdminConfirmModal`, `AdminPagamentoActions`, `AdminProjectActions`
  - `AdminPagamentoStatusBadge`, `AdminGatewayRawCard`
  - Zero `bg-white/5`, `text-white`, `border-white/10` remanescentes

### FASE 3 — UX Avançada (animações, gráficos, mobile) ✅
**Duração:** ~1h (batch)  
**Objetivo:** Elevar a experiência do admin

- [x] **Adicionar `framer-motion`** para transições de página
  - `AdminPageTransition` — fade + slide suave entre rotas
  - Aplicado em todas as páginas principais (dashboard, projetos, usuários, pagamentos)
- [x] **Gráficos básicos** com `recharts` (estilo AmOri)
  - `AdminRevenueChart` — AreaChart com gradiente rosa `#D18A9E`
  - Eixos estilizados com tokens da marca, tooltip glass
  - Dados dos últimos 30 dias (pagamentos aprovados)
- [x] **KPIs com tendência**
  - `AdminTrendBadge` — seta ↑/↓ com percentual
  - Comparar últimos 7 dias vs 7 dias anteriores (usuários, presentes, propostas)
  - Integrado no `AdminCard`
- [x] **Mobile drawer** para navegação
  - `AdminNav` com hamburger no mobile (`Menu` icon)
  - Drawer com `framer-motion` spring (damping 25, stiffness 200)
  - Overlay backdrop blur + auto-close ao navegar
  - Layout adaptativo: `p-4 pt-16` no mobile, `p-8` no desktop
- [x] **Toast notifications**
  - `AdminToast` + `AdminToastContainer` — sistema global de notificações
  - Variants: success (verde), error (vermelho), info (roxo)
  - Auto-dismiss 4s, animação slide-in/slide-out
  - Posicionado fixed top-right

### Melhoria Sidebar — Sub-navegação Pagamentos ✅
**Duração:** ~30min  
**Objetivo:** Transferir tabs inline de pagamentos para o sidebar como menu aninhado

- [x] **AdminNav com children** — `NavItem` com array `children` para itens aninhados
- [x] **Expansão/Colapso** — `ChevronDown` com rotação animada, altura animada via `framer-motion`
- [x] **Sub-links estilizados** — ícones Lucide (`Receipt`, `Bell`, `HelpCircle`), padding indentado (`pl-8`), fonte menor (`text-xs`)
- [x] **Auto-expand** — menu abre automaticamente quando a rota atual está dentro de `/admin/pagamentos/*`
- [x] **Remover tabs inline** — tabs removidas de `pagamentos/page.tsx`, `one-time/page.tsx`, `webhooks/page.tsx`, `solicitacoes/page.tsx`
- [x] **Mobile** — drawer mantém comportamento de expandir/colapsar

### FASE 4 — Polimento (perf, a11y, qualidade)
**Duração:** 1-2 dias  
**Objetivo:** Garantir produção-ready

- [ ] **Lazy loading** de widgets pesados (`next/dynamic`)
- [ ] **Accessibility audit** — keyboard nav, focus visible, aria-labels
- [ ] **Loading states** em todas as páginas com Suspense
- [ ] **Error boundaries** para graceful degradation
- [ ] **Typecheck + lint** passando

### FASE 5 — Enriquecimento de Pagamentos (API Mercado Pago)
**Duração:** 2-3 dias  
**Objetivo:** Elevar o painel de pagamentos de "lista de status" para "controle financeiro completo"
**Fonte:** Documento de melhorias MP API (2026-05-29)

#### 5.1 Schema de dados — colunas novas na tabela `pagamentos_presentes`
- [x] `mp_payment_id` — ID numérico do MP para rastreabilidade
- [x] `status_detail` — motivo granular (`accredited`, `pending_contingency`, `cc_rejected_*`, etc.)
- [x] `payment_method_id` — `pix`, `visa`, `mastercard`, `elo`, etc.
- [x] `payment_type_id` — `credit_card`, `debit_card`, `bank_transfer`
- [x] `transaction_amount` — valor total da transação
- [x] `net_received_amount` — valor líquido após taxas MP
- [x] `total_paid_amount` — valor pago pelo cliente (com acréscimo)
- [x] `installments` + `installment_amount` — parcelamento
- [x] `date_approved` — data de aprovação
- [x] `money_release_date` + `money_release_status` — liberação do dinheiro
- [x] `fee_details` (JSONB) — taxas MP, financiamento
- [x] `payer_email`, `payer_document`, `payer_name` — dados do comprador
- [x] `external_reference` — link com ID interno
- [x] `description` — descrição do produto
- [x] `qr_code` + `ticket_url` — PIX copia-cola e comprovante
- [x] `refunds` (JSONB) — histórico de reembolsos
- [x] `live_mode` (boolean) — produção vs. teste
- [x] `webhook_logs` (JSONB) — log de notificações recebidas

#### 5.2 Dashboard Financeiro — `AdminFinanceiroResumo.tsx`
- [x] **Card Receita Líquida** — `net_received_amount` com badge de taxa MP (%)
- [x] **Card Taxa de Conversão** — aprovados / total transações
- [x] **Card PIX vs Cartão** — split visual com progress bar e valores
- [x] **Card A Liberar** — dinheiro com `money_release_status = pending`
- [x] Filtro de período: 7d / 30d / 90d / all
- [x] Integrar no dashboard principal (`/admin`) ou criar sub-view em `/admin/pagamentos`

#### 5.3 Status Granular + Badges
- [x] Expandir `AdminBadge` variants: `in_process`, `rejected`, `cancelled`, `refunded`
- [x] Mapear `status_detail` para labels em português
- [x] Badge **TESTE** quando `live_mode = false` (ambiente sandbox)
- [x] Ícone do método de pagamento (`QrCode` para PIX, `CreditCard` para cartões)

#### 5.4 Modal de Detalhes Enriquecido
- [x] **Status Card** — cor por status + `status_detail` traduzido
- [x] **Grid Financeiro** — bruto, líquido, taxas, parcelamento, liberação
- [x] **Dados do Comprador** — nome, email, documento, método
- [x] **Dados do Presente** — descrição, código, link direto, status ativo/inativo
- [x] **PIX QR Code** — copia-cola + link do comprovante MP
- [x] **Histórico de Reembolsos** — listagem com valores e datas
- [x] **Timeline** — criado → aprovado → dinheiro liberado
- [x] **Ações rápidas no modal** — copiar JSON, sincronizar com MP

#### 5.5 Ações Avançadas — `AdminPagamentoActions.tsx` v2
- [ ] **Reenviar PIX** — envia `qr_code` por email (só quando `pending` + `pix`)
- [x] **Reembolso Total** — via API MP, atualiza status local
- [x] **Reembolso Parcial** — 50% ou valor customizado
- [x] **Desativar Presente** — sem reembolso (chargeback/fraude)
- [x] **Reativar Presente** — libera acesso novamente
- [x] **Sincronizar com MP** — consulta API em tempo real, atualiza banco

#### 5.6 API Route de Sincronização
- [x] `POST /api/admin/pagamentos/[id]/sync` — sincroniza pagamento por ID interno
- [x] Consulta `https://api.mercadopago.com/v1/payments/{id}` com `MP_ACCESS_TOKEN`
- [x] Atualiza todas as colunas novas no Supabase
- [x] Retorna `success` ou `error` com log
- [x] Protegido por auth admin

#### 5.7 Tabela de Pagamentos v2
- [x] Colunas novas: método (com ícone), parcelas, valor líquido, liberação, ambiente
- [x] Filtro por `payment_method_id`, `live_mode`, `money_release_status`
- [x] Ordenação por `created_at`, `money_release_date`

---

## 4. Tokens da Marca (Fonte Única)

> **NÃO criar tokens separados.** Usar apenas os tokens já definidos em `lib/brand.ts` e `globals.css`.

```css
:root {
  /* Cores base da marca AmOri */
  --ori-background: #FFF8F5;       /* Creme romântico — fundo principal */
  --ori-surface: #FFFFFF;          /* Cards, tabelas */
  --ori-elevated: #FFF0EB;         /* Hover, dropdowns, modais */
  
  /* Texto */
  --ori-text: #5C3A3A;            /* Marrom romântico — primário */
  --ori-text-secondary: #8B6B6B;   /* Marrom mais claro */
  --ori-text-muted: #B8A0A0;       /* Placeholder, inativo */
  
  /* Borda */
  --ori-border: rgba(92, 58, 58, 0.12);
  --ori-border-hover: rgba(92, 58, 58, 0.20);
  
  /* Accent — Rosa AmOri oficial */
  --ori-accent: #D4737E;           /* Rosa principal */
  --ori-accent-light: #E8A0A8;     /* Rosa claro */
  --ori-accent-dim: rgba(212, 115, 126, 0.15); /* Fundo de badge/destaque */
  
  /* Status (derivados da marca) */
  --ori-success: #34A085;          /* Verde suave */
  --ori-success-dim: rgba(52, 160, 133, 0.15);
  --ori-warning: #D4A04A;          /* Dourado/âmbar */
  --ori-warning-dim: rgba(212, 160, 74, 0.15);
  --ori-error: #C94A4A;            /* Vermelho romântico */
  --ori-error-dim: rgba(201, 74, 74, 0.15);
  
  /* Sombras (existentes) */
  --ori-shadow-sm: 0 1px 3px rgba(92, 58, 58, 0.08);
  --ori-shadow-md: 0 4px 12px rgba(92, 58, 58, 0.10);
  --ori-shadow-lg: 0 10px 24px rgba(92, 58, 58, 0.12);
  
  /* Radii (existentes) */
  --ori-radius-sm: 8px;
  --ori-radius-md: 12px;
  --ori-radius-lg: 16px;
}
```

### 4.1 Sidebar Admin (exemplo visual)
```
┌─────────────────────────────┐
│ 🌸 Espaço AmOri              │  ← Fundo: --ori-elevated
│                              │  ← Texto: --ori-text
│ ┌─ Dashboard ───────────┐   │
│ │ 📊 Resumo             │   │  ← Ícone Lucide, cor --ori-text-secondary
│ │ 👤 Usuários           │   │  ← Hover: fundo --ori-surface
│ │ 💝 Projetos           │   │  ← Ativo: borda esquerda --ori-accent
│ │ 💳 Pagamentos         │   │
│ │ ⚙️ Configurações      │   │
│ └───────────────────────┘   │
└─────────────────────────────┘
        Fundo: --ori-background
```

---

## 5. Componentes a Criar

### 5.1 `AdminTable` (mais importante)

```typescript
interface AdminTableProps<T> {
  data: T[]
  columns: Column<T>[]
  keyExtractor: (item: T) => string
  pagination?: { page: number; totalPages: number; onPageChange: (p: number) => void }
  search?: { value: string; onChange: (v: string) => void; placeholder: string }
  filters?: Filter[]
  emptyState?: { title: string; description: string; action?: ReactNode }
  loading?: boolean
  sortable?: boolean
}
```

### 5.2 `AdminCard` (KPI)

```typescript
interface KpiCardProps {
  label: string
  value: string | number
  trend?: { direction: 'up' | 'down'; value: string }
  icon?: LucideIcon
  tooltip?: string
}
```

### 5.3 `AdminBadge`

```typescript
type BadgeVariant = 'active' | 'inactive' | 'pending' | 'approved' | 'failed' | 'admin' | 'user'
```

---

## 6. Checklist Final

- [x] FASE 1 completa (tokens da marca + componentes)
- [x] FASE 2 completa (páginas refatoradas)
- [x] FASE 3 completa (UX avançada)
- [x] Sidebar nested nav completa (One-time, Webhooks, Solicitações)
- [ ] FASE 4 completa (polimento)
- [ ] FASE 5 completa (enriquecimento pagamentos API MP)
- [x] **Zero classes hardcoded dark** (`bg-gray-950`, `white/10`, etc.)
- [x] **100% tokens `--ori-*`** aplicados
- [ ] Mobile testado (iPhone SE, iPhone 14, iPad)
- [ ] Desktop testado (1280px, 1440px, 1920px)
- [ ] Lighthouse > 90 (Performance, A11y, Best Practices)
- [ ] Build passando (`tsc --noEmit`, `npm run build`)
- [ ] Deploy em preview testado

---

## 7. Snippets Prontos

### AdminNav com Lucide (tema marca)
```tsx
const links = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/usuarios', label: 'Usuários', icon: Users },
  { href: '/admin/projetos', label: 'Projetos', icon: Heart },
  { href: '/admin/pagamentos', label: 'Pagamentos', icon: CreditCard },
  { href: '/admin/configuracoes', label: 'Config', icon: Settings },
]
```

### Layout com tokens da marca
```tsx
// app/admin/layout.tsx
<div className="min-h-screen bg-[var(--ori-background)] text-[var(--ori-text)]">
  <aside className="w-52 bg-[var(--ori-elevated)] border-r border-[var(--ori-border)]">
    {/* AdminNav */}
  </aside>
  <main className="flex-1 p-6">
    {children}
  </main>
</div>
```

### Table Skeleton (tema marca)
```tsx
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="animate-pulse">
      <div className="h-8 bg-[var(--ori-elevated)] rounded-[var(--ori-radius-sm)] mb-2" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 bg-[var(--ori-surface)] rounded-[var(--ori-radius-sm)] mb-1" />
      ))}
    </div>
  )
}
```

### Debounced Search
```tsx
function useDebounce(value: string, delay = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}
```

### AdminBadge (tema marca)
```tsx
const variants = {
  active:    'bg-[var(--ori-success-dim)] text-[var(--ori-success)]',
  inactive:  'bg-[var(--ori-error-dim)] text-[var(--ori-error)]',
  pending:   'bg-[var(--ori-warning-dim)] text-[var(--ori-warning)]',
  approved:  'bg-[var(--ori-accent-dim)] text-[var(--ori-accent)]',
  failed:    'bg-[var(--ori-error-dim)] text-[var(--ori-error)]',
}
```

---

> **Nota:** Este plano segue os princípios da skill `design-engineer`:
> - Server-first (Server Components para dados, Client Components só para interatividade)
> - Tokens semânticos da marca (não cores hardcoded)
> - Componentes compostos (AdminTable com slots, não config props)
> - Animações propositais (fade + slide, não bounce excessivo)
> - Mobile-first responsivo
> - **Tema da marca em todos os pontos de contato** (nada de dark mode genérico)
