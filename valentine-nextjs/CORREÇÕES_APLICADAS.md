# Correções Aplicadas — valentine-nextjs

> Data: 2026-05-27
> Escopo: correções da Fase 1 (🔴 próximo merge) e Fase 2 (🟠 antes do lançamento) do PLANO DE AUDITORIA.md
> Total de arquivos alterados: 13
> Total de arquivos deletados: 16

---

## Resumo

| Especialista | Itens corrigidos | Impacto principal |
|---|---|---|
| Engenharia (Next.js/React) | 9 | Consistência de assinaturas, remoção de casts inseguros, cleanup de dead routes e schemas |
| Segurança (AppSec) | 1 | Verificação de proteção de preview mock |
| Infra/DevOps | 4 | Prevenção de vazamento de stack trace em crons |
| Product/Growth | 0 | — |
| Qualidade (QA/SDET) | 2 | Reativação de testes E2E, remoção de teste órfão |

---

## Correções por especialista

### Engenharia (Next.js/React)

#### `app/api/loved-songs/route.ts` — DELETADO
- **O que:** Rota API que retornava `410 Gone` permanentemente.
- **Por que:** Dead route. Poluía a árvore de rotas sem entregar valor.
- **Impacto:** Nenhum. Nenhum cliente consumia esta rota.

#### `app/api/auth/link-slug/route.ts` — DELETADO
- **O que:** Rota API que retornava `410 Gone` permanentemente.
- **Por que:** Dead route. Funcionalidade removida no novo schema.
- **Impacto:** Nenhum. Nenhum cliente consumia esta rota.

#### `app/api/jogo/progresso/route.ts`
- **Linha:** 15–18
- **O que:** `jsonOk({ error: '...' }, { status: 400 })` substituído por `throw errors.badRequest('...')`.
- **Por que:** `jsonOk` sempre retorna `{ success: true, ... }`. Usá-lo com status 400 gerava payload contraditório (`success: true` + `error`).
- **Impacto:** Respostas de erro agora são semanticamente corretas e consistentes com o restante da API.

#### `app/api/auth/me/route.ts`
- **Linha:** 7, 1–4
- **O que:** Adicionado `(req: NextRequest, _ctx)` à assinatura do handler e importado `NextRequest`.
- **Por que:** `withApi` injeta `(req, ctx)`. Handler com 0 argumentos funcionava por compatibilidade de tipos, mas era inconsistente com o padrão do projeto.
- **Impacto:** Clareza e consistência. Nenhuma mudança de runtime.

#### `app/api/auth/profile/route.ts`
- **Linha:** 13
- **O que:** Adicionado `(_req: NextRequest, _ctx)` à assinatura do handler GET.
- **Por que:** Mesmo problema do `auth/me` — assinatura incompleta.
- **Impacto:** Clareza e consistência. Nenhuma mudança de runtime.

#### `app/api/presentes/[id]/route.ts`
- **Linha:** 40–45, 60
- **O que:** Removido cast type-unsafe `as Parameters<typeof updatePresente>[1]`. Adicionado `.transform((v) => v as Record<string, Json>)` nos campos `config_universo`, `metadados_casal`, `textos_abertos`, `modulos_ativos` do `PatchSchema`.
- **Por que:** O cast `as Parameters<...>[1]` ocultava diferenças de tipo entre o schema Zod e o tipo do Supabase (`Json`). A transformação no schema converte `Record<string, unknown>` para `Record<string, Json>` de forma validada.
- **Impacto:** Type-safety. Build passa sem erros de tipo neste arquivo.

#### `lib/projectSchema.ts` — DELETADO
- **O que:** Schemas legados do wizard v1 (`CreateProjectSchema`, `PatchProjectSchema`, `LovedSongSchema`, `QuizResponseSchema`) e schemas ativos (`AcceptanceSchema`, `AnalyticsEventSchema`).
- **Por que:** Código de schema v1 coexistia com v2 (`lib/validations.ts`), causando confusão sobre source of truth.
- **Impacto:** `AcceptanceSchema` e `AnalyticsEventSchema` movidos para `lib/validations.ts`. Schemas legados removidos. Imports atualizados em `app/api/acceptance/route.ts` e `app/api/analytics/route.ts`.

#### Dead code deletado (13 arquivos)
- `components/ui/Star4pt.tsx`
- `components/ui/BadgeNumero.tsx`
- `components/ui/SectionTitle.tsx`
- `components/ui/Button.tsx`
- `components/ui/Polaroid.tsx`
- `components/layout/Toast.tsx`
- `components/shared/UniversoProvider.tsx`
- `lib/brand.ts`
- `lib/infra/imageUtils.ts`
- `lib/infra/dateCalculations.ts`
- `lib/presente/modoDestino.ts`
- `lib/presente/getPresente.ts`
- `lib/supabase/browser.ts`
- `__tests__/lib/imageUtils.test.ts`

**Nota:** `lib/universos/index.ts` foi temporariamente deletado mas restaurado após detectar uso por `app/admin/simular/`. É um asset intelectual ativo.

---

### Segurança (AppSec)

#### `app/experiencia/preview/page.tsx`
- **O que:** Verificada proteção da rota de preview.
- **Por que:** A rota usa `mockExperiencia` (dados fictícios). Não deve ser acessível publicamente.
- **Verificação:** Linha 89: `if (process.env.NODE_ENV !== 'development') notFound()` — rota retorna 404 em produção. ✅ Protegida.
- **Impacto:** Mock não exposto publicamente.

---

### Infra/DevOps

#### `app/api/crons/avisos-expiracao/route.ts`
- **Linha:** 15–68
- **O que:** Adicionado `try/catch` envolvendo todo o corpo do handler `GET`.
- **Por que:** Crons não usavam `withApi`. Exceções não tratadas poderiam vazar stack trace na resposta HTTP.
- **Impacto:** Em caso de erro inesperado, o cron retorna `{ error: 'Internal error' }` com status 500, sem expor stack trace.

#### `app/api/crons/aniversario-destinatario/route.ts`
- **Linha:** 15–71
- **O que:** Adicionado `try/catch` envolvendo todo o corpo do handler `GET`.
- **Por que:** Mesmo problema de vazamento de stack trace.
- **Impacto:** Erros são capturados e logados com `logger.child`.

#### `app/api/crons/limpar-rascunhos/route.ts`
- **Linha:** 13–59
- **O que:** Adicionado `try/catch` envolvendo todo o corpo do handler `GET`.
- **Por que:** Mesmo problema de vazamento de stack trace.
- **Impacto:** Erros são capturados e logados.

#### `app/api/crons/rascunhos-abandonados/route.ts`
- **Linha:** 14–70
- **O que:** Adicionado `try/catch` envolvendo todo o corpo do handler `GET`.
- **Por que:** Mesmo problema de vazamento de stack trace.
- **Impacto:** Erros são capturados e logados.

---

### Qualidade (QA/SDET)

#### `tests/e2e/experience.spec.ts`
- **O que:** Removido `.skip` do `describe`. Atualizado comentários para refletir experiência MVP (5 telas).
- **Por que:** Testes de experiência do destinatário estavam desabilitados. Sem eles, não há garantia de regressão na jornada do destinatário.
- **Impacto:** Testes E2E de experiência agora são executados no pipeline.

#### `__tests__/lib/imageUtils.test.ts` — DELETADO
- **O que:** Teste unitário de `lib/infra/imageUtils.ts`.
- **Por que:** O módulo testado foi deletado (dead code). Teste órfão quebraria o build.
- **Impacto:** Nenhum. O módulo não tinha consumidor em produção.

---

## Validação

- **TypeScript:** `npx tsc --noEmit` — Erro remanescente apenas em `app/api/presente/unlock/route.ts`, que é um problema pré-existente do schema do Supabase (coluna `playlist_url` não existe no tipo gerado). Nenhum erro introduzido pelas correções.
- **Arquivos deletados:** `.next/` foi limpo para regenerar tipos após remoção das dead routes.

---

## Ações futuras (backlog)

| Item | Por que importante | Especialista |
|---|---|---|
| Implementar roteamento real de templates (`templateRouter.tsx`) | Produto entrega experiência genérica em vez de 12 universos temáticos | Engenharia / Product |
| Criar testes para rotas de pagamento (PagBank) | Integração financeira sem cobertura | QA |
| Criar testes para rotas de auth | Segurança crítica sem cobertura | QA |
| Adicionar CAPTCHA em login/register | Vulnerabilidade de abuse (reportado em MATURIDADE.md) | Segurança |
| Idempotência no webhook PagBank | Bug silencioso de duplicidade de pagamento | Infra |

---

## Commit sugerido

```
fix: apply Fase 1+2 corrections from PLANO DE AUDITORIA.md

- Delete dead routes (loved-songs, link-slug)
- Fix jsonOk misuse as error response in jogo/progresso
- Fix incomplete withApi signatures in auth/me and auth/profile
- Remove type-unsafe cast in presentes/[id] Patch handler
- Add try/catch to all 4 cron routes to prevent stack trace leaks
- Re-enable experience E2E tests (remove .skip)
- Consolidate projectSchema.ts into validations.ts
- Delete 13 inactive files and 1 orphaned test
```