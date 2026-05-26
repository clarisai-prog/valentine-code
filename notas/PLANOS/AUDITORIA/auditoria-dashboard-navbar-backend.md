# Auditoria Backend — Plano de Correção Dashboard & NavBar

**Arquivo auditado:** `notas/PLANOS/correcao-dashboard-navbar.md`  
**Data:** 2026-05-23  
**Auditor:** Especialista Backend (Next.js 15 / Supabase / Server Actions)

---

## Veredito Executivo

**Plano coerente, correto e seguro. Não quebra nada existente.**

O plano é 100% frontend/UI. Não toca em API Routes, Server Actions, middleware, autenticação ou integrações externas (PagBank, Resend, Sentry, Upstash). O escopo de risco backend é zero.

---

## 1. Coerência com a Estrutura Atual

| Item | Status | Evidência no código |
|------|--------|---------------------|
| **Tokens `wizard-theme` e `wiz-*`** | Já existem e estão corretos | `app/globals.css:154-168` — variáveis CSS isoladas do tema escuro principal |
| **Links absolutos na NavBar** | Fix necessário e bem direcionado | `components/NavBar.tsx:26-29` usa `href: '#como-funciona'` (âncora relativa, quebrada dentro do app) |
| **Early-return da NavBar** | Padrão já estabelecido | `NavBar.tsx:23` já esconde em `/p/` e `/criar`; adicionar `/dashboard` segue a mesma lógica |
| **DashboardHeader próprio** | Linguagem visual já validada | `components/wizard/WizardHeader.tsx` usa exatamente o mesmo padrão: `fixed`, `z-50`, `h-16`, fundo `var(--wiz-card)`, borda `var(--wiz-border)` |
| **Wrapper `wizard-theme` no dashboard** | **Já está parcialmente implementado** | `app/dashboard/page.tsx:51-68` (skeleton) e `75-79` (conteúdo) já usam `className="wizard-theme min-h-screen"` + `backgroundColor: 'var(--wiz-bg)'` |

**Observação chave:** o Passo 4 do plano (reestruturar layout do dashboard) descreve algo que já existe no código. O plano está documentando estado atual como se fosse alteração futura — não há problema, mas indica que o autor do plano pode não ter re-lido o arquivo `page.tsx` antes de escrever.

---

## 2. Pontos Não Cobertos pelo Plano (Polimento Incompleto)

Não são regressões, mas geram inconsistência visual se ignorados:

### 2.1 Skeleton de loading sem `DashboardHeader`
O skeleton (linhas 51–68 de `page.tsx`) não renderiza o header fixo. Como o header será `position: fixed`, o conteúdo do skeleton precisa de `pt-16` ou `pt-20` para não ser coberto. O plano menciona isso lateralmente, mas não deixa explícito no código.

### 2.2 Botão "Sair" no `DashboardHeader`
O plano propõe um botão de logout no header. Isso exige importar `useAuth` no novo componente — trivial, mas o plano omite a dependência de hook.

### 2.3 Duplicação de ação "+ Nova"
O dashboard atual já possui link "+ Nova" dentro do `<header>` interno do conteúdo (`page.tsx:102-109`). Se o `DashboardHeader` também tiver "+ Nova", haverá duas entradas para a mesma ação. O plano não define se remove o botão interno.

### 2.4 `themeColor` do viewport
`app/layout.tsx:51` define `themeColor: '#0D0510'` (escuro). No dashboard com fundo creme `#F5EDE0`, a barra de endereço em mobile fica visualmente desconectada. Não quebra funcionalidade, mas é uma inconsistência não mencionada.

### 2.5 `CookieBanner`
Renderizado no `layout.tsx` e provavelmente estilizado para o tema escuro padrão. Sobreposto ao fundo creme do dashboard, pode ficar visualmente estranho. Não quebra, mas o plano não cobre.

---

## 3. Riscos de Regressão

| Sistema | Risco | Justificativa |
|---------|-------|---------------|
| **Wizard (`/criar`)** | **Zero** | Nenhuma alteração toca em arquivos do wizard |
| **Autenticação (`useAuth`, Supabase)** | **Zero** | Hooks e providers permanecem intactos |
| **API Routes / Server Actions** | **Zero** | Nenhuma rota da API é modificada |
| **Integrações externas** | **Zero** | PagBank, Resend, Sentry, Upstash não são referenciados |
| **Proteção de rotas** | **Zero** | Middleware e redirecionamentos auth permanecem |
| **Componentes filhos do dashboard** | **Baixíssimo** | `AccountSettings`, `ProjectCard`, `EmptyDashboard`, `StatCard` não são alterados |

---

## 4. Conclusão e Recomendação Backend

O plano é **frontend-sólido**. Como backend, aprovo a execução sem reservas.

Se for implementar, ações sugeridas além do plano:

1. **Remover o `<header>` interno do `page.tsx`** (linhas 80–110) para evitar duplicação com o `DashboardHeader`.
2. **Ajustar o skeleton** para incluir `pt-20` ou renderizar um placeholder do `DashboardHeader` fixo.
3. **Revisar `CookieBanner`** se o fundo creme do dashboard expõe cores inconsistentes.

---

## 5. Checklist de Implementação (pós-auditoria)

- [ ] `components/NavBar.tsx` — links absolutos (`LANDING_URL + hash`)
- [ ] `components/NavBar.tsx` — early-return para `/dashboard`
- [ ] `components/dashboard/DashboardHeader.tsx` — criar componente
- [ ] `app/dashboard/page.tsx` — remover `<header>` interno duplicado
- [ ] `app/dashboard/page.tsx` — ajustar padding do skeleton para header fixo
- [ ] `app/layout.tsx` (opcional) — revisar `themeColor` dinâmico por rota
- [ ] `components/CookieBanner.tsx` (opcional) — tema light no contexto wizard-theme
- [ ] Verificação local: `/dashboard` carrega, fundo creme, header light, links NavBar absolutos funcionam, wizard não regrediu
