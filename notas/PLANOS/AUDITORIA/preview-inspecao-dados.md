# Auditoria — Plano "Preview/Inspeção de Dados"

> Auto-auditoria do plano `notas/PLANOS/preview-inspecao-dados.md`. Data: 2026-05-29.

## Veredito: APROVADO com ressalvas

O plano é sólido e ancorado no código real (bugs de chave confirmados contra `db-types.ts` e migrations). As ressalvas abaixo são pontos a vigiar, não bloqueios.

## Pontos fortes
- **F0 isolada com teste** antes de tocar produção — mitiga o risco-mor (mapper de produção).
- Corrige bugs reais (linha do tempo, conquistas, playlist, como_conheceram) já confirmados em `db-types.ts:387-422` e `lib/db-types.ts` playlist `config: Json`.
- Unifica os dois mappers divergentes (elimina dívida).
- Separação clara server/client e de superfícies (admin técnico × criador amigável).

## Ressalvas / riscos a vigiar

| # | Risco | Mitigação no plano |
|---|---|---|
| 1 | **F1 regressão**: `normalizePresente` muda o ctx que a `TelaDesbloqueioPage` real consome. Corrigir chaves significa que telas que hoje recebem `''` passarão a receber dado — pode expor bugs latentes nas telas. | Teste F0 + conferência visual F1. **Adicional**: como nenhuma tela hoje renderiza linha/conquistas/playlist, o risco real de F1 é baixo (o dado corrigido não é lido por ninguém ainda). |
| 2 | **Contrato Zod vs realidade**: `unlockPayloadSchema` precisa refletir exatamente o `safePresente` real, senão `statusGeral` dá falso-inválido. | Basear o schema no `select` literal de `unlock/route.ts:47-68`. |
| 3 | **Edição inline (F5)** é a maior peça e mistura responsabilidades (inspeção + edição). | Já faseado por último; recomendação de limitar a campos de texto. |
| 4 | **`preview_aprovado_em` no gate**: alterar a condição de publicação pode bloquear presentes já no ar se aplicado retroativamente. | Migration deve **backfill** `preview_aprovado_em = now()` para presentes já `status_ativo=true`, senão quebram. **(não estava explícito no plano — corrigir)** |
| 5 | **Quem aprova = criador + admin**: dois caminhos para o mesmo gate exigem que ambos gravem a mesma coluna com auth correta. | Server Action (criador, posse) + endpoint admin (requireAdmin). |

## Ação corretiva incorporada
- **R4 (importante)**: a migration 024 deve fazer backfill dos presentes já ativos (`update presentes set preview_aprovado_em = coalesce(preview_aprovado_em, primeiro_acesso_em, created_at) where status_ativo = true`), para o novo gate não invalidar presentes em produção. Adicionar isto na F3.

## Conclusão
Seguir o faseamento. F0 pode começar já. Tratar R4 explicitamente quando chegar na F3.

---

## Pós-implementação (fechamento 2026-06-01)

> Conferência plano × realidade. **Plano 100% implementado (F0–F5) e commitado** (último: `f7655d5` F5). Verificado contra o código em `valentine-nextjs/`.

### Status das fases (verificado)
- F0 ✅ `lib/presente/normalize.ts` + `inspection.ts` + `unlockSchema.ts` (+ teste)
- F1 ✅ plug em produção · F2 ✅ inspetor admin (`6acf98f`) · F3+F4 ✅ (`72bf539`) · F5 ✅ edição inline (`f7655d5`)
- Migrations `024`→`028` no repo.

### Divergências intencionais do plano (todas justificadas)
| Plano | Implementado | Motivo |
|---|---|---|
| `/admin/presentes/[id]/inspecionar` | `/admin/projetos/[id]/inspecionar` | presente vive em "projetos" no admin; `presentes` não existe lá |
| `/p/[slug]/revisar` | `/dashboard/revisar/[id]` | `link_hash`/`codigo_protecao` não confiáveis pré-pagamento |
| Aprovação via Server Action | API route `/api/presentes/[id]/aprovar-preview` | codebase não usa Server Actions |
| Só migration 024 | 024 + **025 (gate dupla-condição)** + 026 (backfill proposta) | gate não podia travar presente pago sem caminho de aprovar |
| F5 reusa `/api/.../personalizar` | endpoint dedicado `/api/presentes/[id]/revisar` | rotas existentes têm bug flat-vs-jsonb / carta v1-vs-v2 (edição sumiria) |

### Ressalvas da auditoria original — status final
- R1 (regressão F1) → resolvido (normalize plugado + testes).
- R2 (Zod vs realidade) → `unlockSchema` baseado no `select` real.
- R3 (escopo F5) → limitado a escalares; fotos/playlist/listas read-only.
- **R4 (backfill) → ✅ confirmado na `024`** (`coalesce(preview_aprovado_em, primeiro_acesso_em, created_at) where status_ativo=true`).
- R5 (dois aprovadores) → API auth dono OU admin + `admin_action_logs`.

### Pendências que sobram
1. ~~Ops — migrations no banco.~~ ✅ **Todas aplicadas (024–028, confirmado pela usuária em 2026-06-01).** Gate de dupla condição valendo.
2. **Regerar `db-types.ts`** via `supabase gen types` (editado à mão na F3 — único item aberto).
3. `toPresenteContext` do `/experiencia/preview` não tocado (mock) — ok.
