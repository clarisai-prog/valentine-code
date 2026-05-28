# Especificação — Admin de Controle de Pagamentos + Dashboard de Solicitações

> **Data:** 2026-05-28  
> **Escopo:** Frontend admin + dashboard usuário — controle de pagamentos, reembolsos, cancelamentos  
> **Status:** NÃO IMPLEMENTADO — entregar ao dev frontend

---

## 1. DIAGNÓSTICO DO ESTADO ATUAL

### Admin (painel de controle)

| Página | O que faz | O que falta |
|---|---|---|
| `/admin/pagamentos` | Lista pagamentos one-time com filtros de status | **Sem ações**: não cancela, não reembolsa, não desativa presente |
| `/admin/pagamentos/one-time` | Lista idêntica + cards de resumo financeiro | **Filtro método quebrado** (`'pix'` vs `'mercadopago_pix'`). **Sem ações** |
| `/admin/pagamentos/transacao/[id]` | Detalhe da transação com `gateway_raw` JSON cru | **Sem botões de ação**. JSON ilegível para operador |
| `/admin/pagamentos/webhooks` | Lista `processed_notifications` | **Sem dados úteis**: não mostra topic, status, result, erro |
| `/admin/configuracoes` | Status de env vars | **Superficial**: não testa se token MP é válido |

### Dashboard (visão do usuário)

| Componente | O que faz | O que falta |
|---|---|---|
| `PresenteAtelierCard` | Timeline, status, botão "Ativar", comprovante se pago | **Sem histórico de solicitações**. Não mostra status do pagamento (só ativo/inativo) |
| `PagamentoDrawer` | PIX-only, cupom, QR, polling | **Sem cancelamento**. **Sem cartão**. **Sem histórico de tentativas** |

---

## 2. REGRAS DE NEGÓCIO (definidas pelo produto)

### Quem controla o quê

| Ação | Quem executa | Onde aparece |
|---|---|---|
| **Criar pagamento** | Usuário (wizard ou dashboard) | Wizard + Dashboard |
| **Cancelar order pendente** | **Admin** | Apenas Admin |
| **Reembolsar pagamento aprovado** | **Admin** | Apenas Admin |
| **Desativar presente** | **Admin** | Apenas Admin |
| **Solicitar reembolso** | Usuário (solicitação) | Dashboard (botão "Solicitar reembolso") |
| **Solicitar cancelamento** | Usuário (solicitação) | Dashboard (botão "Cancelar pagamento pendente") |
| **Ver histórico de solicitações** | Usuário | Dashboard (lista de tentativas) |
| **Ver comprovante** | Usuário | Dashboard (link existente, manter) |

**Princípio:** O usuário no dashboard é um **solicitante**. Ele inicia pagamentos, solicita cancelamentos/reembolsos, vê status. O admin é o **executor** — quem realmente dispara ações no gateway (MP) e no banco.

---

## 3. FUNCIONALIDADES REQUERIDAS — ADMIN

### 3.1 Cancelar Order Pendente

**Endpoint necessário**
```
POST /api/admin/pagamentos/:id/cancelar
```
- Requer `requireAdmin`
- Só permite cancelar se `status === 'pendente'`
- Chama Mercado Pago `POST /v1/orders/{orderId}/cancel` (ou equivalente da Orders API v1)
- Se MP retornar sucesso: atualiza `pagamentos_presentes.status = 'falhou'`, adiciona `gateway_raw` com resposta
- Se MP retornar erro (ex: order já não existe): atualiza status localmente mesmo assim
- Log da ação em tabela `admin_actions` (opcional)

**UI Admin**
- Botão "Cancelar order" na lista (`/admin/pagamentos/one-time`) — visível apenas para `status === 'pendente'`
- Botão "Cancelar order" na página de detalhe (`/admin/pagamentos/transacao/[id]`)
- Modal de confirmação: "Cancelar order no Mercado Pago? O presente permanecerá inativo."

### 3.2 Reembolsar Pagamento Aprovado

**Endpoint necessário**
```
POST /api/admin/pagamentos/:id/reembolsar
```
- Requer `requireAdmin`
- Só permite reembolsar se `status === 'aprovado'`
- Chama Mercado Pago `POST /v1/payments/{paymentId}/refunds` (ou `POST /v1/orders/{orderId}/refund` se Orders API suportar)
- Se MP retornar sucesso:
  - `pagamentos_presentes.status = 'falhou'`
  - `presentes.status_ativo = false` (desativa presente)
  - `presentes.status_pagamento = 'reembolsado'`
  - Atualiza `gateway_raw`
- Se MP retornar erro: log detalhado, não altera status local

**UI Admin**
- Botão "Reembolsar" na lista — visível apenas para `status === 'aprovado'`
- Botão "Reembolsar" na página de detalhe
- Modal de confirmação: "Reembolsar R$ X no Mercado Pago? O presente será desativado."

### 3.3 Desativar Presente Manualmente

**Endpoint necessário**
```
POST /api/admin/pagamentos/:id/desativar-presente
```
- Requer `requireAdmin`
- Só permite se `status === 'aprovado'` e `presente.status_ativo = true`
- NÃO chama MP — é uma ação administrativa pura (ex: fraude, chargeback manual, reembolso externo)
- `presentes.status_ativo = false`
- `presentes.status_pagamento = 'desativado_admin'`
- Log da ação

**UI Admin**
- Botão "Desativar presente" na página de detalhe
- Modal: "Desativar presente? O usuário perderá acesso. Não gera reembolso automático."

### 3.4 Página de Detalhe Melhorada

`/admin/pagamentos/transacao/[id]` deve mostrar:
- **Dados legíveis do gateway_raw**: extrair `status`, `status_detail`, `payment_method.id`, `payment_method.type`, `date_created`, `date_approved` e mostrar em cards
- **Timeline da transação**: Criado em → Status atual → Última atualização
- **Ações disponíveis**: Cancelar / Reembolsar / Desativar presente (apenas as aplicáveis ao status atual)
- **Link para presente**: `→ Ver presente` (abre `/p/{hash}`)
- **Dados do usuário**: email, nome completo (do `profiles`)

### 3.5 Webhooks Melhorados

`/admin/pagamentos/webhooks` deve mostrar:
- `topic` (order, payment)
- `resource_id` (orderId/paymentId)
- `result` (success, already_processed, not_found, no_change)
- `status_mapeado` (pendente, aprovado, falhou)
- `pagamento_id` e `presente_id` (links clicáveis)
- `error` (se houver)

**Migration necessária:**
```sql
alter table processed_notifications
add column topic text,
add column resource_id text,
add column result text,
add column status_mapeado text,
add column pagamento_id uuid references pagamentos_presentes(id),
add column presente_id uuid references presentes(id),
add column error text;
```

### 3.6 Dashboard Admin — Cards de Ação

Na página `/admin/pagamentos` ou `/admin/pagamentos/one-time`, adicionar:
- **Card "Ações pendentes"**: quantidade de pagamentos `pendente` há > 24h (suspeitos de problemas)
- **Card "Reembolsos hoje"**: total reembolsado nas últimas 24h
- **Card "Taxa de aprovação"**: % aprovado vs falhou (últimos 30 dias)

---

## 4. FUNCIONALIDADES REQUERIDAS — DASHBOARD DO USUÁRIO

### 4.1 Histórico de Solicitações de Pagamento

**Novo componente** ou expansão do `PresenteAtelierCard`:
- Lista de `pagamentos_presentes` do presente (um presente pode ter múltiplas tentativas de pagamento)
- Mostrar: data, método, valor, status, orderId (link para comprovante se aprovado)
- **Botão "Cancelar"** visível apenas se `status === 'pendente'` — abre modal: "Solicitar cancelamento ao admin?"
- **Botão "Solicitar reembolso"** visível apenas se `status === 'aprovado'` — abre modal: "Solicitar reembolso ao admin?"

**Endpoint necessário**
```
POST /api/pagamentos/:id/solicitar-acao
```
- Body: `{ tipo: 'cancelamento' | 'reembolso', motivo?: string }`
- Insere em nova tabela `solicitacoes_usuario`:
  - `id`, `pagamento_id`, `usuario_id`, `tipo`, `motivo`, `status` (`pendente` | `aprovado` | `rejeitado`), `created_at`, `resolved_at`, `resolved_by`
- Retorna confirmação

### 4.2 Drawer de Pagamento Melhorado (`PagamentoDrawer`)

- **Aba "Histórico"**: mostrar tentativas anteriores de pagamento do presente
- **Aba "Solicitações"**: mostrar solicitações de cancelamento/reembolso pendentes
- **Se já existe pagamento pendente**: mostrar QR code existente (evitar criar order duplicada)
- **Botão "Cancelar pagamento"**: visível se `status === 'pendente'`, envia solicitação ao admin

### 4.3 Notificações de Status

- Quando admin executa cancelamento/reembolso, o usuário no dashboard deve ver atualização (via polling ou revalidação)
- Mensagem contextual: "Seu pagamento foi reembolsado pelo administrador."

---

## 5. MIGRATIONS SQL NECESSÁRIAS

### 5.1 Solicitações do Usuário
```sql
-- Tabela de solicitações de cancelamento/reembolso pelo usuário
-- O admin visualiza e executa (ou rejeita) na interface admin.
create table if not exists public.solicitacoes_usuario (
  id            uuid primary key default gen_random_uuid(),
  pagamento_id  uuid not null references public.pagamentos_presentes(id) on delete cascade,
  usuario_id    uuid not null references public.profiles(id) on delete cascade,
  tipo          text not null check (tipo in ('cancelamento', 'reembolso')),
  motivo        text,
  status        text not null default 'pendente' check (status in ('pendente', 'aprovado', 'rejeitado')),
  resolved_at   timestamptz,
  resolved_by   uuid references public.profiles(id),
  created_at    timestamptz not null default now()
);

-- Índices
create index if not exists idx_solicitacoes_pagamento on public.solicitacoes_usuario(pagamento_id);
create index if not exists idx_solicitacoes_usuario  on public.solicitacoes_usuario(usuario_id);
create index if not exists idx_solicitacoes_status   on public.solicitacoes_usuario(status);

-- Política: usuários veem apenas suas próprias solicitações
alter table public.solicitacoes_usuario enable row level security;
create policy "Usuário vê suas solicitações" on public.solicitacoes_usuario
  for select using (auth.uid() = usuario_id);
create policy "Usuário cria solicitação" on public.solicitacoes_usuario
  for insert with check (auth.uid() = usuario_id);

-- Admin vê tudo
grant select, update on public.solicitacoes_usuario to authenticated;
```

### 5.2 Log de Ações Admin
```sql
-- Opcional: auditoria de ações administrativas
create table if not exists public.admin_actions (
  id          uuid primary key default gen_random_uuid(),
  admin_id    uuid not null references public.profiles(id),
  pagamento_id uuid references public.pagamentos_presentes(id),
  presente_id  uuid references public.presentes(id),
  acao        text not null check (acao in ('cancelar', 'reembolsar', 'desativar', 'ativar')),
  motivo      text,
  gateway_raw jsonb,
  created_at  timestamptz not null default now()
);

alter table public.admin_actions enable row level security;
create policy "Admin vê log" on public.admin_actions for select using (true);
```

### 5.3 Enriquecimento de processed_notifications
```sql
-- Adicionar campos úteis para diagnóstico no admin
alter table public.processed_notifications
  add column if not exists topic         text,
  add column if not exists resource_id   text,
  add column if not exists result        text,
  add column if not exists status_mapeado text,
  add column if not exists pagamento_id   uuid references public.pagamentos_presentes(id),
  add column if not exists presente_id    uuid references public.presentes(id),
  add column if not exists error         text;
```

---

## 6. ENDPOINTS API A SEREM CRIADOS

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| `POST` | `/api/admin/pagamentos/:id/cancelar` | Admin | Cancela order pendente no MP |
| `POST` | `/api/admin/pagamentos/:id/reembolsar` | Admin | Reembolsa pagamento aprovado no MP |
| `POST` | `/api/admin/pagamentos/:id/desativar-presente` | Admin | Desativa presente sem reembolso |
| `GET` | `/api/admin/solicitacoes` | Admin | Lista solicitações de usuários pendentes |
| `POST` | `/api/admin/solicitacoes/:id/resolver` | Admin | Aprova/rejeita solicitação de usuário |
| `POST` | `/api/pagamentos/:id/solicitar-acao` | Usuário | Solicita cancelamento/reembolso |
| `GET` | `/api/pagamentos/presente/:presenteId` | Usuário | Lista histórico de pagamentos do presente |

---

## 7. TELAS DO ADMIN — WIRE

```
/admin/pagamentos/one-time
┌─────────────────────────────────────────────────────────────┐
│  Pagamentos One-time     [Aprovado: R$1.2k] [Pendente: R$300] [Falhou: R$50]  │
├─────────────────────────────────────────────────────────────┤
│  [Assinaturas] [One-time*] [Webhooks]          [Exportar CSV] │
├─────────────────────────────────────────────────────────────┤
│  [Status ▼] [Tipo ▼] [Método ▼] [Filtrar]                   │
├─────────────────────────────────────────────────────────────┤
│  Presente      │ Usuário  │ Valor │ Método  │ Status │ Ações         │
│  ──────────────┼──────────┼───────┼─────────┼────────┼───────────────│
│  Ana → João    │ ana@...  │ R$79  │ mp_pix  │ 🟡Pend │ [Cancelar]    │
│  Pedro → Lu    │ pedro@.. │ R$129 │ mp_cart │ 🟢Aprov│ [Reembolsar]  │
│  ...           │ ...      │ ...   │ ...     │ 🔴Falh │ —             │
└─────────────────────────────────────────────────────────────┘

/admin/pagamentos/transacao/:id
┌─────────────────────────────────────────────────────────────┐
│  ← Voltar para pagamentos                                    │
│  Transação #uuid-xxxx                                        │
├─────────────────────────────────────────────────────────────┤
│  [🟢 Aprovado]    [R$79]    [PIX]    [One-time]              │
├─────────────────────────────────────────────────────────────┤
│  Presente: Ana → João                                        │
│  Usuário: ana@email.com                                      │
│  Status presente: ✅ Ativo                                   │
├─────────────────────────────────────────────────────────────┤
│  [Cancelar order]  [Reembolsar]  [Desativar presente]       │
│  (apenas botões aplicáveis ao status atual são visíveis)     │
├─────────────────────────────────────────────────────────────┤
│  Gateway Response                                            │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ status: approved                                      │  │
│  │ payment_method: pix                                   │  │
│  │ date_approved: 2026-05-28T05:00:00Z                   │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 8. CRITÉRIOS DE ACEITAÇÃO (Definition of Done)

- [ ] Admin pode cancelar order pendente com 1 clique + confirmação
- [ ] Admin pode reembolsar pagamento aprovado com 1 clique + confirmação
- [ ] Admin pode desativar presente manualmente (sem reembolso)
- [ ] Página de detalhe interpreta `gateway_raw` em cards legíveis
- [ ] Webhooks listam topic, resource_id, result, status mapeado
- [ ] Dashboard do usuário mostra histórico de pagamentos do presente
- [ ] Usuário pode solicitar cancelamento de pagamento pendente
- [ ] Usuário pode solicitar reembolso de pagamento aprovado
- [ ] Admin visualiza solicitações pendentes em dashboard dedicado
- [ ] Todos os endpoints têm `requireAdmin` ou `requireUser` apropriado
- [ ] Rate limiting aplicado nos novos endpoints admin
- [ ] Testes unitários cobrem os novos endpoints

---

## 9. NOTAS PARA O DEV

1. **Mercado Pago — Cancelar order**: A Orders API v1 pode não expor endpoint de cancelamento direto. Se não existir, usar `DELETE` ou `POST` com `status=cancelled` conforme docs. Se impossível, a ação de "cancelar" no admin apenas atualiza o status local para `falhou` e não chama MP.
2. **Mercado Pago — Reembolso**: Usar `POST /v1/payments/{id}/refunds`. Requer `amount` (parcial ou total). Validar se o payment está em status `approved`.
3. **UI/UX**: Os botões de ação devem ser **vermelhos** (perigosos) e ter **modal de confirmação** com texto explícito das consequências.
4. **Segurança**: Todo endpoint admin deve validar que o pagamento pertence ao tenant/scope correto (não confiar apenas no ID da URL).
