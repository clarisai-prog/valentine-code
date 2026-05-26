# FASE 5 — Dashboard Onda B
## Pré-requisito: FASE 1 concluída ✅ (migration 009 no banco)
## Pode rodar em paralelo com FASES 2–4
## Estimativa: 3–5 dias | Auditoria: Seções D + H (dashboard)

---

## Objetivo

Expandir o dashboard do criador com dados v2: status do presente, plano, data de expiração, foto de capa e botão "Personalizar". A Onda A (sem migration) já pode ser implementada junto com a Fase 1. A Onda B (com migration) depende do banco v2.

---

## ONDAS DE IMPLEMENTAÇÃO

```
Onda A — sem migration 009 (fazer junto com Fase 1):
  ✅ Expandir GET /api/dashboard com campos existentes
  ✅ Atualizar PresenteCard com campos novos
  ✅ Botão "Personalizar" no PresenteCard

Onda B — requer migration 009 (fazer nesta fase):
  ✅ PersonalizarDrawer completo
  ⏳ PreviewEntregavelModal (adiado para Fase 7)
  ✅ Edição de carta via PATCH /api/presentes/[id]/personalizar
  ✅ Linha do tempo e conquistas editáveis via POST /api/wizard/etapa-1-5/*
  ✅ Expiração e código de proteção
```

---

## CHECKLIST — ONDA A (junto com Fase 1)

### 🔌 API — Expandir `GET /api/dashboard`

- [ ] Abrir `app/api/dashboard/route.ts`
- [ ] Adicionar ao SELECT do banco:
  - [ ] `status_ativo`
  - [ ] `plano_tipo`
  - [ ] `expira_em`
  - [ ] `codigo_protecao`
  - [ ] `foto_capa`
  - [ ] `status_pagamento`
  - [ ] `(SELECT COUNT(*) FROM fotos WHERE presente_id = id)` → `total_fotos`
  - [ ] `(SELECT COUNT(*) FROM playlist WHERE presente_id = id)` → `total_musicas`
- [ ] Retornar `foto_capa` com transform: `fotoUrl(foto_capa, 400)`

---

### 🃏 COMPONENTE — `PresenteCard.tsx` atualizado

- [ ] Abrir `components/dashboard/PresenteCard.tsx`
- [ ] Adicionar ao `PresenteCardData`:
  - [ ] `statusAtivo: boolean`
  - [ ] `planoTipo: number`
  - [ ] `expiraEm: string | null`
  - [ ] `codigoProtecao: string | null`
  - [ ] `fotoCapa: string | null`
  - [ ] `totalMusicas: number`
  - [ ] `totalFotos: number`
  - [ ] `statusPagamento: string`
- [ ] Exibir `fotoCapa` como thumbnail no card (se existir)
- [ ] Exibir badge de plano: `PLANO_NOMES[planoTipo]`
- [ ] Exibir contadores: `{totalFotos} fotos · {totalMusicas} músicas`
- [ ] Exibir `expiraEm` formatado em pt-BR
- [ ] Exibir badge de status: "Ativo" / "Aguardando pagamento" / "Expirado"
- [ ] Adicionar botão **"Personalizar"** → abre `PersonalizarDrawer`

---

## CHECKLIST — ONDA B (esta fase)

### 🎛️ COMPONENTE — `PersonalizarDrawer.tsx`

- [x] Criar `components/dashboard/PersonalizarDrawer.tsx`
- [x] Drawer modal (mobile: bottom, desktop: centered)
- [x] Seções editáveis em abas:
  - [x] Linha do Tempo (adicionar/remover/editar marcos)
  - [x] Conquistas (adicionar/remover/editar badges)
  - [x] Cartas (carta de abertura + carta final)
- [x] Botão "Salvar" por aba → `POST /api/wizard/etapa-1-5/*` ou `PATCH /api/presentes/[id]/personalizar`
- [x] Loading state durante save
- [x] Feedback visual após salvar

---

### 🔌 API — `PATCH /api/presentes/[id]/personalizar`

- [x] Criar `app/api/presentes/[id]/personalizar/route.ts`
- [x] Schema Zod: `{ carta_texto?, carta_final_texto?, carta_final_assinatura?, carta_assinatura? }`
- [x] **Sem check `status_ativo`** — permite editar mesmo após pagamento
- [x] Verificar ownership (`usuario_id === user.id`)
- [x] Atualizar campos no banco via `updatePresente`
- [ ] Para `flip_cards`: adiado — tabela/fluxo não existe no v2 atual
- [x] Retornar 200 OK

---

### 👁️ COMPONENTE — `PreviewEntregavelModal.tsx`

- [ ] Criar `components/dashboard/PreviewEntregavelModal.tsx`
- [ ] Modal fullscreen ou iframe do presente
- [ ] Busca `PresenteSummary` via `GET /api/presentes/[id]/resumo`
- [ ] Monta `PresenteContext` com os dados
- [ ] Renderiza `<TemplateRouter ctx={ctx} callbacks={mockCallbacks} />`
- [ ] `mockCallbacks`: funções vazias (preview não registra resposta real)
- [ ] Botão "Fechar" fecha o modal
- [ ] Botão "Compartilhar" abre `ShareSheet`

---

### 🔗 HOOK — `usePresenteEdit`

- [ ] Criar `hooks/usePresenteEdit.ts`
- [ ] `usePresenteEdit(hash: string)`:
  - Fetch inicial de `GET /api/presentes/[hash]/resumo`
  - `save(patch)` → chama `PATCH /api/presentes/[hash]/personalizar`
  - `{ data, loading, error, save }`
- [ ] Usado pelo `PersonalizarDrawer`

---

### 📊 DASHBOARD — Layout e navegação

- [ ] Verificar que dashboard usa `wizard-theme` (light romantic, fundo creme)
- [ ] Header próprio (não NavBar genérica)
- [ ] Lista de presentes em grid responsivo
- [ ] Estado vazio: CTA para criar primeiro presente
- [ ] Estado de carregamento: skeleton cards

---

## CHECKLIST DE VERIFICAÇÃO (rodar após implementar)

### TypeScript + Build
- [ ] `cd valentine-nextjs && npx tsc --noEmit` — zero erros
- [ ] `npx next build` — zero erros

### Auditoria — Seção D (API Dashboard)
- [ ] `GET /api/dashboard` retorna todos os campos novos
- [ ] `PATCH /api/presentes/[hash]/personalizar` existe com Zod
- [ ] Ownership verificado em todas as rotas
- [ ] `GET /api/presentes/[id]/resumo` retorna `precoTotal` calculado no backend

### Auditoria — Seção H (UX Dashboard)
- [ ] `PresenteCard` exibe foto de capa, plano, contadores, expiração
- [ ] Botão "Personalizar" existe e abre drawer
- [ ] `PersonalizarDrawer` salva carta e flip cards
- [ ] `PreviewEntregavelModal` renderiza template real
- [ ] Dashboard usa `wizard-theme`

### Testes manuais
- [ ] Criar presente v2 → pagar → verificar que aparece no dashboard com dados corretos
- [ ] Clicar "Personalizar" → editar carta → salvar → verificar mudança no presente
- [ ] Clicar "Preview" → verificar que template renderiza corretamente
- [ ] Verificar que `codigo_protecao` é exibido no card

---

## Status

| Item | Status | Data | Observação |
|------|--------|------|------------|
| GET /api/dashboard expandido (Onda A) | ⏳ Pendente | — | — |
| PresenteCard atualizado (Onda A) | ⏳ Pendente | — | — |
| Botão Personalizar (Onda A) | ⏳ Pendente | — | — |
| PersonalizarDrawer (Onda B) | ⏳ Pendente | — | — |
| PATCH /personalizar (Onda B) | ⏳ Pendente | — | — |
| PreviewEntregavelModal (Onda B) | ⏳ Pendente | — | — |
| usePresenteEdit hook (Onda B) | ⏳ Pendente | — | — |
| tsc sem erros | ⏳ Pendente | — | — |
| next build ok | ⏳ Pendente | — | — |
| Auditoria D+H dashboard | ⏳ Pendente | — | — |

---

*Fase 5 concluída quando todos os itens estiverem ✅*
