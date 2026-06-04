# Plano — Verificação, Implantação e Melhorias do Dashboard do Cliente

> Origem: auditoria básica da Carolina em `/dashboard` (6 pontos), 2026-06-03.
> Base de análise: `origin/main` (produção). A working tree `refactor/wizard-criar`
> tem o `/p/[slug]` meio-reestruturado — **toda análise de produção foi feita em `origin/main`**.

## Convenções de execução (lições do incidente de schema)
- Cada item = **branch próprio + PR + preview Vercel**, verificado (`tsc --noEmit`,
  `eslint --max-warnings 0`, `vitest`) **antes** do merge. Build de produção é na Vercel.
- Mudança de banco = **migration numerada**, aplicada por ops **só depois** do código
  novo estar live (código novo deve rodar com ou sem a coluna).
- Sem `gh`/token na máquina: PR é criado pelo link `compare/main...<branch>`.

---

## P1 — Ativar a galeria

> **VERIFICADO (2026-06-03).** Confirmado: `dashboard/page.tsx` só tem `activeTab: 'projetos' | 'conta'`
> — **não existe estado/view de galeria**. O NavItem "Galeria" (`DashboardSidebarV2`) está `disabled`
> e, mesmo habilitado, não renderizaria nada. Ativar = (1) estender o tipo `activeTab` p/ `'galeria'`,
> (2) habilitar o NavItem, (3) construir a view. Esforço **M** mantido.

**Diagnóstico**
- `app/dashboard/_components/DashboardSidebarV2.tsx:78-82` — NavItem **"Galeria"** está
  `disabled` com badge **"Em breve"** (render em `:234-241`). Não há view ligada.
- As fotos existem na tabela `fotos` e há rota `app/api/(presente)/presentes/[id]/fotos/route.ts`
  (que **revalida** — bom). A galeria read-only já aparece em `dashboard/revisar/[id]` (`PreenchidoCard.tsx:51`).

**Verificação**
1. Definir o que a aba Galeria deve fazer: gerir fotos do presente selecionado (upload, ordenar, remover) ou só visualizar.
2. Conferir a rota `fotos` (métodos suportados: GET/POST/DELETE/ordem?) e o limite de fotos por plano.
3. Conferir upload → Supabase Storage (bucket, policies, tamanho máx.).

**Implementação**
- Remover `disabled`, adicionar `activeTab === 'galeria'` no `page.tsx` do dashboard.
- View de galeria: grid de fotos do presente ativo, upload, reordenar (drag ou setas), remover — reusando a rota `fotos`.
- Garantir `revalidateTag` no salvar (ver P5) para o `/p/[hash]` refletir.

**Esforço:** M · **Risco:** baixo (feature isolada).

---

## P2 — Config: mostrar todos os projetos + limite de criação + retomar/zero

Três sub-itens distintos.

### 2a. Mostrar todos os projetos (finalizados e não)
> **VERIFICADO (2026-06-03) — quase pronto.** A rota correta é `GET /api/dashboard`
> (`app/api/(criador)/dashboard/route.ts`), que faz `.eq('usuario_id', user.id)` **sem filtro de
> status** → já devolve rascunho + pago + publicado, enriquecido com `pagamento_id` (pagamentos
> aprovados) e `accepted` (propostas). `dashboard/page.tsx` faz `presentes.map(...)` **sem filtro**.
> Ou seja: **já mostra todos**. Falta só o **badge de status claro** no `PresenteAtelierCard`
> (o dado já chega: `statusAtivo`, `pagamentoId`, `planoTipo`). Não toca banco/API.
- **Impl.:** badge de status por estado (rascunho / aguardando pagamento / pago / publicado) no card.
- **Esforço:** P (só UI).

### 2b. Limite de projetos criados (regra de negócio nova)
> **VERIFICADO (2026-06-03).** Confirmado: `POST /api/presentes` só tem
> `enforceRateLimit(presentes:create:<id>, 10, 60_000)` e chama `createPresente` (insert puro).
> **Zero limite de criação, zero regra "apagar/pagar antes".** Trabalho 100% novo.
- **Diag.:** **NÃO existe limite hoje** — `presentes/route.ts` só tem `enforceRateLimit`.
- **Regra alvo:**
  - Campo de controle no **admin** (limite por usuário — ex.: `profiles.limite_projetos`,
    default global configurável).
  - Só pode **criar novo** se: o antigo foi **apagado** OU o antigo já foi **pago**.
  - Se o último **não foi pago** → só consegue **editar** (não cria outro).
- **Impl.:**
  - Migration: coluna `limite_projetos` em `profiles` (ou tabela de config) — nullable, default.
  - Admin UI: editar o limite no perfil do usuário.
  - Enforce no **servidor** (`POST /api/presentes`): contar projetos não-pagos do usuário;
    bloquear criação conforme a regra + limite; mensagem clara.
  - Dashboard: esconder/explicar o botão "novo" quando bloqueado.
- **Esforço:** G · **Risco:** médio (toca criação + admin + banco).

### 2c. Retomar vs começar do zero (parcialmente pronto)
> **VERIFICADO (2026-06-03) — funciona.** `useWizardPersistence.ts:53-66`: "começar do zero" lê o id
> do envelope local, faz `DELETE /api/presentes/{id}` do rascunho antigo e limpa o localStorage
> (best-effort; se o DELETE falhar, crons de rascunhos limpam). Retomar via peek do draftId existe.
> **Gap real:** nada garante **1 rascunho não-pago por usuário** — isso só fecha junto com **2b**.
- **Diag.:** **já existe parte** — `useWizardPersistence.ts:53-66` ("#5 Começar do zero apaga
  o rascunho antigo no servidor") e `app/criar/page.tsx:95` ("Quer continuar de onde parou?").
- **Verificação:** confirmar que (i) retomar continua do último rascunho; (ii) começar do zero
  apaga o rascunho anterior (não acumula no banco/dashboard); (iii) idealmente **só 1 rascunho
  não-pago por usuário** (alinha com 2b).
- **Impl.:** corrigir gaps achados na verificação; garantir unicidade do rascunho não-pago.
- **Esforço:** P-M (em cima do que existe).

---

## P3 — Mapa do céu não carrega imagens / dados corretos

> **VERIFICAÇÃO FECHADA (2026-06-03, via SQL no Supabase). Causa raiz: DADO STUB, não infra/código.**
> Descartados por evidência: (a) **envs OK** (`ASTRONOMY_APP_ID/SECRET` existem na Vercel);
> (b) **bucket OK** — `select name,public from storage.buckets` mostrou `media` **`public=true`**
> (e `fotos-presentes` também); (c) **código OK** — `placehold.co` **nunca** esteve no repo
> (`git log -S` vazio); a rota só grava URLs reais persistidas no Storage.
> **O que realmente aconteceu:** `storage.objects` sob `astronomy/` está **vazio** (nenhum PNG real
> jamais subiu) e o único presente com add-on (`b4329eaf-…`, o de teste) tem
> `mapa_estrelas_url = {"stars":"https://placehold.co/600x400/…?text=Mapa+das+Estrelas",…}` —
> **um placeholder seedado à mão em teste**. Como `mapa-estrelas/route.ts:115` faz *cache hit* em
> qualquer `mapa_estrelas_url` não-nulo, a rota **nunca chama a AstronomyAPI** → o mapa real nunca
> gera. Disparo: `PresenteAtelierCard.tsx:118` (dashboard); render: `TelaCeuEstelar.tsx:52`
> (`<img src={starUrl}>`, img cru — placehold.co até carrega como caixa cinza "Mapa das Estrelas").
> **Remediação (sem mudança de código obrigatória):** `UPDATE presentes SET mapa_estrelas_url = NULL
> WHERE mapa_estrelas_url LIKE '%placehold.co%'` → na próxima abertura do card o fluxo real roda,
> persiste no `media` (público ✓) e devolve URL real. **Hardening opcional:** `parseCacheField`
> rejeitar URLs `placehold.co`/não-Storage como cache inválido (defesa se stub for seedado de novo).
> **Pré-checar dados corretos:** o presente precisa de `marco_zero_data` (obrigatório, senão 400),
> e idealmente `signo_destinatario` + `cidade_encontro` p/ o mapa certo.
>
> **UPDATE — 2º bloqueio descoberto (2026-06-03): CREDENCIAL DA ASTRONOMYAPI INVÁLIDA.** Após limpar
> o placeholder e clicar "Gerar meu céu", deu **"Erro ao gerar imagens astronômicas"** (rota linha
> 214 — as DUAS chamadas falharam). Teste direto na AstronomyAPI com as credenciais da Vercel
> (`ASTRONOMY_APP_ID=e28fd19e-…`, secret `e3836e8a…`, 56 hex): **HTTP 403** `{"Message":"User is not
> authorized … explicit deny in an identity-based policy"}` em TODOS os endpoints (star-chart,
> moon-phase e até `/bodies`), com **e sem** Origin/Referer. **Controle:** credencial propositalmente
> errada → **403 idêntico**; sem auth → 401 (diferente). ⇒ a credencial real é tratada como
> **inválida**. Causa = **`ASTRONOMY_APP_SECRET`/ID errado na Vercel** (truncado/rotacionado/de outra
> app). **Não é código.** **Ação (Carolina):** no painel da AstronomyAPI (app "Ori Guardi") copiar/
> regenerar o Application Secret, atualizar `ASTRONOMY_APP_SECRET` (e ID se mudou) na Vercel
> (Prod+Preview, sem espaço/truncar) → **redeploy** (env var só vale com novo deploy) → "Gerar meu
> céu". (Validar antes com o curl: HTTP 200 = ok.) O fix do placeholder/bucket continua válido e necessário.

**Diagnóstico** (`app/api/(criador)/mapa-estrelas/route.ts`)
- Busca AstronomyAPI: `star-chart` + `moon-phase`, auth `Basic` com `env.ASTRONOMY_APP_ID` /
  `env.ASTRONOMY_APP_SECRET` (`:122-123,169,178`).
- Persiste PNG no **Supabase Storage** e usa `getPublicUrl` (`:70-72`) → **exige bucket público**.
  `cacheControl: immutable` (`:60`) — uma URL ruim fica cacheada "para sempre".
- Grava em `presentes.mapa_estrelas_url`; retorna **500 "Erro ao gerar imagens astronômicas"** em falha (`:214`).
- A **refatoração de schema tocou esta rota** — possível regressão na leitura de campos.

**Verificação (ordem de probabilidade)**
1. **Env em produção**: `ASTRONOMY_APP_ID` / `ASTRONOMY_APP_SECRET` setados na Vercel? (faltando → 500).
2. **Bucket público**: `getPublicUrl` só serve imagem se o bucket for público + policies de leitura.
3. Reproduzir a chamada num presente real e inspecionar: status 500? `mapa_estrelas_url` salvo e acessível?
4. **Dados corretos**: geocoding Nominatim de `cidade_encontro`, `marco_zero_data`,
   `signo_destinatario` — validar os parâmetros enviados à API (lat/long/data/hora).

**Implementação:** corrigir conforme a causa (env, bucket/policy, parsing pós-refactor);
erro visível ao usuário + log; invalidar URL ruim cacheada se necessário.

**Esforço:** M (depende da causa) · **Risco:** baixo no código, médio em config/infra.

---

## P4 — Lista selecionável de ícones na linha do tempo

> **VERIFICADO (2026-06-03) — edição já existe, falta o picker.** O ícone **já é editável**: é um
> `<input>` de **texto livre** — marcos `value={m.icone}` (`PersonalizarDrawer:252`) e conquistas
> `value={c.icone_url}` (`:310`), o usuário digita o emoji na mão. O pedido **não** é "adicionar
> edição", é **substituir o texto livre por um picker curado selecionável**. Persistência já pronta
> (`icone` em `linha_tempo`, `icone_url` em `conquistas` — escreve=lê, ver P5).

**Diagnóstico**
- Hoje `icone` é `<input>` de texto livre (default `'❤️'` marcos / `'🏆'` conquistas) no
  `PersonalizarDrawer` (`:252,310`). **Sem picker** — edição por digitação manual do emoji.

**Implementação**
- Conjunto curado de ícones (emojis e/ou SVGs Tilda por universo).
- Componente **picker selecionável** reutilizável; aplicar em marcos (`icone`) e conquistas (`icone_url`).
- Persistência já existe (campos prontos). Refletir no `/p/[hash]` (ver P5).

**Esforço:** P-M · **Risco:** baixo.

---

## P5 — Editar salva mas não atualiza o link + bloquear edição antes de pagar

> **VERIFICAÇÃO FECHADA (2026-06-03, por código em `origin/main`).** A hipótese inicial
> (Full Route Cache / `force-dynamic`) está **DESCARTADA**. Ver causa raiz real abaixo.

**Diagnóstico (causa raiz — VERIFICADO)**
- **O conteúdo editável NÃO passa pela página estática.** `/p/[slug]/page.tsx` só carrega o
  *teaser* (nomes/universo). O destinatário digita o código e `TelaDesbloqueioPage` faz
  **`POST /api/presente/unlock`** (route handler, **nunca cacheado**) — é daí que vêm
  cartas/linha/conquistas. Logo **não há Full Route Cache** segurando esse conteúdo.
- **Cartas (abertura) = grava≠lê REAL (este é o bug):** o PATCH `personalizar` grava em
  `carta_texto`/`carta_assinatura` (v1), mas `normalize.ts:170-177` lê
  `carta_abertura_texto || carta_texto` (texto) e **só `carta_abertura_assinatura`** (assinatura,
  sem fallback). → a **assinatura de abertura nunca aparece**; o **texto fica stale** sempre que
  `carta_abertura_texto` estiver populado (migrations 029/030/031 já aplicadas em prod).
  **JÁ CORRIGIDO em `deploy/schema-fonte-unica`** — o PATCH passa a gravar v2
  (`carta_abertura_texto`/`carta_abertura_assinatura`); diff confirmado. Carta **final** casa (OK).
- **Linha do tempo / conquistas:** escreve e lê as MESMAS tabelas/colunas
  (`titulo_evento`/`data_marco`/`icone`; `titulo_conquista`/`icone_url`) e são servidas via POST
  uncached → **atualizam na hora**. Sem grava≠lê, sem cache. (Se houver percepção de staleness aqui,
  o suspeito é a **própria tela do dashboard** não revalidar após o save — não o `/p/<hash>`.)
- **`revalidateTag(cacheTags.project(...))` em `presentes/[id]/route.ts:117` é NO-OP** — nenhuma
  leitura usa `unstable_cache`/`cacheTags` (`loadPresenteData`, `/p/[slug]` e `unlock` não usam).
  Débito técnico (falsa sensação de invalidação), **não** a causa do bug.

**Implementação**
1. **Cartas (abertura):** **mergear `deploy/schema-fonte-unica`** → já resolve, sem código novo.
   (Esse branch também roda a migration `032` só pós-deploy — ver [[project_refatoracao_schema]].)
2. **Bloquear edição antes de pagar** — ÚNICO trabalho novo do P5 (defesa em profundidade):
   - UI: `PersonalizarDrawer`/cards desabilitam edição quando `status_pagamento != 'pago'`.
   - Servidor: rotas de escrita recusam edição de presente não-pago (gate por `status_pagamento`).
3. **(Opcional / débito)** decidir o destino da tag: ou **remover** o `revalidateTag` no-op, ou
   **cachear de fato** a leitura com a tag e revalidar em todas as escritas. Não bloqueia P5.
4. **(A confirmar)** staleness da tela do dashboard pós-save (personalizar não revalida o dashboard
   `force-dynamic`); checar como `PresenteAtelierCard`/dashboard relê após editar.

**Esforço (revisado):** P para cartas (só merge) + P-M para o gate de pagamento ·
**Risco:** baixo (não é mais mudança global de cache).

---

## P6 — Plano: trocar se não pago / upgrade se pago

> **VERIFICADO (2026-06-03).** `checkout/route.ts`: aceita `planoTipo` no body (`:17`) mas **ignora**
> ("ignora body para segurança"), usa `presente.plano_tipo ?? 2` (`:80`); e **recusa** com
> `conflict('Presente já está ativo')` se `status_ativo` (`:76`). `PagamentoDrawer` recebe `planoTipo`
> como **prop fixa** (`:15,45`), sem UI de troca. Conclusão: **(a) trocar plano (não-pago)** exige
> endpoint novo p/ atualizar `presente.plano_tipo` (gate não-pago) — o checkout então pega o novo;
> **(b) upgrade (pago)** não existe e o checkout até bloqueia ativo → fluxo de **delta** separado.

**Diagnóstico**
- `mercadopago/checkout/route.ts` aceita `planoTipo` no body (`:17`) mas **ignora** com
  `presente.plano_tipo ?? 2` (`:80`, server-authoritative) + recusa se `status_ativo` (`:76`).
- `PagamentoDrawer` recebe `planoTipo` como **prop fixa** — sem UI de troca. Sem fluxo de upgrade pós-pago.

**Implementação**
- **Não pago — trocar plano:** UI de seleção de plano no dashboard; endpoint pra atualizar
  `presente.plano_tipo` (gate: só se `status_pagamento != 'pago'`); checkout usa o novo valor.
- **Pago — upgrade:** cobrar a **diferença** (novo checkout com delta plano+addons); ao confirmar,
  atualizar `plano_tipo`/addons. Requer cálculo de diferença + tratamento no webhook.

**Esforço:** M (troca) + G (upgrade pós-pago) · **Risco:** médio/alto (toca pagamento).

---

## Priorização (impacto × esforço)

| # | Item | Impacto | Esforço | Prioridade |
|---|------|---------|---------|-----------|
| P5 | Editar atualiza link + bloquear edição pré-pago | Alto (bug visível ao destinatário) | M | **1ª** |
| P3 | Mapa do céu (imagens) | Alto (feature quebrada) | M | **2ª** |
| P2a | Mostrar todos os projetos | Médio | P | **3ª** |
| P4 | Picker de ícones | Médio | P-M | 4ª |
| P1 | Ativar galeria | Médio | M | 5ª |
| P2b | Limite de projetos + campo admin | Médio | G | 6ª |
| P2c | Retomar/zero (verificar) | Médio | P-M | 7ª |
| P6 | Trocar/upgrade de plano | Médio | M/G | 8ª |

**Ordem sugerida:** P5 → P3 → P2a → P4 → P1 → P2(b+c) → P6.
Justificativa: começar pelos **bugs que o destinatário/cliente já enxerga** (P5, P3),
depois ganhos rápidos (P2a, P4), e por último as features maiores de regra de negócio (P2b, P6).

## Status de verificação (gates) — 2026-06-03

| Item | Gate por código | Trabalho real que sobra |
|---|---|---|
| **P5** | ✅ FECHADO | Cartas = **mergear `deploy/schema-fonte-unica`** (já corrige); **novo:** bloquear edição antes de pagar |
| **P2a** | ✅ FECHADO | Só **badge de status** no card (dado já chega) — esforço P |
| **P2b** | ✅ FECHADO | Tudo novo: `profiles.limite_projetos` + regra no `POST /presentes` |
| **P2c** | ✅ FECHADO | Funciona; só garantir 1 rascunho não-pago/usuário (junto com 2b) |
| **P4** | ✅ FECHADO | Edição já existe (texto livre) → trocar por **picker curado** |
| **P1** | ✅ FECHADO | `activeTab` não tem `'galeria'`; construir tipo+NavItem+view |
| **P6** | ✅ FECHADO | Endpoint p/ trocar `plano_tipo` (não-pago) + fluxo de delta (upgrade pago) |
| **P3** | ✅✅ RESOLVIDO E2E | Mapa gera no dashboard (constelação Leão + lua 14/02/2022, dados corretos). Causa raiz: (1) **placeholder `placehold.co` seedado** (limpo via `UPDATE`); (2) **secret AstronomyAPI TRUNCADO** (56 vs 224 chars) → app novo `b8ca8415…` + secret completo na Vercel. Pendência mínima: confirmar persistência no bucket `media` (Passo 4). Não foi código |

## Migrations previstas
- P2b: `profiles.limite_projetos` (+ default global).
- P6 (upgrade): possível tabela/coluna para registrar delta de upgrade (a definir na verificação).
- Demais pontos: **sem migration** (config/infra no P3; código nos outros).
