# FASE 4 — Refinamentos e Qualidade
## Pré-requisito: FASE 3 concluída ✅
## Estimativa: 3–5 dias | Auditoria: Seções H + I (completas)

---

## Objetivo

Polimento final: acessibilidade, consistência visual, performance e qualidade de código. Esta fase não adiciona features — eleva o nível do que já existe. Produto funcional vira produto refinado.

---

## CHECKLIST DE IMPLEMENTAÇÃO

### 🎬 ANIMAÇÕES — `lib/motionTokens.ts`

- [ ] Criar `valentine-nextjs/lib/motionTokens.ts`
- [ ] Exportar `MOTION` com tokens semânticos:
  ```typescript
  export const MOTION = {
    micro:  { duration: 0.12, ease: 'easeOut' },
    step:   { duration: 0.25, ease: [0.4, 0, 0.2, 1] },
    reveal: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
    hold:   { duration: 0.8,  ease: 'easeInOut' },
    spring: { type: 'spring', stiffness: 300, damping: 30 },
  }
  ```
- [ ] Exportar `useMotion()`:
  - Lê `window.matchMedia('(prefers-reduced-motion: reduce)')`
  - Retorna `{ get: (key) => reduced ? { duration: 0 } : MOTION[key] }`
- [ ] Migrar animações do wizard para usar `MOTION.step`
- [ ] Migrar animações de cards/entrances para usar `MOTION.reveal`
- [ ] Migrar hover states para `MOTION.micro`
- [ ] Migrar reveals emocionais (carta, proposta) para `MOTION.hold`

---

### ♿ ACESSIBILIDADE — `prefers-reduced-motion`

- [ ] Aplicar `useMotion()` em todos os componentes com `motion.*` do Framer Motion
- [ ] Verificar que animações retornam `{ duration: 0 }` quando `reduced = true`
- [ ] Checar templates: template romantico respeita `prefers-reduced-motion`
- [ ] Checar wizard: transições de step respeitam `prefers-reduced-motion`
- [ ] Grep final: `motion\.` deve sempre ter `transition={get(...)}` ou similar

---

### 🏦 PAGBANK — Variável de ambiente explícita

- [ ] Abrir `lib/pagbankClient.ts`
- [ ] Confirmar que URL base usa `PAGBANK_ENV` (não `NODE_ENV`)
- [ ] Adicionar `PAGBANK_ENV=sandbox` no `.env.example`
- [ ] Adicionar `PAGBANK_ENV=production` na documentação de deploy
- [ ] Verificar que Vercel preview environments usam `PAGBANK_ENV=sandbox`

---

### 👤 PERFIL — AccountSettings completo

- [ ] Criar ou atualizar tela de AccountSettings
- [ ] Seção de perfil: editar `full_name`, `telefone` (com máscara), `nasc_dia_mes`
- [ ] Chamar `PATCH /api/auth/profile` ao salvar
- [ ] Máscara de telefone: `(XX) XXXXX-XXXX`
- [ ] Sanitizar telefone antes de enviar: `.replace(/\D/g, '')`
- [ ] Feedback visual de sucesso/erro ao salvar

---

### 🧹 LIMPEZA — Código morto e legacy

- [ ] Remover ou arquivar componentes Step v1 que não são mais usados:
  - `Step1Criador`, `Step2Destinatario`, `Step3Memorias`
  - `Step2Universo`, `Step4Carta`, `Step6Playlist`
  - `Step7Conquistas`, `Step8Revisao`, `Step6Checkout`
- [ ] Remover `app/create/` (rota legacy duplicada)
- [ ] Verificar que nenhum arquivo importa `modulos_ativos` para presentes v2
- [ ] Remover referências a `propostas` (tabela legada, se existir)
- [ ] Verificar `lib/astrologia.ts` existe e `calcularSigno()` funciona
- [ ] Verificar `lib/oriReacoes.ts` cobre todas as frases do plano técnico

---

### 🌐 UX — Fuso horário consistente

- [ ] Grep por `new Date()` em countdowns de relacionamento
- [ ] Garantir que countdown usa `Intl.DateTimeFormat` com `timeZone: 'America/Sao_Paulo'`
- [ ] Verificar `dataEntrega` no StepHistoria também usa o timezone correto

---

### 📱 QUALIDADE — Testes de regressão

- [ ] Testar presente v1 antigo: ainda abre sem erro
- [ ] Testar wizard v2 do início ao fim (fluxo completo)
- [ ] Testar pagamento em sandbox (PIX, fluxo completo)
- [ ] Testar upload de foto: comprimir → salvar → exibir com transform
- [ ] Testar em 320px de largura (todos os steps do wizard)
- [ ] Testar com `prefers-reduced-motion: reduce` ativado no sistema

---

## CHECKLIST DE VERIFICAÇÃO (rodar após implementar)

### TypeScript + Build
- [ ] `cd valentine-nextjs && npx tsc --noEmit` — zero erros
- [ ] `npx next build` — zero erros

### Auditoria — Seção H (UX completa)
- [ ] `prefers-reduced-motion` respeitado em todos os componentes animados
- [ ] Countdown com timezone `America/Sao_Paulo`
- [ ] AccountSettings permite editar nome, aniversário, telefone
- [ ] Telefone sanitizado antes de enviar
- [ ] Todas as telas de auth usam `wizard-theme`

### Auditoria — Seção I (Polimento completo)
- [ ] Build passa sem erros
- [ ] Nenhum import de componente removido
- [ ] `lib/astrologia.ts` existe com `calcularSigno()`
- [ ] `lib/oriReacoes.ts` cobre todas as frases do plano
- [ ] Nenhum código morto referenciando tabelas legadas
- [ ] `PAGBANK_ENV` no `.env.example`

---

## Status

| Item | Status | Data | Observação |
|------|--------|------|------------|
| lib/motionTokens.ts | ⏳ Pendente | — | — |
| useMotion() hook | ⏳ Pendente | — | — |
| prefers-reduced-motion (wizard) | ⏳ Pendente | — | — |
| prefers-reduced-motion (templates) | ⏳ Pendente | — | — |
| PAGBANK_ENV var | ⏳ Pendente | — | — |
| AccountSettings perfil | ⏳ Pendente | — | — |
| Limpeza steps v1 | ⏳ Pendente | — | — |
| Fuso horário countdown | ⏳ Pendente | — | — |
| Testes de regressão | ⏳ Pendente | — | — |
| tsc sem erros | ⏳ Pendente | — | — |
| next build ok | ⏳ Pendente | — | — |
| Auditoria H+I completa | ⏳ Pendente | — | — |

---

*Fase 4 concluída quando todos os itens estiverem ✅*
