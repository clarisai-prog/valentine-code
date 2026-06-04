# Auditoria — páginas em `app/` (rotas de UI)

**Data:** 2026-06-02 · **Contexto:** mesmo processo aplicado em `app/api` (route groups por setor), agora avaliado para as **páginas** de `app/`. **Esta auditoria NÃO move nem remove nada** — apenas mapeia o estado e a viabilidade. Decisão da Carolina nesta rodada: **só auditar, sem refatorar**.

**Método:** inventário de `page.tsx`/`layout.tsx`/arquivos especiais; `grep` de navegação (`href=`, `router.push/replace`, `redirect(`, `<Link>`) por segmento em `app/ components/ lib/`; rastreio dos pontos de entrada reais (inclui redirects do Mercado Pago e links externos do destinatário).

**Lente de papéis (3 níveis):** `admin` (Carolina) · `criador` (login + wizard) · `destinatário` (abre o presente por link). Ver [[project_papeis_usuario]].

---

## 0. Inventário

- **23 páginas** (`page.tsx`) fora de `app/api`.
- **Apenas 2 layouts:** `app/layout.tsx` (raiz, aplica a tudo) e `app/admin/layout.tsx`. Nenhum layout intermediário.
- Arquivos especiais: `error.tsx`, `global-error.tsx`, `loading.tsx`, `not-found.tsx` na raiz; `admin/error.tsx`, `admin/usuarios/error.tsx`.
- Arquivos de raiz não-rota: `page.tsx` (landing), `robots.ts`, `sitemap.ts`, `globals.css`, `favicon.ico`.

| Rota (URL) | Papel | Entrada |
|---|---|---|
| `/` (landing) | público | direto |
| `auth`, `auth/redefinir-senha` | conta/criador | links (3 refs) |
| `criar` | criador | nav (8 refs) — wizard |
| `dashboard`, `dashboard/revisar/[id]` | criador | nav (5 refs) |
| `checkout` | criador | `router.push('/checkout?presenteId=…')` (`criar/page.tsx:103`) |
| `comprovante/[id]` | criador | `href=/comprovante/${pagamentoId}` (`PresenteAtelierCard:386`) |
| `p/[slug]` | **destinatário** | **link externo** (compartilhado) — sem nav interna (esperado) |
| `experiencia/preview` | destinatário (preview) | **nenhuma** ⚠️ |
| `privacy`, `terms` | público/legal | links (5/3 refs) |
| `admin/**` (12 páginas) | admin | `admin/layout.tsx` próprio |

---

## A. Pontos de atenção

### A1. `experiencia/preview` — **órfão provável** 🟡
- `app/experiencia/preview/page.tsx` + `ExperienciaPreviewClient.tsx`. **Sem nenhuma navegação de entrada** (a única ocorrência de "experiencia" fora da pasta é um **comentário** em `lib/presente/normalize.ts:5`).
- É um **harness de preview** dos templates do presente: importa `@/app/p/[slug]/_components/TemplateRouter_universo`.
- **Recomendação:** confirmar se é ferramenta interna/dev intencional. Se sim, manter (documentar como tal). Se for resíduo, candidato a remoção numa etapa à parte. **Não** remover sem confirmar — pode ser usada manualmente via URL.

---

## B. Rotas que parecem sem uso, mas estão VIVAS (manter)

Diferente do `app/api`, **não há páginas duplicadas nem mortas** aqui. As que aparecem com "0 refs de navegação" são alcançadas por outro caminho:

- **`checkout`** — `router.push('/checkout?presenteId=…')` (`criar/page.tsx:103`); também `back_url` de erro do MP (`StatusScreenBrick.tsx:39`). Viva.
- **`comprovante/[id]`** — `href={\`/comprovante/${data.pagamentoId}\`}` (`PresenteAtelierCard:386`). Viva.
- **`p/[slug]`** — **rota de entrega ao destinatário**, aberta por **link externo** compartilhado. 0 ref interna é o esperado, **não** é morta. (É também o subtree em refactor WIP — ver C.)
- **`admin/usuarios` (página)** — server component que lê `supabaseAdmin` direto; **viva**. ⚠️ Não confundir com a *API* `admin/usuarios` (essa sim morta — ver `auditoria-api-duplicadas.md`).

---

## C. Viabilidade do route-group por setor (DIFERIDO — não executado)

Tecnicamente **viável** (URLs e layouts permanecem intactos, pois só existem os layouts raiz+admin), porém com **ressalvas que o `app/api` não tinha**:

| Aspecto | `app/api` (feito) | `app/` (páginas) |
|---|---|---|
| Layouts afetados | nenhum | nenhum ✅ |
| URLs / SEO | intactas | intactas ✅ |
| **Imports a reescrever** | **0** (`@/lib/*`) | **44** `@/app/<seg>/…` ⚠️ |
| `git mv` puro? | sim | **não** (reescreve imports) |
| Conflito com WIP | nenhum | **`p/[slug]` em refactor ativo** 🔴 |
| Ganho organizacional | alto (~26 segmentos) | baixo (~9 segmentos, já enxuto) |

**1. 44 imports `@/app/<segmento>/…` quebrariam** (alias absoluto referencia o caminho físico, que o grupo altera):
- `@/app/criar/…` → `@/app/(criador)/criar/…` (37 ocorrências, quase todas internas ao subtree do wizard).
- `@/app/dashboard/…` → `@/app/(criador)/dashboard/…` (5).
- `@/app/p/…` → `@/app/(presente)/p/…` (2; inclui o cross-import `experiencia/preview → p/[slug]/_components/TemplateRouter_universo`).
Reescrita é mecânica (sed por prefixo), mas é **mudança de código**, não o `git mv` limpo do API.

**2. `p/[slug]` está com rename WIP em andamento** (`_components/templates/` → `_components/Templates_Universos/`, `templateRouter.tsx` → `TemplateRouter_universo.tsx`; vários ` D` + arquivos novos não commitados). Movê-lo agora **embola** com esse trabalho → **excluir `p/` do refactor** até o WIP ser commitado.

### Taxonomia proposta (para quando/se executar)
`admin/` permanece literal. Demais segmentos → 5 grupos:

| Route group | Segmentos | Papel |
|---|---|---|
| `(conta)` | `auth` | conta/criador |
| `(criador)` | `criar` · `dashboard` | criador |
| `(pagamento)` | `checkout` · `comprovante` | criador (pagamento) |
| `(presente)` | `experiencia` · `p` *(p diferido)* | destinatário |
| `(institucional)` | `privacy` · `terms` | público/legal |
| _(raiz, não move)_ | `page.tsx` (landing) · `robots.ts` · `sitemap.ts` · `layout.tsx` · `error/loading/not-found` | — |

> Espelha os setores do `app/api` e a lente de papéis. Execução exigiria: `git mv` dos segmentos + reescrita dos 44 imports + `next build` p/ regenerar `.next/types` + verificação (build/typecheck/testes/manifest de rotas idêntico).

---

## Resumo executivo

| Item | Conclusão |
|---|---|
| Páginas mortas | **0** |
| Páginas duplicadas | **0** (duplicação EN/PT era só de API) |
| Órfão a confirmar | `experiencia/preview` (sem nav de entrada) |
| Falsos "mortos" (vivos) | `checkout`, `comprovante`, `p/[slug]`, página `admin/usuarios` |
| Refactor por setor | **viável**, porém baixo ganho + 44 imports a reescrever + `p/` em WIP → **diferido** |

> Nenhuma ação estrutural executada nesta rodada. Pré-requisito para refatorar depois: commitar o WIP de `p/[slug]` primeiro.
