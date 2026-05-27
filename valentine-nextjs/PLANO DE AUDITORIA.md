# Auditoria do Projeto — valentine-nextjs

> Data: 2026-05-27
> Escopo: análise estática de todo o código-fonte
> Arquivos auditados: 277 (excluindo `node_modules/` e `.next/`)
> Arquivos TS/TSX: 211
> Testes: 12 (8 unitários + 4 E2E)

---

## Resumo executivo

| Categoria | Itens encontrados | Ação imediata necessária |
|---|---|---|
| Arquivos inativos | 14 | Deletar / Avaliar |
| Duplicatas funcionais | 1 | Consolidar |
| Stubs em produção | 9 | Implementar / Remover |
| Código legado ou migrado | 5 | Corrigir / Remover |
| Lacunas de contrato | 12 | Documentar / Implementar |
| Testes ausentes ou desatualizados | 11 | Criar / Atualizar |

---

## Categoria 1 — Arquivos Inativos

### `components/ui/Star4pt.tsx`
**Status:** Inativo

**Motivo:** Componente React exportado mas nunca importado por nenhum outro arquivo do projeto.

**Último uso aparente:** Desconhecido. Não há referências em grep.

**Conteúdo relevante:** Componente de ícone SVG estilizado (estrela de 4 pontas).

**Recomendação:** Deletar ou mover para um diretório de assets caso seja usado futuramente.

**Justificativa:** Dead code. Ocupa espaço no bundle sem entregar valor.

---

### `components/ui/BadgeNumero.tsx`
**Status:** Inativo

**Motivo:** Componente React exportado mas nunca importado.

**Último uso aparente:** Desconhecido.

**Conteúdo relevante:** Componente de badge numérico com estilo visual.

**Recomendação:** Deletar.

**Justificativa:** Nenhuma referência. Provável remanescente de um design system anterior.

---

### `components/ui/SectionTitle.tsx`
**Status:** Inativo

**Motivo:** Componente React exportado mas nunca importado.

**Último uso aparente:** Desconhecido.

**Conteúdo relevante:** Componente de título de seção reutilizável.

**Recomendação:** Deletar.

**Justificativa:** Dead code. Os componentes de título são inline nas páginas.

---

### `components/ui/Button.tsx`
**Status:** Inativo

**Motivo:** Componente React exportado mas nunca importado. O projeto parece usar botões inline ou de outra biblioteca.

**Último uso aparente:** Desconhecido.

**Conteúdo relevante:** Componente de botão customizado.

**Recomendação:** Verificar se há botões sendo criados inline. Se sim, deletar. Se há intenção de padronizar, substituir todos os botões inline por este componente.

**Justificativa:** Inconsistência: um componente `Button` existe mas não é usado, enquanto botões são criados ad-hoc em várias páginas.

---

### `components/ui/Polaroid.tsx`
**Status:** Inativo

**Motivo:** Componente React exportado mas nunca importado.

**Último uso aparente:** Desconhecido.

**Conteúdo relevante:** Componente de card no estilo Polaroid.

**Recomendação:** Deletar.

**Justificativa:** Dead code. A galeria de fotos usa implementação própria.

---

### `components/layout/Toast.tsx`
**Status:** Inativo

**Motivo:** Componente de toast/toast notification exportado mas nunca importado.

**Último uso aparente:** Desconhecido.

**Conteúdo relevante:** Sistema de notificação toast.

**Recomendação:** Avaliar se o projeto precisa de toasts. Se sim, integrar nas páginas. Se não, deletar.

**Justificativa:** Toast é pattern comum em UX, mas inutilizado é dead code.

---

### `components/shared/UniversoProvider.tsx`
**Status:** Inativo

**Motivo:** Contexto React `UniversoProvider` exportado mas nunca importado. O hook `useUniversoOptional` também é exportado e não referenciado.

**Último uso aparente:** Desconhecido.

**Conteúdo relevante:** Provider de contexto para tema/universo.

**Recomendação:** Deletar. O projeto não usa contexto global de universo — cada página carrega seu próprio tema.

**Justificativa:** Provider órfão. Padrão atual é passar tema via props ou CSS vars scoped.

---

### `lib/brand.ts`
**Status:** Inativo

**Motivo:** Módulo de tokens de marca exportado mas nunca importado.

**Último uso aparente:** Desconhecido.

**Conteúdo relevante:** Definições de cores, fontes e sombras da marca.

**Recomendação:** Verificar se há duplicação com `DESIGN.md` ou `tailwind.config.ts`. Se sim, deletar. Se for source of truth diferente, consolidar.

**Justificativa:** O design system já está documentado em `DESIGN.md` e implementado em `tailwind.config.ts` + `globals.css`. Este arquivo parece ser um remnant.

---

### `lib/infra/imageUtils.ts`
**Status:** Inativo

**Motivo:** Funções de utilidade de imagem exportadas mas nunca importadas fora de `__tests__`.

**Último uso aparente:** Testes unitários em `__tests__/lib/imageUtils.test.ts`.

**Conteúdo relevante:** `validarArquivo`, `compressImage`.

**Recomendação:** Avaliar. Se `compressImage` e `validarArquivo` são usados no upload de fotos, deveriam ser importados em `app/api/upload/route.ts`. Se não são usados, deletar.

**Justificativa:** Upload parece ter sua própria lógica de validação (MIME + magic bytes). Duplicação ou obsolescência.

---

### `lib/infra/dateCalculations.ts`
**Status:** Inativo

**Motivo:** Toda a interface e funções exportadas (`calcDuration`, `calcSeason`, `calcMoonPhase`, `calcWeekday`, `calcFullMoonsSince`, `calcAchievements`, `calcCuriosities`, `calcWrappedStats`) nunca são importadas por outro módulo.

**Último uso aparente:** Desconhecido.

**Conteúdo relevante:** Cálculos astrológicos e de duração de relacionamento.

**Recomendação:** Deletar ou mover para um diretório de "algorithms" se forem usados nas telas de contador/curiosidades.

**Justificativa:** Dead code substancial (~234 linhas). Código bem escrito mas sem consumidor.

---

### `lib/presente/modoDestino.ts`
**Status:** Inativo

**Motivo:** Base de dados astrológica completa (`COMPATIBILIDADE` com 78 pares) nunca importada.

**Último uso aparente:** Desconhecido. O campo `modoDestino` nas configurações do universo parece ser apenas uma string descritiva agora.

**Conteúdo relevante:** `getCompatibilidade`, `COMPATIBILIDADE` Record.

**Recomendação:** Deletar. Se a funcionalidade de compatibilidade astral for reativada, os dados podem ser regenerados a partir de uma fonte externa.

**Justificativa:** ~778 linhas de dead code. Ocupa espaço no bundle sem uso.

---

### `lib/presente/getPresente.ts`
**Status:** Inativo

**Motivo:** Exporta `getPresente(hash)` com a mesma query de `getPresenteByHashWithRelations` em `presenteRepository.ts`, mas com `unstable_cache` do Next.js.

**Último uso aparente:** Nunca importado.

**Conteúdo relevante:** Query Supabase + cache.

**Recomendação:** Deletar. A versão em `presenteRepository.ts` já é a versão ativa.

**Justificativa:** Duplicata funcional (ver Categoria 2). A versão com cache foi abandonada.

---

### `lib/supabase/browser.ts`
**Status:** Inativo

**Motivo:** Cliente Supabase para browser exportado mas nunca importado.

**Último uso aparente:** Desconhecido.

**Conteúdo relevante:** `createBrowserClient`.

**Recomendação:** Verificar se há algum componente cliente que deveria usar este client em vez do server-side. Se o projeto usa sempre server actions/API routes, deletar.

**Justificativa:** O projeto usa `supabaseServer()` e `supabaseAdmin()` em quase todos os pontos. Browser client pode ser remanescente de arquitetura anterior.

---

### `lib/universos/index.ts`
**Status:** Inativo

**Motivo:** Exporta configurações de 12 universos mas nunca é importado por nenhum outro módulo.

**Último uso aparente:** Desconhecido.

**Conteúdo relevante:** Paletas, microcopys, descrições do Ori, configs de jogo por universo.

**Recomendação:** **Avaliar com cuidado.** Este é o source of truth dos universos. Se os dados foram copiados inline para outros arquivos, deletar. Se é necessário para templates futuros, manter.

**Justificativa:** Dead code por enquanto, mas é um asset intelectual valioso. Verificar antes de deletar.

---

## Categoria 2 — Duplicatas Funcionais

### `lib/presente/getPresente.ts`
**Duplicado com:** `lib/presente/presenteRepository.ts`

**Responsabilidade duplicada:** Busca de presente por `link_hash` com relações (`fotos`, `playlist_items`, `linha_tempo`, `conquistas`, `propostas`, `respostas_pergunta`, `mensagens_finais`).

**Versão mais atual:** `lib/presente/presenteRepository.ts` (função `getPresenteByHashWithRelations`).

**Recomendação:** Deletar `lib/presente/getPresente.ts`. A versão no repository é a ativa.

---

### `lib/projectSchema.ts` (parcial)
**Duplicado com:** `lib/validations.ts` (parcial)

**Responsabilidade duplicada:** Validação de schemas de presente. `lib/projectSchema.ts` define `SectionByType` e schemas de criação do wizard v1. `lib/validations.ts` define `presenteCreateSchema` e `profilePatchSchema` do wizard v2.

**Versão mais atual:** `lib/validations.ts` (wizard v2).

**Recomendação:** Manter `lib/projectSchema.ts` apenas para schemas ainda usados (`AcceptanceSchema`, `AnalyticsEventSchema`). Mover esses para `lib/validations.ts` e deletar `lib/projectSchema.ts`.

---

## Categoria 3 — Stubs e Mocks em Produção

### `lib/presente/mock.ts`
**O que retorna:** Objeto `mockExperiencia` completo com dados fictícios de um presente.

**Protegido por dev flag?** Não. É importado por `app/experiencia/preview/page.tsx`.

**Existe ticket/TODO?** Não documentado.

**Risco:** Baixo. A rota `/experiencia/preview` parece ser uma página de preview/dev. Não é importada em rotas de produção (entrega real ao destinatário).

**Recomendação:** Verificar se a rota `/experiencia/preview` está protegida por autenticação ou ambiente de desenvolvimento. Se estiver acessível publicamente, os dados mock expõem estrutura interna.

---

### `app/admin/simular/_mockData.ts`
**O que retorna:** Dados mock para simulação admin.

**Protegido por dev flag?** Não verificado. Importado por `app/admin/simular/preview/page.tsx`.

**Existe ticket/TODO?** Não.

**Risco:** Médio. Rotas admin devem ter middleware de autenticação `requireAdmin`.

**Recomendação:** Confirmar que a rota admin tem proteção de role.

---

### `app/p/[slug]/_components/templateRouter.tsx`
**O que retorna:** Comentário explícito: "MVP: experiência genérica para todos os universos". Ignora `ctx.universo.principal` e sempre renderiza `MvpExperience`.

**Protegido por dev flag?** Não. É o roteamento de produção da experiência do destinatário.

**Existe ticket/TODO?** Sim. Comentário "V2: roteamento por universo.principal com skins específicas".

**Risco:** 🔴 **Crítico.** Toda a proposta de valor do produto (12 universos temáticos) é reduzida a uma única experiência genérica. O criador paga por personalização que não existe.

**Recomendação:** Implementar roteamento real por universo ou, no mínimo, passar a paleta e fonte do universo para `MvpExperience`.

---

### `app/api/loved-songs/route.ts`
**O que retorna:** `410 Gone` — "Funcionalidade descartada no novo schema. O recurso 'músicas amadas' foi removido."

**Protegido por dev flag?** Não. É uma rota API ativa que retorna erro fixo.

**Existe ticket/TODO?** Não.

**Risco:** Baixo. Retorna 410, não quebra nada, mas polui a árvore de rotas.

**Recomendação:** Deletar. Se o frontend ainda chama esta rota, redirecionar para rota correta.

---

### `app/api/auth/link-slug/route.ts`
**O que retorna:** `410 Gone` — "Funcionalidade removida. No novo schema todo presente é criado com usuario_id preenchido pelo wizard."

**Protegido por dev flag?** Não.

**Existe ticket/TODO?** Não.

**Risco:** Baixo.

**Recomendação:** Deletar. Dead route.

---

### `app/api/pagbank/webhook/route.ts:139`
**O que retorna:** `// TODO (Phase 7): enviar e-mail de confirmação add-on`

**Protegido por dev flag?** Não.

**Existe ticket/TODO?** Sim, TODO inline.

**Risco:** Médio. O webhook funciona (atualiza banco), mas não notifica o usuário por e-mail quando um add-on é pago.

**Recomendação:** Implementar envio de e-mail ou remover o TODO.

---

### `app/criar/_components/steps/StepCheckout.tsx:81`
**O que retorna:** `// TODO: integrar PagBank.js para tokenizar o cartão no browser`

**Protegido por dev flag?** Não.

**Existe ticket/TODO?** Sim, TODO inline.

**Risco:** Baixo. O checkout atualmente usa PIX (funcional). Tokenização de cartão é feature futura.

**Recomendação:** Manter como backlog se cartão é roadmap. Documentar em issue.

---

### `app/criar/_components/UniverseCard.tsx:47`
**O que retorna:** Comentário: `{/* Ilustração (emoji placeholder — substituir por <Image> quando asset existir) */}`

**Protegido por dev flag?** Não.

**Existe ticket/TODO?** Comentário inline.

**Risco:** Baixo. Emoji é fallback funcional.

**Recomendação:** Substituir por assets PNG/SVG quando disponíveis.

---

### `app/criar/_components/OriPanel.tsx:35`
**O que retorna:** Comentário: `{/* Mascote placeholder (substituir por PNG quando asset existir) */}`

**Protegido por dev flag?** Não.

**Existe ticket/TODO?** Comentário inline.

**Risco:** Baixo. Placeholder visual.

**Recomendação:** Substituir por asset do mascote Ori quando disponível.

---

## Categoria 4 — Código Legado ou Migrado

### `lib/projectSchema.ts`
**Evidência de legado:** Schemas `CreateProjectSchema`, `PatchProjectSchema`, `LovedSongSchema`, `QuizResponseSchema` nunca importados. O wizard v2 usa `lib/validations.ts` (`presenteCreateSchema`, `profilePatchSchema`).

**Impacto:** Manutenção. Se alguém editar este arquivo achando que é o source of truth, criará divergência.

**Recomendação:** Mover `AcceptanceSchema` e `AnalyticsEventSchema` (ainda usados) para `lib/validations.ts` e deletar este arquivo.

---

### `scripts/migrate-legacy-to-amori.mjs`
**Evidência de legado:** Script de migração one-off.

**Impacto:** Baixo. Não é executado automaticamente.

**Recomendação:** Mover para pasta `scripts/archive/` ou deletar se a migração já foi executada.

---

### `app/api/projects/route.ts`
**Evidência de legado:** Rota `POST` retorna `errors.gone('Criação via /api/projects foi descontinuada. Use o wizard /api/wizard.')`. Rota `GET` faz `normalizePresenteToLegacy` para compatibilidade com schema antigo.

**Impacto:** Médio. Mantém um endpoint legado ativo que consome recursos.

**Recomendação:** Deprecar completamente (retornar 410 em GET também) e redirecionar frontend para `/api/wizard/*`.

---

### `app/criar/_hooks/useWizard.ts`
**Evidência de legado:** Função `migrateAndLoad(raw: DraftEnvelope)` ativa que migra dados de rascunhos antigos para o formato atual.

**Impacto:** Médio. Código de migração é executado em todo carregamento do wizard. Se não há mais rascunhos antigos, é overhead.

**Recomendação:** Adicionar métrica/telemetry para contar quantos rascunhos ainda passam por `migrateAndLoad`. Se zero por 30 dias, remover a função.

---

### `app/dashboard/_hooks/usePresentes.ts:24`
**Evidência de legado:** Comentário `// Onda B (null até migration 009+ + data_entrega preenchida)`.

**Impacto:** Baixo. Apenas comentário, mas indica que o estado de migração ainda é considerado na lógica.

**Recomendação:** Remover comentário se a migration 009 foi aplicada em todos os ambientes há mais de 30 dias.

---

## Categoria 5 — Lacunas de Contrato

### `lib/validations.ts`
**Tipo de lacuna:** Schemas exportados mas nunca importados.

**Itens afetados:**
- `zDiaMes` — nunca importado
- `zDataISO` — nunca importado
- `zTelefone` — nunca importado
- `zNome` — nunca importado (embora seja usado internamente em `presenteCreateSchema` e `profilePatchSchema`)
- `zUniversoId` — nunca importado
- `zMomentoTipo` — nunca importado

**Consequência:** Código morto que sugere funcionalidades planejadas mas não implementadas.

**Recomendação:** Remover exports de `zDiaMes`, `zDataISO`, `zTelefone`, `zUniversoId`, `zMomentoTipo` se não há plano de uso. Manter `zNome` se é primitivo reutilizável.

---

### `lib/projectSchema.ts`
**Tipo de lacuna:** Schemas exportados mas nunca importados.

**Itens afetados:**
- `CreateProjectSchema` — nunca importado
- `PatchProjectSchema` — nunca importado
- `LovedSongSchema` — nunca importado
- `QuizResponseSchema` — nunca importado

**Consequência:** Código de schema v1 ainda presente. Confusão sobre qual schema usar.

**Recomendação:** Deletar após mover `AcceptanceSchema` e `AnalyticsEventSchema` para `lib/validations.ts`.

---

### `lib/infra/dateCalculations.ts`
**Tipo de lacuna:** Toda a interface e funções inativas.

**Itens afetados:** `Duration`, `Season`, `MoonPhase`, `Achievement`, `Curiosity`, `WrappedStat`, `calcDuration`, `calcSeason`, `calcMoonPhase`, `calcWeekday`, `calcFullMoonsSince`, `calcAchievements`, `calcCuriosities`, `calcWrappedStats`.

**Consequência:** ~234 linhas de código bem escrito sem consumidor.

**Recomendação:** Deletar ou integrar nas telas de contador/curiosidades da experiência do destinatário.

---

### `lib/apiClient.ts`
**Tipo de lacuna:** Tipo `ApiSuccess<T>` exportado mas nunca importado fora do próprio arquivo.

**Consequência:** Tipo órfão.

**Recomendação:** Remover export se não há uso planejado.

---

### `lib/pagamento/pagbankClient.ts`
**Tipo de lacuna:** Classe `PagBankError` exportada mas nunca importada por outro módulo.

**Consequência:** A classe é usada internamente no arquivo, mas o export sugere que outro módulo deveria tratá-la (ex: middleware de erro ou handler de webhook).

**Recomendação:** Remover `export` e deixar `class PagBankError` local. Se outro módulo precisar fazer `instanceof PagBankError`, manter o export.

---

### `app/api/jogo/progresso/route.ts:15`
**Tipo de lacuna:** Uso semântico incorreto de helper de resposta.

**Itens afetados:** `jsonOk({ error: 'link_hash e nivel obrigatórios' }, { status: 400 })` e `jsonOk({ error: 'nivel deve ser 1, 2 ou 3' }, { status: 400 })`.

**Consequência:** `jsonOk` sempre retorna `{ success: true, ...data }`. Usá-lo com status 400 gera payload contraditório: `{ success: true, error: '...' }`.

**Recomendação:** Substituir por `throw errors.badRequest('...')` ou criar `jsonError`.

---

### `app/api/auth/me/route.ts:7`
**Tipo de lacuna:** Assinatura de handler incompleta.

**Itens afetados:** `withApi('auth.me', async () => {...})` — handler com 0 argumentos, mas `withApi` injeta `(req, ctx)`.

**Consequência:** Funciona por compatibilidade de assinatura TypeScript, mas é inconsistente com o padrão do projeto.

**Recomendação:** Adicionar `(req, ctx)` para clareza e consistência.

---

### `app/api/auth/profile/route.ts`
**Tipo de lacuna:** Assinatura de handler incompleta.

**Itens afetados:** `withApi('auth.profile.get', async () => {...})` — mesmo problema (0 args).

**Recomendação:** Adicionar `(req, ctx)`.

---

### `app/api/auth/link-slug/route.ts:5`
**Tipo de lacuna:** Rota sem parâmetro de request.

**Itens afetados:** `export function POST()` — não recebe `request`. Funciona por acaso, mas não segue padrão Next.js App Router.

**Recomendação:** Adicionar `(req: NextRequest)` ou deletar a rota (já é 410).

---

### `app/api/loved-songs/route.ts`
**Tipo de lacuna:** Rotas sem parâmetro de request.

**Itens afetados:** `export function GET()` e `export function POST()` — mesmo problema.

**Recomendação:** Deletar a rota.

---

### `app/api/crons/*/route.ts` (4 arquivos)
**Tipo de lacuna:** Crons fora do padrão de tratamento de erro.

**Itens afetados:**
- `app/api/crons/aniversario-destinatario/route.ts`
- `app/api/crons/avisos-expiracao/route.ts`
- `app/api/crons/limpar-rascunhos/route.ts`
- `app/api/crons/rascunhos-abandonados/route.ts`

**Consequência:** Não usam wrapper `withApi`. Sem request_id em header/log, sem mapeamento automático de `ApiError` → status HTTP, sem captura de erros não tratados. Se um cron lançar exceção, a stack trace pode vazar na resposta HTTP.

**Recomendação:** Envolver em `withApi` ou adicionar try/catch + logging estruturado manualmente.

---

### `app/api/presentes/[id]/route.ts:61`
**Tipo de lacuna:** Cast type-unsafe mascarando incompatibilidade.

**Itens afetados:** `updatePresente(id, body as Parameters<typeof updatePresente>[1])`.

**Consequência:** `as` oculta possíveis diferenças entre schema Zod local (`PatchSchema`) e tipo real do Supabase.

**Recomendação:** Substituir cast por validação Zod ou type narrowing.

---

## Categoria 6 — Testes Ausentes ou Desatualizados

### `tests/e2e/experience.spec.ts`
**Área afetada:** Jornada do destinatário.

**Problema:** Todo o `describe` está com `.skip`. Nenhum teste de experiência do destinatário é executado.

**Impacto:** Não há garantia de que o desbloqueio, as 14 telas, ou a proposta funcionam.

**Recomendação:** Remover `.skip` e atualizar os testes para refletir a experiência atual (MvpExperience de 5 telas).

---

### `app/api/auth/*` (6 rotas)
**Área afetada:** Autenticação e segurança.

**Problema:** `login`, `register`, `change-password`, `forgot-password`, `reset-password`, `delete-account` sem testes.

**Impacto:** 🔴 Alto. Rotas de auth são críticas para segurança. Regressão pode expor dados ou permitir bypass.

**Recomendação:** Criar testes unitários de integração para cada rota, incluindo casos de edge (rate limit, credenciais inválidas, CSRF).

---

### `app/api/pagbank/*` (5 rotas)
**Área afetada:** Pagamentos.

**Problema:** `checkout`, `webhook`, `subscription`, `addon-jogo`, `order/[id]` sem testes.

**Impacto:** 🔴 Alto. Integração financeira sem teste é risco de negócio. Webhook sem idempotência (já reportado em MATURIDADE.md) não é detectado automaticamente.

**Recomendação:** Criar testes de contrato para webhook e testes de integração para checkout.

---

### `app/api/upload/route.ts`
**Área afetada:** Upload de fotos.

**Problema:** Rota de upload sem teste. Validação de MIME + magic bytes é crítica para segurança.

**Impacto:** 🔴 Alto. Sem teste, um arquivo malicioso pode passar a validação após uma refatoração.

**Recomendação:** Criar teste que envie `.exe` com MIME `image/jpeg` e verifique rejeição por magic bytes.

---

### `app/api/wizard/etapa-1-5/*` (7 rotas)
**Área afetada:** Wizard v2.

**Problema:** 7 rotas de salvamento de etapas do wizard sem testes.

**Impacto:** Médio. O wizard é o funil principal de conversão. Regressão aqui = perda de receita.

**Recomendação:** Criar teste E2E que simule preenchimento dos 8 steps e verifique persistência no banco com `schema_version: 2`.

---

### `middleware.ts`
**Área afetada:** Redirecionamentos, auth, admin role.

**Problema:** Middleware sem teste.

**Impacto:** Médio. Regressão em redirecionamento de auth ou bypass de role admin é sério.

**Recomendação:** Criar testes unitários para matchers de rota e redirecionamentos.

---

### `hooks/*` (5 hooks)
**Área afetada:** Lógica de cliente.

**Problema:** `useAuth.ts`, `useAstrologia.ts`, `useConversationFlow.ts`, `useOriReacoes.ts`, `useProfile.ts` sem testes.

**Impacto:** Médio. `useProfile` já foi alvo de fix (ME-021, AbortController). Sem teste, regressão é provável.

**Recomendação:** Criar testes unitários com `@testing-library/react-hooks`.

---

### `lib/auth/auth.ts` e `lib/auth/authRepository.ts`
**Área afetada:** Autenticação server-side.

**Problema:** Sem testes.

**Impacto:** Alto. Código de auth é crítico.

**Recomendação:** Criar testes unitários para `getCurrentUser`, `requireUser`, `requireAdmin`.

---

### `lib/infra/email.ts`
**Área afetada:** Envio de e-mail.

**Problema:** Sem testes. Funções enviam e-mail real (ou mockam? não verificado).

**Impacto:** Médio. Se envia e-mail real em teste, é risco de spam. Se não mocka, testes são flaky.

**Recomendação:** Criar testes com mock de transporte de e-mail.

---

### `lib/pagamento/pagbankClient.ts`
**Área afetada:** Integração PagBank.

**Problema:** Sem testes.

**Impacto:** 🔴 Alto. Integração financeira crítica.

**Recomendação:** Criar testes de contrato (mock de fetch) para `createPixOrder`, `createCardOrder`, `getOrder`.

---

### `app/api/crons/*` (4 rotas)
**Área afetada:** Background jobs.

**Problema:** Sem testes.

**Impacto:** Médio. Falha silenciosa em cron = funcionalidade quebrada sem alerta.

**Recomendação:** Criar testes unitários com mock de Supabase e e-mail.

---

## Ações recomendadas por prioridade

### 🔴 Fazer antes do próximo merge

1. **Corrigir `app/api/jogo/progresso/route.ts`** — `jsonOk` não deve ser usado para erro 400. Substituir por `throw errors.badRequest(...)`.
2. **Verificar proteção de `app/experiencia/preview/page.tsx`** — Confirme que `mockExperiencia` não é acessível publicamente em produção.
3. **Remover rotas 410 órfãs** — `app/api/loved-songs/route.ts` e `app/api/auth/link-slug/route.ts` são dead routes. Deletar.
4. **Adicionar `withApi` aos 4 crons** — Ou pelo menos try/catch + logging estruturado para evitar vazamento de stack trace.
5. **Remover `as` type-unsafe em `app/api/presentes/[id]/route.ts:61`** — Substituir por validação Zod.

---

### 🟠 Fazer antes do lançamento

1. **Implementar roteamento real de templates** — `templateRouter.tsx` precisa usar `switch(ctx.universo.principal)` em vez de ignorar o universo. Sem isso, o produto entrega experiência genérica.
2. **Consolidar `lib/projectSchema.ts`** — Mover `AcceptanceSchema` + `AnalyticsEventSchema` para `lib/validations.ts` e deletar.
3. **Deletar dead code identificado** — 14 arquivos inativos, especialmente `lib/presente/modoDestino.ts` (~778 linhas) e `lib/infra/dateCalculations.ts` (~234 linhas).
4. **Criar testes para rotas de pagamento** — PagBank webhook, checkout, addon-jogo. Mínimo: teste de idempotência do webhook.
5. **Criar testes para rotas de auth** — Login, register, forgot-password com casos de edge.
6. **Remover `.skip` de `tests/e2e/experience.spec.ts`** — E atualizar para refletir a experiência atual.

---

### 🔵 Backlog técnico

1. **Auditar `lib/brand.ts`** — Consolidar com `DESIGN.md` + `tailwind.config.ts` ou deletar.
2. **Reavaliar `lib/supabase/browser.ts`** — Se não há uso de client-side Supabase, deletar.
3. **Limpar TODOs de placeholders** — UniverseCard e OriPanel precisam de assets definitivos.
4. **Métrica de uso de `migrateAndLoad`** — Adicionar telemetry para contar rascunhos legados. Remover função quando contagem = 0 por 30 dias.
5. **Criar testes para 40+ componentes React** — Priorizar wizard steps e dashboard cards.
6. **Criar testes para middleware** — Matchers de rota, redirecionamentos, roles.
7. **Criar testes para hooks** — Priorizar `useProfile` (já sofreu regressão) e `useAuth`.
