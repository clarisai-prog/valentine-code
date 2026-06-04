# Auditoria — Plano Pac-Man do Amor

> Auditoria do plano `notas/PLANOS/ativacao-jogo-pacman.md` · Data: 2026-05-30

## Veredito
Plano coerente e a arquitetura desacoplada reduz muito o risco no app principal. Mas é o **maior build do projeto** e a usuária disse "**sem tempo / sem erros**" — então o segredo é **MVP enxuto + de-riscar a integração CEDO** (CORS/postMessage antes de polir o jogo). O **gargalo real é arte**, não código.

## Riscos / correções

| # | Risco | Sev. | Correção |
|---|---|---|---|
| **R1** | **Duas origins / env nos 2 lados.** CORS (allow-list no app principal), `PARENT_ORIGIN` (no jogo) e `JOGO_ORIGIN` (na experiência, p/ validar postMessage). Fácil errar → CORS/postMessage quebram. | Alta | Definir as 4 envs cedo (dev: localhost:3000 ↔ :5173; prod: domínios reais). **De-riscar na F3 antes de polir.** |
| **R2** | **Gate do `addon_jogo`.** Hoje `/api/jogo/estado` **não** checa addon (qualquer link_hash lê). E `/progresso` exige `status_ativo`. | Média | A experiência só embute o iframe se `addon_jogo`. Adicionar checagem de `addon_jogo` nas rotas de jogo (não servir a quem não comprou). |
| **R3** | **Conquistas: gerar vs ganhar.** Precisa de mapa determinístico coletável→conquista (ex.: N power pellets = N conquistas, em ordem). | Média | MVP: **5 conquistas = 5 power pellets**; gerar no setup, marcar `desbloqueada` ao coletar. |
| **R4** | **`gerar-conquistas` está em Anthropic, sem caller, e lê `como_conheceram` do jsonb (bug flat).** | Média | Trocar p/ **Ollama** + fallback flat (mesmo padrão da timeline) + wire no setup do jogo. |
| **R5** | **iframe no mobile (iOS Safari):** fullscreen, áudio, scroll, viewport. | Média | "Jogar" → iframe em tela cheia; testar iOS cedo; áudio só após toque do usuário. |
| **R6** | **Arte é o long-pole** (Pac, fantasma, tiles, pellets) — e "sem tempo". | Alta | MVP com **asset pack pronto/free** (estética arcade), tematizar por universo **depois**. Não bloquear o build esperando arte custom. |
| **R7** | **Novo deploy/infra:** projeto Vercel + DNS do subdomínio do jogo. | Baixa | Subdomínio `jogo.espacoamori.com` (1 registro DNS) ou projeto Vercel separado. Setup único. |
| **R8** | **Teste local cross-origin** (game :5173 ↔ app :3000). | Baixa | Configurar origins de dev no CORS e no postMessage desde a F1/F3. |

## De-escopo recomendado pro MVP (com pouco tempo)
- **Sem fantasmas no MVP** (ou 1 só, lento): "**colete todos os corações do labirinto pra liberar**" já entrega a visão (coletar→conquista→libera) **sem IA de fantasma** — mais rápido, menos bug, e mais gentil pra presente. Fantasmas viram fase 2.
- **1 labirinto fixo** (coração), **1 tema**, **5 conquistas**, **swipe**.
- Integração (CORS + postMessage + libera) é o que **precisa** estar sólido — priorizar.

## Ordem recomendada
1. **F0** (migration conquistas + endpoint + **CORS**) — desbloqueia tudo.
2. **F1** scaffold + deploy do jogo (hello maze).
3. **F3 integração CEDO** (CORS + postMessage + liberar) — de-riscar o que é crítico **antes** de polir jogo/arte.
4. **F2** mecânica/mobile (com ou sem fantasma).
5. **F4/F5** embed + gate + tema/conquistas IA.

## Pendência travada (decidir antes de codar)
(1) Deploy: subdomínio vs projeto separado. (2) Schema: colunas em `conquistas` vs tabela nova. (3) **Fantasma no MVP?** (recomendo **não** — começar "colete pra liberar"). (4) Asset pack pronto pro MVP?
