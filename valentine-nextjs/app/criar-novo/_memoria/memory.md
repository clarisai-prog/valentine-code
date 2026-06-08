# memory.md — Decisões & achados (append-only)

> Log do workstream. Cada entrada: data · o quê · porquê.

## Decisões fixadas

### 2026-06-07 — Escopo: jornada inteira (wizard + checkout)
Pele nova cobre `/criar` **e** `/checkout`. **Por quê:** a proposta dos especialistas cobre a jornada
completa; o checkout é o clímax de conversão.

### 2026-06-07 — Coexistência: rotas paralelas
`app/criar-novo/` e `app/checkout-novo/`. Vivos intocados; flip troca qual o vivo serve; rollback 1 linha.

### 2026-06-07 — Narrativa: adotar a Camada A
Fluxo conversacional/copy/decoy da proposta. **Cortar pergunta na tela OK; cortar CAMPO do contrato →
avisar + indicar risco** (decisão da Carol). Pré-req da F5: a proposta commitada em-tree.

### 2026-06-07 — Estética: quiet luxury, Framer Motion, data-driven
Sob `--wiz-*` (creme/rosa). **Sem canvas, sem GSAP, sem preço hardcoded.** A 1ª versão dos especialistas
(canvas/GSAP/roxo/preço fixo) foi rejeitada; eles recuaram nos 3 pontos.

### 2026-06-07 — Lógica do checkout: extrair `useCheckout()`
Refactor comportamento-idêntico que toca o `CheckoutClient` vivo **1x** (validado) → fonte única; pele
nova consome. **Por quê:** duplicar lógica de pagamento até o flip é risco de divergência/bug financeiro.

### 2026-06-07 — Governança em `notas/PLANOS/wizard-refactor/`
Mudou da decisão inicial (`app/criar-novo/_memoria/`, colado no código) para `notas/PLANOS/` por
**convenção do `CLAUDE.md`** (planos em `notas/PLANOS/`, auditorias em `notas/**/AUDITORIA/`) + sobrevive
ao flip/aposentadoria da pasta paralela. Tudo agrupado em `wizard-refactor/` (plano + instructions +
memory + proposta) em vez de espalhar — pequeno desvio do "plano direto em PLANOS/", a favor de coesão.

## Achados forenses (estado real lido bit a bit)

### 2026-06-07 — `metadados_casal` não vai pros templates
Zero matches em `app/p/[slug]`. É lido em `lib/presente/loadPresenteData.ts:35` (→ prompts IA) + rotas
`mapa-estrelas`, `jogo/estado`, `unlock`. Cortar degrada **geração**, não render. Corrige o alvo da auditoria.

### 2026-06-07 — Auth de rota é hardcoded no middleware
`middleware.ts:48` `PROTECTED = ['/criar','/dashboard','/admin']`, match `path === p || startsWith(p+'/')`.
`/criar-novo` **não** é coberto → add ao array na F4. (`/checkout` se auto-guarda na `page.tsx`, não via middleware.)

### 2026-06-07 — Checkout vivo já é data-driven e correto
`CheckoutClient.tsx` usa `usePlanos` com fallback (`:123-135`), calcula `total = base + extras − desconto`
com cupom e add-ons reais (`:138-149`), Framer Motion, tema `--wiz-*`, `MpBrickApi.setAmount` dinâmico.
O esqueleto dos especialistas **regredia** isso → confirma "moodboard, não patch".

### 2026-06-07 — Checkout é monolito; wizard é fatorado
A lógica do checkout vive inline em `CheckoutClient.tsx:52-390` (daí a extração `useCheckout`). O wizard
já tem a lógica em hooks reusáveis → a pele nova do wizard só importa.

### 2026-06-07 — 🚧 BLOQUEIO: `notas/` é gitignored
`.gitignore` da raiz do git (`/Users/carolina/Music/Valentine-s_Day/.gitignore:6`) ignora **`notas/`
inteiro**, exceto `notas/personalizacao-universos/shubenkovyakobiwedding.CLEAN/` (linhas 7-8, e o `.CLEAN`
provavelmente foi `git add -f`). Logo a governança migrada pra `notas/PLANOS/wizard-refactor/` **NÃO é
versionável** → quebra o pré-req da F5 (proposta em-tree pro implementador/Ultraplan). A migração (que eu
recomendei "pela convenção CLAUDE.md") **regrediu o objetivo**; `app/criar-novo/_memoria/` original ERA
versionável (`app/` não é ignorado). Decisão da Carol pendente — opções: (A) voltar a governança pra `app/`
(versiona sem truque; era a decisão original); (B) exceção no `.gitignore` pra `wizard-refactor/`
(`git add -f` ou padrão `!`); (C) pasta versionável nova fora de `notas/`.

### 2026-06-07 — ✅ RESOLVIDO: governança volta pra `app/criar-novo/_memoria/`
Decisão da Carol: opção (A). A migração pra `notas/` foi **revertida** — governança (plano + instructions
+ memory + proposta) vive em `app/criar-novo/_memoria/`, versionável com `git add` simples. **Aprendizado:**
checar `.gitignore` ANTES de escolher onde versionar doc; a convenção `notas/PLANOS/` do `CLAUDE.md` é pra
docs **locais** (ignorados), não pra artefato que precisa ir pro repo. A decisão original da Carol (colado
no código) estava certa pro objetivo; eu a reverti à toa e tive que desfazer.

### 2026-06-07 — Build local bloqueado: `main` local behind 3 (sem `e398d7c`)
`npm run build` falha em `app/api/admin/cupons/route.ts` (`export CupomCreateSchema` ilegal) — bug já
corrigido no `origin/main` (`e398d7c` → `const` local) e **verde em produção**. O `main` LOCAL está
**behind 3** e não tem esse commit; o working tree ainda carrega a versão antiga. **O andaime da F4
compila** ("Compiled successfully in 84s"); a falha é **pré-existente, não do workstream**. Pra build
local verde (e pra commitar/pushar a pele nova), o local precisa **sincronizar com origin/main** —
delicado pelo working tree sujo (higiene B + desvios React + andaime). Decisão da Carol. Ver
[[reference_next15_route_exports]].

## Log de evolução
- **2026-06-07** — F0–F3 ✅ (campo mapeado, proposta lida 100% + classificada, decisões fixadas,
  plano refinado via Ultraplan e aprovado localmente). F4 em andamento: governança versionável em
  `app/criar-novo/_memoria/` (tentativa de migrar pra `notas/` revertida — `notas/` é gitignored).
  **Próximo:** criar `page.tsx` placeholder das duas rotas + auth (middleware `/criar-novo` +
  self-guard `/checkout-novo`) — **pausado aguardando sinal da Carol.**

- **2026-06-07 (cont.)** — **F4 CONCLUÍDA.** Sync: fast-forward cirúrgico do main local → `e398d7c`
  (só o cupons; build local destravado, **verde**). Faxina do working tree na branch
  `feat/jornada-criador-pele-nova`: C1 andaime + governança · C2 higiene B (refactor) · C3 fonte Inter
  Tight + preview dev + ceu-placeholder. Desvio React **descartado** (templates de produção restaurados;
  `casamento/`+`romantico/`+`universos.ts` deletados; `universos-dados.ts` revertido → lista UniversoId
  alinhada 12). Textos do casamento preservados em `notas/personalizacao-universos/casamento-dados-referencia.md`.
  Untracked não-decididos: `app/p/COMO_CRIAR_UNIVERSO.md` (doc do desvio) + 3 texturas `public/experiencia/*.jpg`.
  **Pendente:** push da branch + F5.

- **2026-06-07 (F5 início)** — Decisão de campos: "narrativa + preservar alto valor" → mantém
  `como_conheceram` (IA) e `data_entrega` (dashboard); corta `momento_subtipo` + `metadados_casal`;
  `apelido` vira micro-opcional (auditoria: nenhum quebra render; degradam IA/dashboard, editáveis no
  dashboard). **Vertical slice construído:** `_config/atos.ts` (abertura + 4 atos), casca editorial
  `WizardShellNovo` (sem papel/coração; progresso fino, respiro, Playfair), `AtoAbertura`, **Ato 1 real**
  `AtoMomento` (momento + nome + apelido + data + **odômetro de dias**), stubs navegáveis atos 2-4,
  `page.tsx` composição (reusa `useWizard`/`useWizardPersistence`; chat/fields importados do /criar; saída
  → `/checkout-novo`). Typecheck + lint + build verdes. **Pendente:** feedback visual da Carol no preview
  ANTES de replicar nos atos 2-4 (História/Universo/Construção).

- **2026-06-08 (F5 atos 2–4)** — Estética do slice **aprovada pela Carol** no `/preview-criar`. Construídos
  e plugados os atos reais: `AtoHistoria` (aniversários/cidade/como_conheceram/data_entrega — nome/marco já
  no Ato 1), `AtoUniverso` (grade do universo principal + Momento Final; **corta** secundários/personalidades/
  hobbies/estilo), `AtoConstrucao` (subtabs Fotos/Música/Cartas/Jornada reusando os sub do `/criar`, **sem
  PreviewVivo** — narrativa esconde o preview). `page.tsx` + harness consomem os 5 atos; `AtoStub` removido
  (órfão). typecheck + lint verdes. Fluxo abertura→Ato1→2→3→4→`/checkout-novo` navegável no `/preview-criar`
  (sem login). **Pendente:** build com dev parado + commit/push; F6 (checkout).

## Sessão remota
- Ultraplan (`session_01VjF6m79EitL8MbTyd9c7ik`) gerou o plano refinado; a Carol teleportou de volta e
  **aprovou localmente**. A sessão remota depois expirou (90 min) — irrelevante, o plano local vale.
