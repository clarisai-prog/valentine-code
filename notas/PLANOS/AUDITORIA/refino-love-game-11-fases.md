# Auditoria — Refino Romantic Love Quest (11 fases)

> Auditoria do plano `notas/PLANOS/refino-love-game-11-fases.md` · Data: 2026-05-31

## Veredito
Plano bem fundamentado (cada fase com referência + checagem). O maior risco **não** é técnico — é de **sequência**: refinar 11 lacunas num MVP isolado **antes** de provar a integração no presente pode atrasar o que importa (jogo jogável dentro do gift) e gerar polish que talvez precise mudar depois da integração.

## Riscos / correções

| # | Risco | Sev. | Correção |
|---|---|---|---|
| **R1** | **Sequência:** fazer as 11 fases antes da F0/integração adia o end-to-end e arrisca refazer polish. | Alta | **Interleave:** estrutural (1→4,6,5,7) → **spike fino de integração** (F0/F2 mínimos: CORS + postMessage + libera) pra provar o loop no presente → só então polish (8,9,10) e 11. Casa com "de-riscar integração cedo". |
| **R2** | **Tiled** (Fase 3) é dependência/curva externa. | Média | MVP com **1 mapa à mão** simples (ou JSON de nível próprio); gerador procedural depois. Não bloquear no editor. |
| **R3** | **Disciplina de IP:** FSM/umaim são "estudar, não copiar" — risco de alguém colar código. | Alta | Regra de IP no topo do plano + no README; **re-implementar em Phaser**, nunca copiar código/assets. Code review olhando isso. |
| **R4** | **Jogo grátis** muda o gate (era `addon_jogo` pago) → o plano de backend (`ativacao-jogo-pacman.md`) precisa ser ajustado. | Média | Registrar: gate vira "incluído/flag" (não paywall). Ajustar o plano de F0 antes de codar o backend. |
| **R5** | **Perf mobile** (atlas + parallax, Fases 2/4). | Média | Texturas pequenas, 1 atlas, poucas camadas de parallax; testar iOS cedo. |
| **R6** | **Origins do bridge** (Fase 5) — 4 valores (dev/prod × jogo/experiência). | Baixa | Env `VITE_PARENT_ORIGIN` + allowlist; configurar dev (`:3000`↔`:5173`) já. |
| **R7** | **Sem testes** no jogo — só build. | Baixa | `npm run build` verde + **playtest manual** a cada fase (desktop + mobile). |

## Ordem recomendada (ajuste ao plano)
**Estrutural:** 1 (cenas) → 2 (assets) → 3 (Tiled, mapa fixo) → 4 (câmera/scroll) → 6 (config/tipos) → 5 (bridge) → 7 (lint).
**→ Spike de integração (mínimo):** CORS + postMessage('jogo:completo') + libera a experiência — provar o loop dentro do presente.
**Polish:** 8 (feel de pulo) → 9 (respawn) → 10 (touch responsivo) → 11 (anim/som quando arte chegar).

## Pendência travada
(1) Confirmar a **ordem interleave** (estrutural → spike integração → polish) vs "11 direto". (2) Ajustar o gate pro **jogo grátis** no plano de backend.
