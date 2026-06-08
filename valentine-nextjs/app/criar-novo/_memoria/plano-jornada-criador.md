# Plano — Refatoração de frontend/design da Jornada do Criador (Wizard + Checkout)

> Checklist vivo do workstream. Plano aprovado pela Carol em 2026-06-07 (refinado via Ultraplan).
> Governança irmã: [instructions.md](./instructions.md) (regras) · [memory.md](./memory.md) (decisões/log).
> Fonte da narrativa: [proposta/](./proposta/Framework%20de%20Narrativa_criador.md).

## Contexto

Refatorar a **camada visual** da jornada do criador — o wizard `app/criar` **e** o `app/checkout` —
a partir da proposta de narrativa de conversão dos especialistas. A proposta traz uma narrativa forte
(formulário conversacional, efeito IKEA, decoy de planos, revelação na entrega), mas a 1ª versão vinha
com prescrições que **brigavam com a stack** (canvas/GSAP), **regrediam a lógica** (preço hardcoded,
cupom/extras apagados) e **violavam a estética** (maximalismo roxo). Os especialistas recuaram nos 3 pontos.

**Resultado pretendido:** pele nova — quiet luxury, Framer Motion, data-driven — em **estrutura paralela**
que não toca o vivo. Quando pronta, **flip**: desativa o antigo, ativa o novo. Ritmo: **planejar > executar.**

> Caminhos relativos a `valentine-nextjs/` (git root é o diretório pai).

## Princípio reitor — PELE × LÓGICA

A camada nova é **só apresentação**. **Importa e reusa** a lógica viva (hooks, APIs, contratos, preço,
cupom, extras, polling, Mercado Pago). **Nunca reescreve regra de negócio.**

- Código dos especialistas = **moodboard de design, não patch** (a lógica deles regredia: `total =
  subtotal − desconto` apagava cupom/add-ons; o vivo já faz certo em `app/checkout/CheckoutClient.tsx:138-149`).
- **Campo coletado = lógica.** A narrativa pode deixar de **perguntar** algo, mas se implicar
  **remover/esvaziar campo do contrato**, eu **paro, aviso e indico o risco**. Decisão é da Carol.

## Decisões fixadas

- **Escopo:** jornada inteira — `/criar` **+** `/checkout`.
- **Narrativa:** adotar a Camada A (fluxo conversacional, copy da Ori, decoy elegante). **A Carol commita
  o doc da proposta** (já em `app/criar-novo/_memoria/proposta/`, versionável); F5 o referencia como fonte única.
  **F5 não começa sem o doc em-tree.**
- **Estética:** quiet luxury sob `--wiz-*` (`app/globals.css:90-103`). **Framer Motion 11**; **sem canvas,
  sem GSAP**; **sem preço hardcoded** (data-driven via `usePlanos` + recálculo server).
- **Coexistência:** rotas paralelas `app/criar-novo/` e `app/checkout-novo/`. Vivos intocados. Flip =
  rotas vivas servem as novas; rollback = 1 linha.
- **Lógica do checkout:** **extrair para `useCheckout()`** — refactor comportamento-idêntico que toca o
  `CheckoutClient` vivo **uma vez** (validado) → fonte única; a pele nova consome o mesmo hook.
- **Governança:** `app/criar-novo/_memoria/` (versionável). `notas/` é **gitignored** na raiz, então não
  serve pra docs que o implementador/Ultraplan precisa ler — daí colado no código novo.

## Seams a reusar (NÃO recriar)

**Wizard:** `app/criar/_hooks/{useWizard,useWizardPersistence,useWizardChat}.ts` + `hooks/useConversationFlow.ts`;
`app/criar/_config/steps.ts`, `_data/*`; `lib/presente/wizardtypes.ts` (`WizardData`, `DEFAULT_WIZARD`,
`presenteRowToWizardData`); tema `--wiz-*` (`app/globals.css:90-103`).

**Checkout:** `useCheckout()` (a extrair de `CheckoutClient.tsx`, linhas 52–390 inline); `hooks/usePlanos.ts`;
`app/checkout/_components/{MpBrickContainer,CheckoutStatusScreen}.tsx` (`MpBrickApi`);
`components/checkout/CheckoutTrustFooter.tsx`; APIs `/api/presentes/[id]`, `/api/mercadopago/checkout`,
`/api/cupom/validar`, `/api/gerar-destino`, `/api/mercadopago/payment/[id]`, `/api/planos`;
guard server de `app/checkout/page.tsx:11-47`.

## Narrativa nova → mapa de etapas (wizard)

Hoje (`_config/steps.ts`): abertura, momento, historia, universo, expansoes, construcao. A proposta colapsa
em ~4 atos:

| Ato (proposta) | Cobre (atual) | Persistência reusada |
|---|---|---|
| 1 — Momento + nome + "quando começou" (odômetro) | StepMomento + parte de StepHistoria | `persistHistoria` |
| 2 — Aniversários + cidade (gancho mapa estelar) | resto de StepHistoria | `persistHistoria` |
| 3 — Universo + toggle Momento Final | StepUniverso + StepExpansoes | `persistUniverso` + `persistExpansoes` |
| 4 — Fotos + música + carta IA | StepConstrucao | `persistConstrucao` → `/checkout-novo` |

A nova `_config/steps.ts` (em `criar-novo`) chama as **mesmas** funções de `useWizardPersistence`; garantir
que **as 4 rodem antes do checkout**; `construcao` mantém `goesToCheckout: true`.

### Auditoria de campo-cortado (corrigida — achado forense 2026-06-07)
`metadados_casal` (`time_futebol`, `nome_pet`, `jogo_favorito`, `anime_favorito`, `veiculo`,
`artista_musical`, `lugar_viagem` — `lib/presente/wizardtypes.ts:61-75`) **NÃO** é renderizado em
`app/p/[slug]/_components/**` (zero matches). Alimenta `lib/presente/loadPresenteData.ts` → prompts de IA.
Cortar **degrada a geração, não quebra render**. Auditoria da F5 mira `loadPresenteData.ts` + `lib/prompts/`.

## Fases (checklist)

- [x] **F0–F3** — proposta lida/classificada; decisões fixadas. **Pré-req F5:** doc da proposta em-tree ✅ (migrado).
- [x] **F4 — Andaime paralelo + governança:** CONCLUÍDA — branch `feat/jornada-criador-pele-nova`, build verde.
  - [x] Governança versionável em `app/criar-novo/_memoria/` (`notas/` é gitignored; migração revertida).
  - [x] Escrever este plano + `instructions.md` + `memory.md`.
  - [x] Criar `app/criar-novo/page.tsx` e `app/checkout-novo/page.tsx` (placeholder) — typecheck + lint verdes.
  - [x] Auth `/criar-novo`: add `'/criar-novo'` ao `PROTECTED` em `middleware.ts:48`.
  - [x] Auth `/checkout-novo`: self-guard copiado de `app/checkout/page.tsx`.
  - [x] Sync: fast-forward do main local → `e398d7c` (cirúrgico, só o cupons). **Build local verde.**
  - [x] Faxina do working tree (branch): desvio React descartado (templates de produção restaurados;
    lista UniversoId alinhada); textos do casamento preservados em nota; 3 commits limpos.
  - Pendências menores (untracked, não-decididas): `app/p/COMO_CRIAR_UNIVERSO.md` (doc do desvio) +
    3 texturas `public/experiencia/*.jpg`. **Push da branch pendente.**
- [~] **F5 — Pele do Wizard quase completa.** Estética aprovada no `/preview-criar`. **5 atos reais**:
  `AtoAbertura`, `AtoMomento` (momento/nome/apelido/data/odômetro), `AtoHistoria` (aniversários/cidade/
  como_conheceram/data_entrega), `AtoUniverso` (grade principal + Momento Final; corta secundários/traços),
  `AtoConstrucao` (subtabs Fotos/Música/Cartas/Jornada, sem PreviewVivo). `page.tsx` + harness `/preview-criar`
  consomem os 5; `AtoStub` removido. typecheck+lint verdes. **Falta:** build (dev parado) + commit/push +
  QA do fluxo logado (Ato 2+ persiste/cria draft).
- [ ] **F6 — Checkout:** **6a** extrair `useCheckout(presente)` → `app/checkout/_hooks/useCheckout.ts`
  (comportamento-idêntico, validado — única exceção a tocar o vivo); **6b** pele nova
  `app/checkout-novo/CheckoutNovoClient.tsx` (transição form→cofre em Framer Motion, inputs etéreos,
  trust footer sem rotas de fuga, decoy data-driven).
- [ ] **F7 — Paridade + verde:** `npm run validate` + smoke PIX/cartão (sandbox) `/checkout` × `/checkout-novo`.
- [ ] **F8 — Flip:** `app/criar/page.tsx` e `app/checkout/page.tsx` re-exportam/redirecionam (1–2 linhas).
- [ ] **F9 — Aposentar** os antigos (só após flip estável).

## Verificação
- **Vivo intocado:** `git status app/criar/ app/checkout/` limpo — única exceção: extração do `useCheckout` (F6a).
- **Build:** `npm run validate` verde antes de cada push (o `build` pega erro de rota do Next que o `tsc` não pega).
- **Smoke pagamento:** PIX (QR+polling) e cartão (Brick+3DS sandbox) em `/checkout-novo`, paridade com o vivo.
- **Paridade de dados:** presente ponta-a-ponta pela pele nova; `presentes` com o mesmo shape.

## Regras de operação
- Pele só; lógica congelada e reusada por import. Campo em risco → parar, avisar, indicar degradação.
- `npm run validate` verde antes de push. Commits com `adm.clarisai@gmail.com` (senão Vercel BLOCKED).
- Bloqueio = parar + documentar aqui + levar aos especialistas.
