# Auditoria Frontend — Plano de Correção Dashboard & NavBar

**Data:** 2026-05-23  
**Autor:** Claude (frontend specialist)  
**Arquivo analisado:** `correcao-dashboard-navbar.md`  
**Escopo:** `NavBar.tsx`, `app/dashboard/page.tsx`, `components/dashboard/DashboardHeader.tsx` (novo)

---

## Veredito Geral

O plano é **coerente e bem direcionado**. Resolve os dois problemas identificados (desconexão visual do dashboard e âncoras quebradas) usando padrões já existentes no projeto (`WizardHeader`, variáveis `wiz-*`, early-return da NavBar). Não há risco de quebrar lógica de negócio — o polling do dashboard, auth, hooks e cards permanecem intactos.

---

## Pontos Positivos

| # | Item | Justificativa |
|---|------|---------------|
| 1 | **Links absolutos na NavBar** | Transformar `href="#como-funciona"` em `LANDING_URL + hash` resolve o problema em **todas** as páginas do app (dashboard, auth, admin, etc.), não apenas no dashboard. Escopo global correto. |
| 2 | **Early-return da NavBar no `/dashboard`** | Espelha o padrão já existente para `/criar` e `/p/` (`NavBar.tsx:21-23`). Consistente com a arquitetura atual. |
| 3 | **Wrapper `wizard-theme` no dashboard** | O plano separa o `min-h-screen` de fundo creme do `max-w-2xl mx-auto` de conteúdo. Isso de fato elimina as barras pretas laterais que existem hoje. |
| 4 | **Skeleton com fundo creme** | Manter o loading state dentro do mesmo wrapper `wizard-theme` evita flash de tema escuro durante carregamento. |

---

## Problemas Técnicos Encontrados

### 1. Gap de 64px no topo do dashboard (⚠️ Regressão Visual)

**Local:** `app/layout.tsx:70`

O `RootLayout` aplica `pt-16` no `<div id="main">` para compensar a NavBar fixa:

```tsx
<div id="main" className="pt-16">{children}</div>
```

Se `/dashboard` for adicionado ao early-return da NavBar, esse padding continua empurrando o conteúdo 64px para baixo. O plano afirma que "o header fixo cobre essa área visualmente", mas isso não cancela o padding do fluxo normal — o conteúdo começaria **64px abaixo** do `DashboardHeader`, deixando um espaço morto estranho.

**Sugestão de correção:**
O wrapper do dashboard precisa compensar esse padding. A forma mais simples sem tocar no layout raiz é aplicar `-mt-16` (ou `marginTop: '-64px'`) no wrapper `wizard-theme` do dashboard.

```tsx
<div className="wizard-theme min-h-screen -mt-16" style={{ backgroundColor: 'var(--wiz-bg)' }}>
  <DashboardHeader />
  <main className="pt-20 pb-32 px-4 max-w-2xl mx-auto"> ... </main>
</div>
```

---

### 2. Duplicação de header (⚠️ Redundância de UI)

**Local:** `app/dashboard/page.tsx:80-109`

O dashboard atual já possui um `<header>` interno com:
- Título "Dashboard"
- Subtítulo com contagem de experiências
- Botões "Atualizar" e "+ Nova"

O plano propõe um `DashboardHeader` fixo com ações à direita ("Sair" e "+ Nova"), mas **não diz o que fazer** com o header interno existente. Se o `DashboardHeader` for criado sem remover/adaptar o header atual, teremos **duas barras de ações redundantes** — uma fixa no topo e outra logo abaixo do título.

**Sugestão de correção:**
Remova o `<header>` interno do `page.tsx` do dashboard e migre suas ações para o `DashboardHeader`, ou mantenha apenas o título + subtítulo dentro do `<main>` (sem os botões "Atualizar" e "+ Nova" que já estarão no header fixo).

---

## Coerência com a Estrutura Atual

| Aspecto | Avaliação |
|---------|-----------|
| **Stack** | Next.js 15 App Router, React 19, Tailwind v4, Framer Motion. Todos os tokens e padrões usados no plano existem no projeto. |
| **Tokens de cor** | As variáveis `wiz-*` estão definidas em `globals.css:154-166` e já são usadas em `WizardShell.tsx`, `auth/page.tsx` e no próprio `dashboard/page.tsx`. Uso consistente. |
| **NavBar** | O componente já utiliza `usePathname` e early-return. Adicionar `/dashboard` à condição é uma linha de código trivial e segura. |
| **Tailwind classes** | `z-nav`, `backdrop-blur-glass`, `bg-glass-mid`, `border-glass-border` etc. são tokens customizados válidos definidos em `tailwind.config.ts`. O plano propõe `z-50` no `DashboardHeader`, que é válido e comum. |
| **Acessibilidade** | O `DashboardHeader` deve incluir `aria-label` na navegação, conforme o padrão da NavBar atual. O plano não menciona isso — recomendo adicionar. |

---

## Riscos de Regressão (Baixos)

1. **Wizard (`/criar`)**: Zero risco. O plano não toca nos arquivos do wizard.
2. **Auth (`/auth`)**: Zero risco. A página auth já usa `wizard-theme` independentemente. A mudança na NavBar beneficia a auth também.
3. **Admin (`/admin`)**: Zero risco. O admin usa `AdminLayout.tsx` com `AdminNav` separada.
4. **Landing page (`/`)**: Zero risco. A landing usa a NavBar padrão e os links absolutos continuarão funcionando corretamente nela.

---

## Checklist de Ajustes Antes da Implementação

- [ ] Compensar `pt-16` do layout raiz com `-mt-16` no wrapper do dashboard.
- [ ] Remover ou adaptar o `<header>` interno do `dashboard/page.tsx` para evitar duplicação de ações.
- [ ] Adicionar `aria-label` no `<nav>` do `DashboardHeader` para acessibilidade.
- [ ] Verificar se `DashboardHeader` precisa de `aria-current="page"` no link ativo (se houver navegação interna).
- [ ] Confirmar que o skeleton de loading também usa `-mt-16` no wrapper.

---

## Conclusão

O plano é **válido para execução** desde que os dois ajustes técnicos acima sejam incorporados. Não há riscos arquiteturais ou de regressão funcional. As mudanças são puramente de apresentação (UI/UX) e estão alinhadas com o redesign light romantic já consolidado no wizard (`commit 4087638`).
