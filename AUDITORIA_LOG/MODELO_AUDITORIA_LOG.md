# AUDITORIA_LOG — ORI SaaS Platform
## Registro de Decisões Pós-Auditoria
### Versão do Plano: v2.0 → v2.1
### Data da Auditoria: 2026-05-24
### Responsável: Carolina

---

## INSTRUÇÕES DE USO

1. Revise cada item e confirme ou altere a decisão sugerida
2. Para cada item: ✅ ACEITO / ❌ REJEITADO / ⏸️ BACKLOG
3. Ao final, cole este log em nova conversa e peça:
   "Atualize o plano técnico com base neste AUDITORIA_LOG.md"
4. Se houver mudanças na skill, peça também:
   "Atualize a SKILL_Ori_SaaS.md com base neste AUDITORIA_LOG.md"
5. Versionar plano: v2.0 → v2.1
6. Versionar skill: v1.0 → v1.1

---

## 📋 RESUMO DA AUDITORIA

| Métrica | Valor |
|---------|-------|
| Status Geral | CRÍTICO — v2.0 documentado mas não implementado |
| Itens Verificados | 47/47 |
| Bloqueantes Críticos | 16 |
| Altos (débito técnico) | 11 |
| Médios (polimento) | 5 |
| Conflitos entre documentos | 5 |
| Omissões nos documentos | 5 |
| Gaps de qualidade (refs externas) | 11 |
| Itens coerentes ✅ | 12 |

---

## 🔴 CONFLITOS RESOLVIDOS

### CONFLITO-001: `React.lazy` vs `next/dynamic` no templateRouter
- **Onde no plano:** Não menciona explicitamente
- **Onde na skill:** Skill seção 7.3 — "usar next/dynamic com ssr: false"
- **Descrição:** `REGRAS-templates-presentes.md` tem código de exemplo usando `React.lazy`. No Next.js 15 App Router, `React.lazy` não suporta `ssr: false` e causa erros em SSR com browser APIs (Framer Motion, canvas, window.matchMedia).
- **Decisão:** ✅ ACEITO — corrigir REGRAS doc
- **Justificativa:** Skill é a autoridade arquitetural. `next/dynamic` é a forma correta para o App Router.
- **Ação no plano:** Nenhuma (plano não menciona o código de exemplo)
- **Ação na skill:** Nenhuma (Skill já está correta)
- **Ação no REGRAS doc:** Substituir `React.lazy` por `next/dynamic` com `ssr: false` no exemplo de código
- **Status:** ⏳ Pendente

---

### CONFLITO-002: Dois contratos de `PresenteContext`
- **Onde no plano:** Não define o contrato diretamente
- **Onde na skill:** Skill seção 7.2 — define PresenteContext mais enxuto
- **Descrição:** Skill seção 7.2 e `REGRAS-templates-presentes.md` definem interfaces `PresenteContext` diferentes. O REGRAS doc é mais completo: inclui `criador`, `destinatario`, `universo`, `historia`, `carta`, `cartaFinal`, `galeria`, `playlist`, `flipCards`, `linhaTempo`, `conquistas`, `extras`, `meta`.
- **Decisão:** ✅ ACEITO — REGRAS doc é a fonte de verdade
- **Justificativa:** A interface do REGRAS doc é mais completa e cobre todos os módulos do produto. A Skill seção 7.2 deve referenciar o REGRAS doc em vez de duplicar.
- **Ação no plano:** Nenhuma
- **Ação na skill:** Atualizar seção 7.2 para referenciar `REGRAS-templates-presentes.md` como fonte de verdade do contrato `PresenteContext`
- **Status:** ⏳ Pendente

---

### CONFLITO-003: Três formas de detectar v1/v2
- **Onde no plano:** Seções 7.1 e 7.5 + plano-dashboard: usa `momento_tipo !== null`
- **Onde na skill:** Skill seção 3.2: usa `schema_version === 2`
- **Descrição:** Três abordagens coexistem nos documentos: `schema_version === 2` (Skill), `momento_tipo !== null` (Plano e Dashboard), `meta.versao` (REGRAS doc). Código que implementar cada uma delas vai se comportar de forma diferente.
- **Decisão:** ✅ ACEITO — `schema_version` é o discriminador único
- **Justificativa:** `schema_version` é explícito, não depende de dados de negócio, e é a decisão fixada na Skill seção 3.2. `momento_tipo !== null` é frágil (um presente sem data pode ser v2). `meta.versao` é redundante.
- **Ação no plano:** Corrigir seções 7.1, 7.5 e plano-dashboard para usar `schema_version === 2`
- **Ação na skill:** Nenhuma (já está correto)
- **Status:** ⏳ Pendente

---

### CONFLITO-004: Preços errados em `lib/presenteConfig.ts`
- **Onde no plano:** Plano define Básico R$79, Completo R$109
- **Onde na skill:** Skill seção 6.1 define os preços corretos
- **Descrição:** Código atual tem `{ 1: 47, 2: 79, 3: 97 }`. Todo checkout em produção está cobrando R$47 em vez de R$79 para o plano básico — perda de receita ativa em cada conversão.
- **Decisão:** ✅ ACEITO — corrigir imediatamente
- **Justificativa:** Bug de receita ativo. Prioridade máxima antes de qualquer outro deploy.
- **Ação no plano:** Nenhuma (plano já tem os preços corretos)
- **Ação na skill:** Nenhuma
- **Ação no código:** Corrigir `lib/presenteConfig.ts` — valores e exports completos (`ADDON_PRECOS`, `PLANO_LIMITE_FOTOS`, `PLANO_LIMITE_PLAYLIST`, `PLANO_INCLUI_ADDONS`, `PLANO_NOMES`, `PLANO_PERMANENTE`)
- **Status:** ⏳ Pendente — URGENTE

---

### CONFLITO-005: Migration 009 ADD CONSTRAINT sem safety
- **Onde no plano:** Plano usa `DROP CONSTRAINT IF EXISTS` + `ADD CONSTRAINT` direto
- **Onde na skill:** Skill seção 3.3 — "não adicionar CHECK constraints, validar no Zod"
- **Descrição:** O plano inclui `ADD CONSTRAINT CHECK` para `tipo_presente`. Skill seção 3.3 diz que CHECK constraints de enum são redundantes se Zod já valida. Além disso, o ALTER sem bloco DO de safety pode falhar se houver dados com valores fora do enum.
- **Decisão:** ✅ ACEITO — seguir Skill seção 3.3: remover CHECK, validar no Zod
- **Justificativa:** Menor risco na migration + menos divergência futura quando o enum crescer (Zod atualiza em uma linha, banco exige nova migration).
- **Ação no plano:** Remover `ADD CONSTRAINT CHECK` da spec de migration 009. Adicionar nota: "validação via `zMomentoTipo` em `lib/validations.ts`"
- **Ação na skill:** Nenhuma (já está correto)
- **Status:** ⏳ Pendente

---

## 🟡 OMISSÕES PREENCHIDAS

### OMISSÃO-001: Spec das rotas de IA incompleta no plano
- **O que faltava no plano:** Detalhes de implementação de `/api/sugestao-carta`, `/api/gerar-linha-do-tempo`, `/api/gerar-conquistas` — input/output esperado, modelo de IA, formato de resposta, rate limit
- **Onde na skill:** Skill seção 8 menciona as rotas mas sem spec de request/response
- **Por que é necessário:** Agentes de implementação precisam da spec para não inventar contratos incompatíveis
- **Decisão:** ✅ ADICIONAR ao plano
- **Texto sugerido para o plano:**
  ```
  ### Rotas de IA (Fase 2)

  POST /api/sugestao-carta
  - Input: { nomeDestinatario, apelido, momentoTipo, comoConheceram, marcaZero }
  - Output: { sugestao: string } — texto de carta ~200 palavras
  - Modelo: claude-haiku-4-5 (rápido, barato)
  - Rate limit: 3 req/min por usuário
  - Prompt: system prompt em lib/prompts/carta.ts

  POST /api/gerar-linha-do-tempo
  - Input: { presenteId } — lê dados do banco após pagamento
  - Output: { items: Array<{ titulo, data, icone }> }
  - Disparo: automático pelo webhook PagBank após status PAID
  - Salva em tabela linha_do_tempo

  POST /api/gerar-conquistas
  - Input: { presenteId } — lê dados do banco após pagamento
  - Output: { items: Array<{ titulo, descricao, icone }> }
  - Disparo: automático pelo webhook PagBank após status PAID (junto com linha_do_tempo)
  - Salva em tabela conquistas
  ```
- **Ação na skill:** Adicionar seção 8.1 com os contratos de input/output
- **Status:** ⏳ Pendente

---

### OMISSÃO-002: RLS de `storage.objects` não documentada na Skill
- **O que faltava:** Skill seção 5.2 menciona "RLS no bucket fotos" mas não define as 4 policies necessárias
- **Onde na skill:** Skill seção 5.2
- **Por que é necessário:** Sem as policies SQL documentadas, qualquer desenvolvedor pode deixar o bucket público sem saber que está errado
- **Decisão:** ✅ ADICIONAR à skill
- **Texto sugerido para a skill:**
  ```
  ### Seção 5.2 — Policies RLS obrigatórias para storage.objects (bucket fotos)

  Quatro policies devem existir:
  1. storage_fotos_insert_dono — authenticated pode fazer upload em pastas do próprio presente
  2. storage_fotos_select_dono — authenticated pode ler fotos dos próprios presentes
  3. storage_fotos_delete_dono — authenticated pode deletar fotos dos próprios presentes
  4. storage_fotos_select_destinatario — anon/authenticated pode ler fotos de presentes com status_ativo = true

  Path das fotos: {presenteId}/{uuid}.webp
  (o primeiro segmento do path é o presenteId — as policies usam storage.foldername(name)[1])
  ```
- **Ação no plano:** Adicionar criação das 4 policies na Fase 1 (Fundação v2)
- **Status:** ⏳ Pendente

---

### OMISSÃO-003: `PAGBANK_ENV` não documentada como variável de ambiente obrigatória
- **O que faltava:** Skill e plano não listam `PAGBANK_ENV` nas variáveis de ambiente necessárias
- **Onde na skill:** Skill seção 9 (variáveis de ambiente)
- **Por que é necessário:** Sem essa var, staging no Vercel (`NODE_ENV=production`) usa produção em vez de sandbox — risco de cobranças reais em testes
- **Decisão:** ✅ ADICIONAR à skill
- **Texto sugerido para a skill:**
  ```
  ### Variáveis de ambiente — PagBank
  PAGBANK_TOKEN=...        # token da API PagBank
  PAGBANK_ENV=sandbox      # "sandbox" | "production" — NUNCA usar NODE_ENV para isso
  PAGBANK_WEBHOOK_SECRET=... # chave para verificar HMAC do webhook
  ```
- **Ação no plano:** Nenhuma
- **Status:** ⏳ Pendente

---

### OMISSÃO-004: Spec de `/api/presentes/[id]/resumo` incompleta
- **O que faltava:** Plano menciona a rota mas não define o shape exato do response `PresenteSummary`
- **Onde na skill:** Não mencionada
- **Por que é necessário:** Dashboard Onda A depende dessa rota. Sem spec, frontend e backend vão gerar contratos incompatíveis
- **Decisão:** ✅ ADICIONAR ao plano
- **Texto sugerido para o plano:**
  ```
  GET /api/presentes/[id]/resumo
  Response: {
    hash: string
    nomeCriador: string
    nomeDestinatario: string
    universoPrincipal: string
    planoTipo: 'basico' | 'completo' | 'premium'
    statusAtivo: boolean
    statusPagamento: 'pendente' | 'aprovado' | 'cancelado'
    expiraEm: string | null        // ISO date
    codigoProtecao: string | null
    fotoCapa: string | null        // URL transformada (width=400)
    totalFotos: number
    totalMusicas: number
    createdAt: string
    accepted: boolean
    precoTotal: number             // calculado no backend, em centavos
  }
  ```
- **Ação na skill:** Adicionar à seção de API contracts
- **Status:** ⏳ Pendente

---

### OMISSÃO-005: Hooks `useOriReacoes`, `useAstrologia`, `useProfile` sem spec
- **O que faltava:** Plano lista os hooks como necessários mas não define a interface de retorno
- **Onde na skill:** Não documentados
- **Por que é necessário:** Múltiplos steps do wizard dependem desses hooks. Sem spec, implementações divergentes vão causar retrabalho
- **Decisão:** ✅ ADICIONAR ao plano
- **Texto sugerido para o plano:**
  ```
  ### Hooks obrigatórios — Fase 1

  useProfile()
  - Retorna: { profile: { fullName, email, telefone, nascDiaMes } | null, loading, update }
  - Fonte: GET /api/auth/profile (com cache SWR)

  useOriReacoes(step: string)
  - Retorna: { frase: string } — frase do Ori para o step atual
  - Fonte: lib/oriReacoes.ts (pré-programado, sem IA em tempo real)
  - Não faz fetch — é puramente client-side

  useAstrologia(nascDiaMes: string | null)
  - Retorna: { signo: string | null, emoji: string | null }
  - Fonte: lib/astrologia.ts — calcularSigno() local
  - Não faz fetch
  ```
- **Ação na skill:** Adicionar à seção de hooks obrigatórios
- **Status:** ⏳ Pendente

---

## 🟠 ALERTAS — DECISÕES

### ALERTA-001: Migration 009 inexistente — bloqueia toda a v2
- **Descrição:** Migrations 001–008 existem. 009 (25 novas colunas + 3 tabelas + 5 índices) não foi criada. Nenhuma feature v2 funciona no banco.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Bloqueia B-02, B-03, B-04, B-05, B-06, B-07 e toda a Onda B do dashboard.
- **Status:** ⏳ Pendente — Fase 1

---

### ALERTA-002: Upload de fotos corrompe arquivo (15 bytes)
- **Descrição:** `app/api/presentes/[id]/fotos/route.ts` faz upload via API Route Node.js. Supabase/storage Issue #86 confirma que isso corrompe o arquivo binário para 15 bytes. Toda galeria criada atualmente está corrompida em produção.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Bug ativo em produção. Usuários pagantes não conseguem salvar fotos.
- **Status:** ⏳ Pendente — URGENTE (junto com correção de preços)

---

### ALERTA-003: Preços cobrados errados em produção
- **Descrição:** `lib/presenteConfig.ts` cobra R$47 (básico) e R$79 (completo). Correto: R$79 e R$109. Cada venda do plano básico gera prejuízo de R$32.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Perda de receita ativa. Fix de 5 minutos com impacto financeiro imediato.
- **Status:** ⏳ Pendente — URGENTE

---

### ALERTA-004: `storage.objects` sem RLS — exposição de fotos de outros usuários
- **Descrição:** Bucket `fotos` no Supabase Storage não tem row-level security. Qualquer usuário autenticado pode ler e deletar fotos de outros usuários via URL direta.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Violação de privacidade. Deve ser corrigida com migration 009.
- **Status:** ⏳ Pendente — Fase 1

---

### ALERTA-005: `useWizard.ts` é v1 — crash garantido para usuários na migração
- **Descrição:** Interface `WizardData` tem campos removidos (`email_destinatario`, `modulos_ativos`, etc.), `TOTAL_STEPS = 8`, sem `migrarWizardDataV1paraV2()`, sem TTL no localStorage.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Quando v2 for deployado, usuários com draft v1 salvo vão ter crash no wizard.
- **Status:** ⏳ Pendente — Fase 1

---

### ALERTA-006: Draft criado no Step 2 (deve ser Step 0) — upload sem presenteId
- **Descrição:** `app/criar/page.tsx`: `handleStep2Next` cria o draft. Upload de foto no Step 4 pode falhar se `presenteId` não existir.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Pode causar perda de dados do usuário (foto sem presente associado).
- **Status:** ⏳ Pendente — Fase 2

---

### ALERTA-007: Webhook PagBank não dispara auto-geração após pagamento
- **Descrição:** Após pagamento aprovado, webhook não chama `/api/gerar-linha-do-tempo` nem `/api/gerar-conquistas`. Essas rotas não existem.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Feature core do produto (linha do tempo e conquistas geradas automaticamente) não funciona.
- **Status:** ⏳ Pendente — Fase 2

---

### ALERTA-008: Checkout aceita add-ons v1 (`addJogo`), não aceita add-ons v2
- **Descrição:** `app/api/pagbank/checkout/route.ts` schema aceita `addJogo: boolean` mas não `addJornada`, `addCeuEstelar`, `addMomentoFinal`.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Add-ons v2 não podem ser vendidos com o checkout atual.
- **Status:** ⏳ Pendente — Fase 2

---

### ALERTA-009: `app/auth/redefinir-senha/page.tsx` usa tema dark
- **Descrição:** Página usa `glass rounded-2xl`, `text-white`, `text-white/50` — tema dark. Todas as telas de auth devem usar `wizard-theme` (light romantic) conforme Plano seção 1.4.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Inconsistência visual. Fix simples.
- **Status:** ⏳ Pendente — Fase 1

---

### ALERTA-010: Registro sem nome e telefone
- **Descrição:** `RegisterSchema` só tem `email` e `password`. Plano seção 1.4 exige `full_name` e `telefone` com máscara no cadastro.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Dados necessários para personalização do produto desde o primeiro acesso.
- **Status:** ⏳ Pendente — Fase 1

---

### ALERTA-011: Idempotência do webhook usa campo errado
- **Descrição:** `webhook/route.ts` verifica `pagamento.status === 'aprovado'` (tabela pagamentos). Deve verificar `presente.status_pagamento === 'PAID'` para idempotência real (evitar processar o mesmo pagamento duas vezes).
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Webhook do PagBank pode ser disparado mais de uma vez. Sem idempotência correta, pode gerar duplicações.
- **Status:** ⏳ Pendente — Fase 1

---

### ALERTA-012: Sem `/api/auth/profile` (GET/PATCH)
- **Descrição:** Rota não existe. Hooks `useProfile` e tela de AccountSettings dependem dela.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Necessária para Fase 1 (perfil do criador).
- **Status:** ⏳ Pendente — Fase 1

---

### ALERTA-013: Transforms de imagem Supabase nunca usados
- **Descrição:** `getPublicUrl` com parâmetro `transform` definido na Skill mas nunca usado. Fotos servidas em tamanho original (4–8MB cada), causando lentidão.
- **Decisão:** ✅ TRATAR AGORA
- **Justificativa:** Performance direta na experiência do destinatário (abertura do presente).
- **Status:** ⏳ Pendente — junto com fix de upload

---

### ALERTA-014: `prefers-reduced-motion` — zero ocorrências
- **Descrição:** Nenhum arquivo respeita a preferência de acessibilidade. Animações intensas podem causar desconforto físico.
- **Decisão:** ⏸️ BACKLOG
- **Justificativa:** Importante, mas não bloqueia o produto. Prioridade após MVP.
- **Se BACKLOG:**
  - **Fase sugerida:** Fase 4 (Refinamentos)
  - **Prioridade:** Média
- **Status:** 📋 Backlog

---

### ALERTA-015: Nomes de plano hardcoded em múltiplos arquivos
- **Descrição:** `"Básico"`, `"Completo"`, `"Premium"` duplicados em wizard e checkout. Deve vir de `PLANO_NOMES` em `presenteConfig.ts`.
- **Decisão:** ⏸️ BACKLOG
- **Justificativa:** Não quebra nada agora. Resolver junto com correção dos preços (já que vai reescrever `presenteConfig.ts`).
- **Se BACKLOG:**
  - **Fase sugerida:** Fase 1 (junto com ALERTA-003)
  - **Prioridade:** Baixa
- **Status:** 📋 Backlog

---

### ALERTA-016: `app/create` duplicado (legacy)
- **Descrição:** Existe tanto `/app/criar/` quanto `/app/create/`. Um é legacy.
- **Decisão:** ⏸️ BACKLOG
- **Justificativa:** Não causa bug ativo. Limpar junto com reescrita do wizard v2.
- **Status:** 📋 Backlog

---

## 💎 GAPS DE QUALIDADE — DECISÕES

### GAP-001: Motion tokens semânticos (Valentine-Web-App)
- **Referência externa:** `Nischhalsubba/Valentine-Web-App` — usa `motionTokens.ts` com durações padronizadas (140ms micro / 720ms hero / 1500ms hold) e `prefers-reduced-motion`
- **Estado atual do Ori:** Animações Framer Motion com `duration` hardcoded em cada componente. Zero `useReducedMotion()`.
- **Avaliação:** Gap real de qualidade e acessibilidade
- **Decisão:** ✅ ADOTAR
- **Justificativa:** Ori é produto emocional — durações inconsistentes quebram o arco narrativo. `prefers-reduced-motion` é requisito de acessibilidade.
- **Se ADOTAR:**
  - **Onde inserir no plano:** Fase 4 — Refinamentos
  - **Texto sugerido:**
    ```
    Criar lib/motionTokens.ts com tokens semânticos:
    MOTION.micro  = 0.12s (hover, focus)
    MOTION.step   = 0.25s (transições de step)
    MOTION.reveal = 0.45s (entradas de card/página)
    MOTION.hold   = 0.8s  (pausas emocionais)
    MOTION.spring = spring stiffness:300 damping:30 (interativos)

    Criar useMotion() hook que retorna { duration: 0 } se prefers-reduced-motion.
    Migrar todos os componentes animados para usar MOTION tokens.
    ```
- **Status:** ⏳ Pendente — Fase 4

---

### GAP-002: localStorage com TTL e deep merge (react-step-form)
- **Referência externa:** `benjamincharity/react-step-form` — storage adapter com TTL, merge persistente de estado, discriminador de versão
- **Estado atual do Ori:** `useWizard.ts` salva draft sem TTL, sem `schemaVersion`, com spread raso (quebra campos aninhados na migração v1→v2)
- **Avaliação:** Gap crítico — vai causar crash na migração para v2
- **Decisão:** ✅ ADOTAR
- **Justificativa:** Sem TTL e sem `schemaVersion`, usuários com draft v1 vão ter crash silencioso. Fix obrigatório antes do deploy da v2.
- **Se ADOTAR:**
  - **Onde inserir no plano:** Fase 1 — Fundação v2
  - **Texto sugerido:**
    ```
    Em useWizard.ts:
    - DraftEnvelope com schemaVersion: 2 e savedAt: timestamp
    - TTL de 30 dias: descartar drafts expirados no loadDraft()
    - Descartar drafts com schemaVersion !== 2
    - deepMerge(DEFAULT_WIZARD, saved.data) em vez de spread raso
    ```
- **Status:** ⏳ Pendente — Fase 1

---

### GAP-003: React Hook Form seletivo em StepHistoria (formik-vs-react-hook-form)
- **Referência externa:** `dorji-dev/formik-vs-react-hook-form` — RHF + Zod + zodResolver em multi-step, validação condicional, watch() reativo
- **Estado atual do Ori:** Steps não têm RHF. StepHistoria vai ter 7 campos com validação complexa (datas, signo calculado, countdown).
- **Avaliação:** Gap pontual — RHF necessário apenas em StepHistoria e StepConstrucaoCartas
- **Decisão:** ✅ ADOTAR (seletivo)
- **Justificativa:** StepHistoria tem validação de data ISO, signo calculado em tempo real via `watch('marcaZero')`, e countdown de `dataEntrega`. Gerenciar isso com `useState` é 3x mais código que RHF.
- **Se ADOTAR:**
  - **Onde inserir no plano:** Fase 2 — Wizard v2 (spec dos steps)
  - **Texto sugerido:**
    ```
    StepHistoria e StepConstrucaoCartas: usar React Hook Form + zodResolver.
    Demais steps: useState direto no useWizard (seleção visual, drag-and-drop).
    Não usar FormProvider global — cada step é independente.
    ```
- **Status:** ⏳ Pendente — Fase 2

---

### GAP-004: RLS em `storage.objects` (supabase-nextjs-template)
- **Referência externa:** `Razikus/supabase-nextjs-template` — RLS policies completas para file storage
- **Estado atual do Ori:** Bucket `fotos` sem RLS. Qualquer usuário autenticado pode acessar fotos de outros.
- **Avaliação:** Gap de segurança crítico
- **Decisão:** ✅ ADOTAR
- **Justificativa:** Ver ALERTA-004. Já decidido como TRATAR AGORA.
- **Se ADOTAR:**
  - **Onde inserir no plano:** Fase 1 — junto com migration 009 ou migration 010 separada
- **Status:** ⏳ Pendente — Fase 1

---

### GAP-005: `lib/validations.ts` centralizado (saas-template)
- **Referência externa:** `adrianhajdin/saas-template` — `lib/validations` com schemas Zod reutilizáveis, sem duplicação por rota
- **Estado atual do Ori:** Schemas Zod duplicados em cada rota API (zDiaMes, zDataISO, zTelefone reescritos em cada arquivo)
- **Avaliação:** Gap de manutenção — quando o regex de telefone mudar, vai precisar atualizar 6 arquivos
- **Decisão:** ✅ ADOTAR
- **Justificativa:** Skill já define `lib/validations.ts` como obrigatório. É uma omissão de implementação.
- **Se ADOTAR:**
  - **Onde inserir no plano:** Fase 1 — Fundação v2 (antes de criar as rotas v2)
- **Status:** ⏳ Pendente — Fase 1

---

### GAP-006: `fotoUrl()` helper + transforms de imagem (Supabase Docs)
- **Referência externa:** Supabase Docs — `getPublicUrl` com `transform` (width, height, quality, resize, WebP)
- **Estado atual do Ori:** Fotos servidas em tamanho original (4–8MB). `transform` nunca usado.
- **Avaliação:** Gap de performance crítico para experiência do destinatário
- **Decisão:** ✅ ADOTAR
- **Justificativa:** Ver ALERTA-013. Presente de 15 fotos sem transform = 60–120MB de dados carregados no celular da pessoa amada.
- **Se ADOTAR:**
  - **Onde inserir no plano:** Fase 1 — junto com fix de upload (REF-07)
  - **Texto sugerido:**
    ```
    Criar fotoUrl(url, width, quality=80) em components/experiencia/templates/context.ts
    Tamanhos: thumbnail=400, destaque=800, fullscreen=1080, lista=200
    ```
- **Status:** ⏳ Pendente — Fase 1

---

### GAP-007: Upload client-side — fix do bug de corrupção (supabase/storage Issue #86)
- **Referência externa:** `supabase/storage Issue #86` — upload via API Route Node.js corrompe binário para 15 bytes
- **Estado atual do Ori:** Upload via `/api/presentes/[id]/fotos/route.ts` — bugado em produção
- **Avaliação:** Bug confirmado, não é gap de qualidade — é bug ativo
- **Decisão:** ✅ ADOTAR (já em ALERTA-002)
- **Se ADOTAR:**
  - **Onde inserir no plano:** Fase 1 — URGENTE
  - **Texto sugerido:**
    ```
    Criar hook useUploadFoto(presenteId):
    1. compressImage() → WebP
    2. supabase.storage.from('fotos').upload() direto do browser
    3. POST /api/presentes/[id]/fotos/registrar — só metadata (path, size)
    Remover lógica de upload de app/api/presentes/[id]/fotos/route.ts
    ```
- **Status:** ⏳ Pendente — Fase 1 (URGENTE)

---

### GAP-008: `compressImage()` com canvas → WebP
- **Referência externa:** Padrão de compressão client-side com canvas API
- **Estado atual do Ori:** Sem compressão. Foto de câmera (8MB HEIC) enviada inteira.
- **Avaliação:** Gap de performance e custo (storage Supabase)
- **Decisão:** ✅ ADOTAR
- **Justificativa:** Usuários de iPhone enviam HEIC de 8MB. Sem compressão, o storage vai encher rapidamente e o carregamento do presente vai ser lento.
- **Se ADOTAR:**
  - **Onde inserir no plano:** Fase 1 — junto com GAP-007 (upload client-side)
  - **Texto sugerido:**
    ```
    Criar lib/imageUtils.ts com:
    - compressImage(file, { maxWidth: 1920, quality: 0.85 }) → Blob WebP
    - validarArquivo(file) — checa tipo e 5MB antes de comprimir
    MAX_SIZE frontend: 5MB (bloquear antes do upload)
    ```
- **Status:** ⏳ Pendente — Fase 1

---

### GAP-009: Zod nos responses do PagBank (pagbank-node-api)
- **Referência externa:** `heronoa/pagbank-node-api` — client HTTP com validação de response
- **Estado atual do Ori:** `pagbankFetch<T>` usa `res.json() as Promise<T>` sem validação. Erro silencioso se PagBank mudar o contrato.
- **Avaliação:** Gap de robustez
- **Decisão:** ✅ ADOTAR
- **Justificativa:** PagBank já mudou o formato de response em atualizações anteriores. Sem Zod, o erro só aparece em runtime quando o frontend tenta acessar um campo que não existe.
- **Se ADOTAR:**
  - **Onde inserir no plano:** Fase 1 — criar `lib/pagbankClient.ts` com schemas Zod
- **Status:** ⏳ Pendente — Fase 1

---

### GAP-010: `templateRouter.tsx` com `next/dynamic` (Next.js Docs)
- **Referência externa:** Next.js Docs — `next/dynamic` com `loading` fallback, `ssr: false`
- **Estado atual do Ori:** `ExperienciaAmOri.tsx` monolítico. Nenhum sistema de templates existe.
- **Avaliação:** Gap arquitetural crítico — sem templateRouter, não é possível ter múltiplos universos visuais
- **Decisão:** ✅ ADOTAR
- **Justificativa:** Core do produto. Já definido na Skill. Ver ALERTA-001 (bloqueia toda a v2).
- **Se ADOTAR:**
  - **Onde inserir no plano:** Fase 3 — Templates
  - **Texto sugerido:**
    ```
    Criar components/experiencia/templateRouter.tsx
    Usar next/dynamic com ssr: false para cada template
    TemplateSkeleton como fallback de loading
    Fallback para template 'romantico' se universo não encontrado
    NUNCA usar React.lazy (ver CONFLITO-001)
    ```
- **Status:** ⏳ Pendente — Fase 3

---

### GAP-011: Migration 009 segura — sem risco de ADD CONSTRAINT (Supabase CLI Issue #2521)
- **Referência externa:** Supabase CLI Issue #2521 — migrations aditivas seguras, multi-version schemata
- **Estado atual do Ori:** Migration 009 não existe ainda. O plano original tinha ADD CONSTRAINT sem safety.
- **Avaliação:** Gap de segurança na migration (já resolvido em CONFLITO-005)
- **Decisão:** ✅ ADOTAR — Opção B (sem CHECK, validar no Zod)
- **Justificativa:** Ver CONFLITO-005. Skill seção 3.3 é explícito: sem CHECK constraints de enum no banco.
- **Status:** ⏳ Pendente — Fase 1

---

## ✅ ITENS COERENTES (confirmados)

- [X] TypeScript passa sem erros — `tsc --noEmit` exit 0
- [X] Migrations 001–008 são incrementais, sem DROP de dados ou conflitos
- [X] `unit_amount` em centavos: `Math.round(totalBrl * 100)` — correto
- [X] Zod presente em todas as rotas de API para validação de input
- [X] `reference_id` e `notification_urls` presentes no payload do checkout PagBank
- [X] Idempotência básica no webhook (mesmo que via campo errado — ver ALERTA-011)
- [X] RLS ativo em todas as tabelas do banco de dados
- [X] Rate limiting em `/api/auth/register`
- [X] Ownership checks (`userId`) verificados em todas as rotas
- [X] `withApi` handler wrapper presente e consistente
- [X] Nenhum import quebrado dos componentes deletados — refactor limpo
- [X] `lib/dateCalculations.ts` existe e importado corretamente
- [X] HMAC SHA-256 para verificação de assinatura do webhook PagBank
- [X] Tema `wizard-theme` (light romantic) aplicado em wizard, dashboard, checkout
- [X] `WizardShell.tsx` funcional com OriPanel e TornEdge

---

## 📝 NOTAS ADICIONAIS

**Ordem de execução recomendada:**

```
HOJE (antes do próximo deploy):
  1. Corrigir lib/presenteConfig.ts (preços + exports) — ALERTA-003
  2. Fix upload client-side — ALERTA-002 + GAP-007 + GAP-008

FASE 1 (7–10 dias):
  3. Migration 009 com safety (sem CHECK)
  4. RLS storage.objects (4 policies)
  5. lib/wizardData.ts separado + WizardData v2
  6. useWizard.ts: migrarV1V2 + TTL + deep merge
  7. lib/validations.ts centralizado
  8. lib/pagbankClient.ts com Zod
  9. /api/auth/profile (GET/PATCH)
  10. RegisterSchema com full_name + telefone
  11. fotoUrl() helper + transforms
  12. Corrigir redefinir-senha para wizard-theme
  13. Idempotência webhook via status_pagamento
  14. PAGBANK_ENV variável de ambiente

FASE 2–4: wizard v2, templates, refinamentos
```

**Mudanças nos documentos necessárias:**
- `REGRAS-templates-presentes.md` → substituir React.lazy por next/dynamic (CONFLITO-001)
- `SKILL_Ori_SaaS.md` → seção 7.2 referenciar REGRAS doc (CONFLITO-002); adicionar 4 policies RLS (OMISSÃO-002); adicionar PAGBANK_ENV (OMISSÃO-003); adicionar spec de hooks (OMISSÃO-005)
- `plano-melhoria-tela-criador.md` → corrigir `momento_tipo !== null` para `schema_version === 2` (CONFLITO-003); remover ADD CONSTRAINT (CONFLITO-005); adicionar spec de rotas IA (OMISSÃO-001); spec de /resumo (OMISSÃO-004)

---

## 🔄 PRÓXIMAS AÇÕES

| # | Ação | Responsável | Prazo | Status |
|---|------|-------------|-------|--------|
| 1 | Corrigir preços em lib/presenteConfig.ts | Dev | Hoje | ⏳ |
| 2 | Fix upload client-side (useUploadFoto + compressImage) | Dev | Hoje | ⏳ |
| 3 | Atualizar REGRAS-templates-presentes.md (React.lazy → next/dynamic) | Carolina | Hoje | ⏳ |
| 4 | Atualizar plano técnico com base neste log (CONFLITO-003, OMISSÕES 001-004) | IA + Carolina | Esta semana | ⏳ |
| 5 | Atualizar SKILL_Ori_SaaS.md (CONFLITO-002, OMISSÕES 002-003-005) | IA + Carolina | Esta semana | ⏳ |
| 6 | Criar migration 009 (sem CHECK, com colunas v2) | Dev | Fase 1 | ⏳ |
| 7 | Criar RLS storage.objects (4 policies) | Dev | Fase 1 | ⏳ |
| 8 | Reescrever useWizard.ts (v2 + TTL + deep merge) | Dev | Fase 1 | ⏳ |
| 9 | Criar lib/validations.ts centralizado | Dev | Fase 1 | ⏳ |
| 10 | Criar lib/pagbankClient.ts com Zod | Dev | Fase 1 | ⏳ |
| 11 | Re-rodar auditoria após Fase 1 para validar correções | Carolina | Pós Fase 1 | ⏳ |
| 12 | Versionar plano: v2.0 → v2.1 | Carolina | Esta semana | ⏳ |
| 13 | Versionar skill: v1.0 → v1.1 | Carolina | Esta semana | ⏳ |

---

## HISTÓRICO DE VERSÕES

| Versão | Data | O que mudou | Quem alterou |
|--------|------|-------------|--------------|
| v1.0 | 2026-05-24 | Auditoria inicial do plano v2.0 — 16 bloqueantes, 11 altos, 5 médios, 5 conflitos, 5 omissões, 11 gaps | Claude Sonnet 4.6 |

---

*Log gerado em 2026-05-24. Próxima auditoria: após conclusão da Fase 1.*
