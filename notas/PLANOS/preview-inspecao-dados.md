# Plano — Etapa de Preview/Inspeção de Dados (Espaço AmOri)

> Objetivo: inserir uma camada de inspeção/validação entre o recebimento dos dados e a geração final da experiência do presente. Reduz erro de template, dá auditoria e valida o contrato backend↔frontend.
> Data: 2026-05-29 · Branch base: `main` · Origem: auditoria `notas/MAPA_ENTREGAVEIS_v2.md`

---

## Princípio: 1 motor, 2 superfícies

`normalizePresente(raw) → { ctx, report }` (Server, compartilhado) alimenta duas telas:

- **Admin** `/admin/presentes/[id]/inspecionar` — técnico completo (JSON sanitizado, matriz 4-checkpoints, diagnóstico de mapper, validação Zod). Read-only de auditoria + pode destravar (suporte).
- **Criador** `/p/[slug]/revisar` — amigável ("o que você preencheu"), **edição inline** dos Dados Brutos, aprovar/pedir ajuste. É o gate do produto.

```
[DB + loader] → normalizePresente(raw) → { ctx, report }
                         ├── ADMIN: report completo (técnico)
                         └── CRIADOR: view amigável + edição inline → aprovarPreview() → preview_aprovado_em → [gate] geração final
```

## Decisões travadas (com a usuária)

| Tema | Decisão |
|---|---|
| Superfícies | Admin (técnico) + Criador (amigável) — 1 motor |
| Mapper | **Corrigir + diagnosticar** (lê chaves certas E reporta); unifica os 2 mappers |
| Aprovação | Coluna nova `preview_aprovado_em` (migration 024); gate da publicação |
| Quem aprova | Criador **+** admin (admin destrava p/ suporte) |
| Rejeição | **Edição inline** dos Dados Brutos na tela do criador (não volta ao wizard) |
| JSON bruto | Admin: sanitizado técnico · Criador: "o que você preencheu" humanizado e editável |

## Bugs de mapper que a F0 corrige (origem: MAPA_ENTREGAVEIS_v2 Bloco 2.5)

| Bug atual (`apiToContext`) | Coluna/shape real | Correção |
|---|---|---|
| `m.titulo` / `m.data` (linha do tempo) | `titulo_evento` / `data_marco` | lê chave certa |
| `c.titulo` / `c.descricao` (conquistas) | `titulo_conquista` / `icone_url` | lê chave certa |
| `.map()` em `playlist` objeto | unlock devolve `data?.[0]`; dados em `config` jsonb | trata objeto + config |
| `presente.como_conheceram` / `cidade_encontro` flat | jsonb `textos_abertos` / `metadados_casal` | lê do jsonb |

`destino` / `mapaEstrelas` / `jogo` / `momentoFinal`: **não são bugs de chave** — são features deliberadamente inativas (`ativo:false`). F0 mantém o comportamento de runtime (não ativa), mas o `report` marca como `descartado` (dado existe e chega ao unlock, mas não é surfaçado). Ativá-las é decisão de produto separada.

## Estrutura de arquivos

```
lib/presente/
  loadPresenteData.ts     NOVO  loader por id/slug + auth (posse OU admin)
  normalize.ts            NOVO  normalizePresente → { ctx, report }
  inspection.ts           NOVO  InspectionReport, FieldJourney, TEMPLATE_FIELD_USAGE
  unlockSchema.ts         NOVO  Zod do contrato de payload

app/admin/presentes/[id]/inspecionar/
  page.tsx + _components/{AdminInspector,RawDataViewer,TransformTable,MapperDiagnostics,ValidationBadge}.tsx

app/p/[slug]/revisar/
  page.tsx + _components/{CreatorReview,PreenchidoCard,ApproveButton}.tsx + actions.ts

supabase/migrations/024_preview_aprovacao.sql   NOVO
__tests__/lib/normalize.test.ts                 NOVO
```

## Faseamento

| Fase | Entrega | Risco |
|---|---|---|
| **F0** | `inspection.ts` + `unlockSchema.ts` + `normalize.ts` (corrige chaves) **+ unit test** | médio — toca produção; teste obrigatório |
| **F1** | Trocar `apiToContext`/`experienciaDataToContext` por `normalizePresente` (unifica) | médio — regressão experiência |
| **F2** | Admin `/admin/presentes/[id]/inspecionar` (read-only, report completo) | baixo |
| **F3** | Migration 024 + Server Action `aprovarPreview` + gate na publicação | baixo |
| **F4** | Criador `/p/[slug]/revisar` (view amigável + Aprovar) | baixo |
| **F5** | Edição inline dos Dados Brutos (reuso `/api/presentes/[id]/personalizar`) + re-normalização | **alto** — maior peça |

**F0 isolada e primeiro:** os bugs estão em código de produção; o teste de `normalizePresente` é o seguro da refatoração antes de F1 plugar.

## Pendência de design (decidir antes de F5)

Edição inline de **fotos** e **playlist** (upload / config jsonb) é muito mais cara que texto. Recomendação: F5 edita inline só texto/data/seleção (carta, nomes, datas, universo, proposta); fotos/playlist abrem o módulo dedicado existente.

## Validação por fase
- `npm run typecheck` + `npm run lint` nos arquivos tocados.
- F0: `npm run test:unit` (normalize.test.ts verde) antes de qualquer F1.
- F1: conferência visual `/p/[slug]` e `/experiencia/preview` (sem regressão).

## Riscos transversais
- **RSC serialization**: `ctx` e `report` enviados ao client precisam ser serializáveis.
- **Segurança**: `codigo_protecao`/`usuario_id` nunca no report/ctx do client (whitelist).
- **Autoridade do servidor**: validação/normalização/aprovação no server; cliente só exibe/edita-e-PATCH.
- **F1 regressão**: trocar o mapper de produção sem teste = risco de quebrar experiência real.
