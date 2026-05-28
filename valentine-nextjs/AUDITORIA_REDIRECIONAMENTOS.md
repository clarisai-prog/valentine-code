# Auditoria de Redirecionamentos — Espaço AmOri

> Data: 2026-05-28
> Versão: v3
> Última atualização: pós-auditoria checkout Mercado Pago

---

## Resumo Executivo

| Métrica | Valor |
|---------|-------|
| Total de redirecionamentos ativos | 16 |
| Redirecionamentos duplicados | 0 |
| URLs hardcoded | 0 |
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
| 5 | `/admin/*` | `/` | `requireAdmin()` falha | `app/admin/layout.tsx` |

**Avaliação:** ✅ CORRETO. `app/page.tsx` foi simplificado para `return null`; o redirect de `/` é feito exclusivamente pelo `next.config.ts`.

---

## 4. Auth Callback (`app/auth/callback/route.ts`)

| # | Origem | Destino | Condição |
|---|--------|---------|----------|
| 6 | `code=...&type=recovery` | `/auth/redefinir-senha` | Código válido |
| 7 | `code=...` | `<baseUrl><next>` (default `/dashboard`) | Código válido, não recovery |
| 8 | code inválido/ausente | `/auth?erro=link-expirado` | Falha |

**Avaliação:** ✅ CORRETO. Trata recovery, sucesso e erro.

---

## 5. Client-side (`router.push/replace`)

| # | Origem | Destino | Condição | Arquivo |
|---|--------|---------|----------|---------|
| 9 | `/auth` (login) | `<next>` (default `/dashboard`) | Login OK | `app/auth/page.tsx` |
| 10 | `/auth` (register) | `<next>` (default `/dashboard`) | Cadastro OK | `app/auth/page.tsx` |
| 11 | `/auth/redefinir-senha` | `/dashboard` | Senha alterada OK | `app/auth/redefinir-senha/page.tsx` |
| 12 | `/auth/redefinir-senha` | `/auth?modo=esqueci` | Link expirado | `app/auth/redefinir-senha/page.tsx` |
| 13 | `/dashboard` (Conta) | `/?conta=deletada` | Conta deletada | `app/dashboard/_components/AccountSettings.tsx` |
| 14 | Admin projetos | `/admin/projetos` | Após exclusão | `components/admin/AdminProjectActions.tsx` |
| 15 | Checkout (PIX/cartão aprovado) | `/dashboard` | Pagamento confirmado | `StepCheckout.tsx` + `PagamentoDrawer.tsx` |
| 16 | Webhook Mercado Pago | `/api/mercadopago/webhook` | Recebe notificações | `app/api/mercadopago/webhook/route.ts` |

**Avaliação:** ✅ CORRETO. Fluxos de auth cobertos.

---

## 6. Hard redirects (`window.location`)

| # | Origem | Destino | Condição | Arquivo |
|---|--------|---------|----------|---------|
| 15 | Dashboard/Admin | `NEXT_PUBLIC_LANDING_URL` (env, fallback `https://espacoamori.com`) | Logout | `app/dashboard/_components/DashboardSidebarV2.tsx` |
| 16 | Navbar pública | `NEXT_PUBLIC_LANDING_URL` (env, fallback `https://espacoamori.com`) | Logout | `components/layout/NavBar.tsx` |

**Avaliação:** ✅ CORRETO. Ambos leem de `process.env.NEXT_PUBLIC_LANDING_URL`, não há mais URL hardcoded.

---

## 7. Links internos (navegação)

| Origem | Destino | Tipo |
|--------|---------|------|
| NavBar logo | `NEXT_PUBLIC_LANDING_URL` | `a href` |
| NavBar links | `NEXT_PUBLIC_LANDING_URL#como-funciona` | `a href` |
| DashboardSidebar logo | `NEXT_PUBLIC_LANDING_URL` | `a href` |
| DashboardSidebar CTA | `/criar` | `Link` (Next.js) |
| PresenteAtelierCard | `/comprovante/[id]` | `Link` (Next.js) |

**Avaliação:** ✅ CORRETO. Todos os links da landing page usam a variável de ambiente.

---

## Achados e Recomendações

### 🟢 Saudável: Não há redirecionamentos duplicados
- `app/page.tsx` foi simplificado para `return null` (v1 alertava duplicação com `next.config.ts`).

### 🟢 Saudável: Não há URLs hardcoded
- `NavBar.tsx` e `DashboardSidebarV2.tsx` agora leem `NEXT_PUBLIC_LANDING_URL` do env.

### 🟡 Atenção: CSP connect-src
- `next.config.ts` permite `https://www.espacoamori.com` e `https://espacoamori.com`.
- **Recomendação:** Manter ambos até consolidar o domínio canonical.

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
  Dashboard >>> NEXT_PUBLIC_LANDING_URL
  Navbar >>> NEXT_PUBLIC_LANDING_URL

Preview Vercel:
  *.vercel.app/* >>> https://app.espacoamori.com/* (301)
```

---

*Auditoria atualizada em 2026-05-28. Todas as correções de redirecionamentos foram aplicadas e deployadas. Checkout Mercado Pago ativo em produção.*
