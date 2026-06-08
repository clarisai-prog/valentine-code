# instructions.md — Regras de operação do workstream (Jornada do Criador)

> Lê isto antes de qualquer linha de código. Plano: [plano-jornada-criador.md](./plano-jornada-criador.md).
> Decisões/achados/log: [memory.md](./memory.md). Narrativa: [proposta/](./proposta/).

## Objetivo
Refatorar a **camada visual** da jornada do criador (`app/criar` + `app/checkout`) a partir da proposta
dos especialistas. Estrutura **paralela** que não quebra o vivo; flip ao final.

## Regras não-negociáveis
1. **PELE × LÓGICA.** A camada nova é só apresentação. **Importa e reusa** a lógica viva (hooks, APIs,
   contratos, preço, cupom, extras, polling, Mercado Pago). **Nunca reescreve regra de negócio.**
2. **Vivo intocado.** `app/criar/**` e `app/checkout/**` não mudam durante o build. **Única exceção
   autorizada:** a extração comportamento-idêntico do `useCheckout` (F6a), validada.
3. **Reuso por import antes de copiar.** Não duplicar `lib/`, hooks, contrato. O wizard já está fatorado
   (importa direto); o checkout precisa extrair `useCheckout` (fonte única).
4. **Campo coletado = lógica.** A narrativa pode deixar de **perguntar** algo, mas se implicar
   **remover/esvaziar campo do contrato** → **parar, avisar, indicar a degradação** (geração de IA via
   `lib/presente/loadPresenteData.ts`, e/ou render de template `app/p/[slug]`). Decisão é da Carol.
5. **Estética:** quiet luxury sob `--wiz-*`. **Framer Motion 11**; **sem canvas, sem GSAP, sem preço hardcoded.**
6. **`npm run validate` verde antes de qualquer push** (typecheck + lint + test:unit + **build**). O `tsc`
   não pega erro de tipo de rota do Next; só o `build` pega (ver memória global `reference_next15_route_exports`).
7. **Commits com `adm.clarisai@gmail.com`** (senão Vercel BLOCKED).
8. **Nada apagado até o sinal verde.** Os antigos só saem depois do flip estável.
9. **Convenções `CLAUDE.md`:** PT-BR sempre; APIs via `withApi`; validação Zod; `lib/` fonte única.

## Seams estáveis a reusar (NÃO recriar)
Ver lista completa no [plano](./plano-jornada-criador.md#seams-a-reusar-não-recriar). Resumo:
- **Wizard:** `useWizard`/`useWizardPersistence`/`useWizardChat` (`app/criar/_hooks`), `useConversationFlow`
  (`hooks/`), `wizardtypes.ts`, `_config/steps.ts`, `_data/*`, tema `--wiz-*`.
- **Checkout:** `useCheckout` (a extrair), `usePlanos`, `MpBrickContainer`/`MpBrickApi`,
  `CheckoutStatusScreen`, `CheckoutTrustFooter`, guard de `app/checkout/page.tsx`, APIs do MP/cupom/planos.

## Auth das rotas novas
- **`/criar-novo`:** a proteção é hardcoded em `middleware.ts:48` (`PROTECTED`); `/criar-novo` **não** casa
  com o check de `/criar`. Add `'/criar-novo'` ao array.
- **`/checkout-novo`:** self-guarda copiando o padrão server de `app/checkout/page.tsx` (UUID + `getUser`
  + fetch do presente com `.eq('usuario_id', user.id)`).

## Protocolo de bloqueio
Bloqueio (campo em risco, conflito de stack, ambiguidade de produto) → **parar + documentar em
[memory.md](./memory.md) + levar à Carol/especialistas.** Não improvisar refator profundo.
