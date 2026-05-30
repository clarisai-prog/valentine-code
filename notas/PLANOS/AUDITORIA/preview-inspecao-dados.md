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
