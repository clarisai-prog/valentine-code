# Auditoria de Redirecionamentos — Espaço AmOri

> Data: 2026-05-27
> Versão: v1

---

## Resumo Executivo

| Métrica | Valor |
|---------|-------|
| Total de redirecionamentos ativos | 17 |
| Redirecionamentos duplicados | 1 (`/` → landing) |
| URLs hardcoded | 2 (NavBar, DashboardSidebarV2) |
| Proteções de rota | 3 |
| Loops potenciais | 0 |

---

## 1. Middleware (`middleware.ts`)

| # | Origem | Destino | Condição | Tipo |
|---|--------|---------|----------|------|
| 1 | `*.vercel.app` | `https://app.espacoamori.com` + path | Produção + host `.vercel.app` | 301 permanent |
| 2 | `/criar`, `/dashboard`, `/admin/*` | `/auth?next=<path>` | Não autenticado | 302 temporário |
| 3 | `/admin`, `/admin/*` | `/` | Autenticado mas não admin | 302 temporário |

**Avaliação:** ✅ CORRETO. Protege rotas autenticadas e canonicaliza domínio em produção.

---

## 2. Config (`next.config.ts`)

| # | Origem | Destino | Tipo |
|---|--------|---------|------|
| 4 | `/` | `LANDING_URL` (env, fallback `https://espacoamori.com`) | permanent: false |

**Avaliação:** ✅ CORRETO. Redirect no nível do Next.js, eficiente.

---

## 3. Server Components (`redirect()`)

| # | Origem | Destino | Condição | Arquivo |
|---|--------|---------|----------|---------|
| 5 | `/` | `LANDING_URL` | Sempre | `app/page.tsx` |
| 6 | `/admin/*` | `/` | `requireAdmin()` falha | `app/admin/layout.tsx` |

**Avaliação:** ⚠️ ITEM 5 É DUPLICADO. `next.config.ts` já faz o mesmo redirect. `app/page.tsx` pode ser removido.

---

## 4. Auth Callback (`app/api/auth/callback/route.ts`)

| # | Origem | Destino | Condição |
|---|--------|---------|----------|
| 7 | `code=...&type=recovery` | `/auth/redefinir-senha` | Código válido |
| 8 | `code=...` | `<baseUrl><next>` (default `/dashboard`) | Código válido, não recovery |
| 9 | code inválido/ausente | `/auth?erro=link-expirado` | Falha |

**Avaliação:** ✅ CORRETO. Trata recovery, sucesso e erro.

---

## 5. Client-side (`router.push/replace`)

| # | Origem | Destino | Condição | Arquivo |
|---|--------|---------|----------|---------|
| 10 | `/auth` (login) | `<next>` (default `/dashboard`) | Login OK | `app/auth/page.tsx` |
| 11 | `/auth` (register) | `<next>` (default `/dashboard`) | Cadastro OK | `app/auth/page.tsx` |
| 12 | `/auth/redefinir-senha` | `/dashboard` | Senha alterada OK | `app/auth/redefinir-senha/page.tsx` |
| 13 | `/auth/redefinir-senha` | `/auth?modo=esqueci` | Link expirado | `app/auth/redefinir-senha/page.tsx` |
| 14 | `/dashboard` (Conta) | `/?conta=deletada` | Conta deletada | `app/dashboard/_components/AccountSettings.tsx` |
| 15 | Admin projetos | `/admin/projetos` | Após exclusão | `app/admin/_components/AdminProjectActions.tsx` |

**Avaliação:** ✅ CORRETO. Fluxos de auth cobertos.

---

## 6. Hard redirects (`window.location`)

| # | Origem | Destino | Condição | Arquivo |
|---|--------|---------|----------|---------|
| 16 | Dashboard/Admin | `https://www.espacoamori.com` | Logout | `app/dashboard/_components/DashboardSidebarV2.tsx` |
| 17 | Navbar pública | `https://www.espacoamori.com` | Logout | `components/layout/NavBar.tsx` |

**Avaliação:** ❌ URL HARDCODED. Ambos usam `https://www.espacoamori.com` hardcoded, mas o env `LANDING_URL` defaulta para `https://espacoamori.com` (sem `www.`). Isso causa inconsistência de domínio.

---

## 7. Links internos (navegação)

| Origem | Destino | Tipo |
|--------|---------|------|
| NavBar logo | `https://www.espacoamori.com` | `a href` |
| NavBar links | `https://www.espacoamori.com#como-funciona` | `a href` |
| DashboardSidebar logo | `https://www.espacoamori.com` | `a href` |
| DashboardSidebar CTA | `/criar` | `Link` (Next.js) |
| PresenteAtelierCard | `/comprovante/[id]` | `Link` (Next.js) |

**Avaliação:** ⚠️ Links da landing page hardcoded. Deveriam usar `LANDING_URL` do env.

---

## Achados e Recomendações

### 🔴 Crítico: Redirect duplicado de `/`
- `next.config.ts` já faz redirect de `/` → landing
- `app/page.tsx` faz o mesmo via `redirect()`
- **Recomendação:** Remover `app/page.tsx` ou simplificá-lo para não fazer redirect

### 🔴 Crítico: URLs hardcoded
- `NavBar.tsx:9` → `const LANDING_URL = 'https://www.espacoamori.com'`
- `DashboardSidebarV2.tsx:9` → `const LANDING_URL = 'https://www.espacoamori.com'`
- **Recomendação:** Ler do `process.env.NEXT_PUBLIC_LANDING_URL` ou usar `env.LANDING_URL` no server

### 🟡 Atenção: CSP connect-src
- `next.config.ts:26` permite `https://www.espacoamori.com` e `https://espacoamori.com`
- **Recomendação:** Manter ambos até consolidar o domínio canonical

### 🟢 Saudável: Não há loops
- `/` → landing (não volta)
- `/auth` → dashboard (não volta)
- Callbacks tratam erro sem loop

---

## Mapa visual dos fluxos principais

```
Usuário anônimo:
  / >>> LANDING_URL (next.config.ts)
  /criar >>> /auth?next=/criar (middleware)
  /dashboard >>> /auth?next=/dashboard (middleware)
  /admin >>> /auth?next=/admin (middleware)

Usuário autenticado:
  /auth >>> /dashboard (router.push após login)
  /admin (não-admin) >>> / (middleware)

OAuth callback:
  /auth/callback?code=...&type=recovery >>> /auth/redefinir-senha
  /auth/callback?code=... >>> /dashboard (ou ?next=)
  /auth/callback (erro) >>> /auth?erro=link-expirado

Logout:
  Dashboard >>> https://www.espacoamori.com (hardcoded)
  Navbar >>> https://www.espacoamori.com (hardcoded)

Preview Vercel:
  *.vercel.app/* >>> https://app.espacoamori.com/* (301)
```

---

*Auditoria gerada automaticamente a partir da análise do código.*
