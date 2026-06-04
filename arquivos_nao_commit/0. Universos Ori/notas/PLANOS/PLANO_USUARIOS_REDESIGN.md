# Plano de Redesign — Tela de Usuários do Admin

> **Abordagem:** Partes incrementais, com deploy e verificação entre cada uma.
> **Data:** 2026-05-29
> **Status:** Em andamento

---

## PARTE 1 — Backend API + Tabela Enriquecida (Base)
**Objetivo:** API robusta com paginação/filtros + tabela nova com dados enriquecidos.
**Arquivos novos/modificados:** ~5
**Deploy após:** Sim ✅
**Testar:** Tabela carrega, filtros funcionam, sem regressão

- [x] Criar API route `/api/admin/users` com paginação, busca, filtros (role, status, hasGift, dateFrom, dateTo), sort
- [x] Criar API route `/api/admin/users/export` (CSV)
- [x] Criar componente `UserTable.tsx` — avatar (iniciais), nome+email+badge verificado, telefone, role badge colorido, presentes clicável, receita, status, último login, cadastro, ações dropdown
- [x] Criar componente `UserStatsCards.tsx` — 4 cards (total usuários, novos hoje, pagantes, ativos)
- [x] Refatorar `app/admin/usuarios/page.tsx` para usar API + novos componentes

---

## PARTE 2 — Filtros Avançados + Export CSV
**Objetivo:** Barra completa de filtros + exportação
**Arquivos novos/modificados:** ~3
**Deploy após:** Sim ✅
**Testar:** Filtros combinados funcionam, CSV baixa corretamente

- [ ] Criar componente `UserFilters.tsx` — busca unificada, role, status, presentes, plano, data
- [ ] Integrar filtros na API (`/api/admin/users`)
- [ ] Ativar export CSV com dados filtrados

---

## PARTE 3 — Drawer de Perfil Expandido
**Objetivo:** Perfil lateral com dados completos do usuário
**Arquivos novos/modificados:** ~4
**Deploy após:** Sim ✅
**Testar:** Drawer abre, mostra timeline, presentes, pagamentos, notas

- [ ] Criar API `/api/admin/users/[id]` com dados completos
- [ ] Criar componente `UserDrawer.tsx` — drawer lateral com tabs (dados, presentes, pagamentos, atividade)
- [ ] Timeline de atividade: cadastro → login → presente → pagamento
- [ ] Notas internas (campo editável)

---

## PARTE 4 — Ações Administrativas + Segurança
**Objetivo:** Dropdown de ações com segurança LGPD
**Arquivos novos/modificados:** ~5
**Deploy após:** Sim ✅
**Testar:** Cada ação funciona, audit trail registra

- [ ] API `/api/admin/users/[id]/block` e `/unblock`
- [ ] API `/api/admin/users/[id]/impersonate` (token temporário)
- [ ] Dropdown de ações: ver perfil, editar, resetar senha, ver presentes, ver pagamentos, enviar email, impersonar, bloquear, deletar
- [ ] Audit trail: tabela `admin_audit_log` com quem fez o quê e quando
- [ ] LGPD: CPF mascarado na tabela, token de impersonate temporário

---

## PARTE 5 — Polimento Final
**Objetivo:** UX refinada, responsivo, empty state, ordenação
**Arquivos novos/modificados:** ~3
**Deploy após:** Sim ✅
**Testar:** Mobile funciona, ordenação clicável, empty state ilustrado

- [ ] Ordenação clicável nas colunas (↑↓)
- [ ] Paginação por página: 10, 25, 50, 100
- [ ] Mobile: cards empilhados em vez de tabela
- [ ] Empty state ilustrado com mascote Ori
- [ ] Hover na linha com fundo rosado

---

## Checklist de Segurança/LGPD (aplicar em todas as partes)
- [ ] CPF mascarado em plaintext (123.***.***-00)
- [ ] Audit trail para ações destrutivas
- [ ] Confirmação modal para deletar/bloquear
- [ ] Impersonate só para admin
- [ ] Dados sensíveis sanitizados no frontend
