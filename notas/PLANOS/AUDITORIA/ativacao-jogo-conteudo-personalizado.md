# Auditoria — Plano Jogo Love Quest: conteúdo personalizado do casal

> Auditoria do plano `notas/PLANOS/ativacao-jogo-conteudo-personalizado.md` · Data: 2026-06-01
> Repos: **love-game** (Phaser) + **valentine-nextjs** (app pai).

## Veredito
**Aprovável.** É o plano de **menor superfície** entre os features recentes: **zero migration**,
reaproveita 100% do que o `unlock` já carrega (`carta_final_texto`, `linha_tempo`, `conquistas`,
`flip_cards_gerados`) e o jogo **já é data-driven** — nenhuma cena muda. O achado de segurança
(RLS de `presentes` não tem SELECT público por hash → leitura via server-side do pai) está
**correto** e elimina a opção "Supabase direto". Os riscos não são técnicos de jogo; são de
**contrato entre dois repos**, **shape real do dado em produção** e **handshake do iframe**.
Antes de codar, fechar 4 decisões (abaixo).

## Pontos fortes
- **Zero migration** — tudo sai de coluna/tabela que já existe; `presenteVirtual`/`mensagemVitoria`
  ficam como default do universo (sabor do jogo, não dado pessoal). ✅
- **B1 reaproveita o `unlock`** — sem endpoint novo, sem CORS, sem expor código no iframe; a carta
  final continua protegida pelo gate de unlock já existente. ✅ (mais seguro que B2)
- **Deep-merge sobre `conteudo.json` embutido** = degradação graciosa: presente sem a parte do
  jogo configurada ainda roda com os defaults. ✅
- Cenas **intocadas** (todas leem `conteudo()`/`faseConteudo()`) → risco de regressão no jogo ~nulo.

## Riscos / correções

| # | Risco | Sev. | Correção |
|---|---|---|---|
| **R1** | **Shape real de `flip_cards_gerados`**: o plano assume `{frente,verso}` confirmado **só no `mock.ts`**. Se o que o wizard salva em produção tiver outro shape (ou quantidade ≠ 3), os flipcards vêm errados/vazios. | **Alta** | Antes de codar: ler 1 presente real (ou o handler `etapa-1-5/modulos`) e **validar shape + quantidade**. O mapper deve **tolerar** N≠3 e shape parcial (cai no default). |
| **R2** | **Sincronia do tipo `ConteudoUniverso` entre os 2 repos** — divergir silenciosamente é o bug clássico de contrato cross-repo. | **Alta** | Definir **fonte única**: versionar o tipo (copiar com comentário `// espelha love-game/src/types.ts @ <commit>`) **ou** publicar um JSON Schema. Decidir antes da Etapa 2. |
| **R3** | **`normalize.ts` devolve `flipCards: []` hardcoded** — sem popular, B1/B2 nunca terão flipcards mesmo com dado no banco. | **Média** | Etapa 2 já prevê popular de `flip_cards_gerados`; **fazer primeiro** (é pré-requisito do mapper) e cobrir com o shape real validado em R1. |
| **R4** | **`linha_tempo` → 3 fases**: o plano pega os 3 primeiros por `ordem`, mas marco da linha do tempo (data/evento) **não é** texto de "intro de fase". Tom pode soar deslocado. | **Média** | Decisão de produto: usar `titulo_evento` como intro **ou** deixar intro no default e mapear linha_tempo só onde fizer sentido. Validar com 1 caso real antes de generalizar. |
| **R5** | **Comprimento da carta vs layout da cena `Carta`**: `carta_final_texto` real pode ser bem maior que o `cartaFinalBase` de teste → overflow/corte no card. | **Média** | A cena já auto-dimensiona por `corpo.height`, mas **testar com carta longa real** (scroll/clamp) antes de declarar pronto. |
| **R6** | **B1 acopla o início do jogo ao handshake do iframe** (ordem `jogo:pronto` → `conteudo:set`). Race/timeout → jogo abre no default. | **Média** | Timeout ~1500ms + fallback (já no plano). **Checar `event.origin` nos dois lados** (pai e jogo) — não usar `'*'`. Logar quando cair no fallback pra diagnosticar. |
| **R7** | **Gate de vazamento da carta**: a carta é sensível; sem gate, qualquer iframe pega. | **Média** | B1: pai só injeta se `addon_jogo`/`modulos_ativos.jogo` **E** já passou pelo unlock (código). B2: endpoint precisa revalidar `c`+`status_ativo`+`addon_jogo` (espelhar `unlock`). |
| **R8** | **Autoria pode não ter dado preenchido** (criador não montou linha_tempo/conquistas/flip cards). | Baixa | Pré-requisito de **dados**, não de código — cai no default (graciosa). Etapa 3 confirma que a autoria existe (PersonalizarDrawer p/ conquistas; wizard p/ flip cards). |

## Ordem recomendada
1. **R1 + R2 primeiro** (validar shape real de `flip_cards_gerados` + fechar fonte única do tipo) — **bloqueantes de design**, baratos.
2. **Etapa 1** (love-game: `mergeConteudo`, `bridge` recebe + handshake, `Boot` fonte dinâmica) — isolada, testável standalone, não depende de B1/B2.
3. **R3** (popular `ctx.flipCards` no `normalize.ts`) — pré-requisito do mapper.
4. **Etapa 2** (`mapConteudo.ts` + injeção B1 **ou** endpoint B2, conforme decisão).
5. **Etapa 3** = só **verificação de dados** (autoria já existe); validar R4/R5 com 1 presente real.

## Pendências travadas (decidir com a usuária antes de codar)
1. **B1 vs B2** — recomendação: **B1** (reaproveita unlock, menos superfície, mais seguro).
2. **Shape/quantidade real de `flip_cards_gerados`** (R1) — validar em produção, não no mock.
3. **Mapeamento `linha_tempo` → intro de fase** (R4) — usar marco real como intro, ou manter default?
4. **Fonte única do tipo `ConteudoUniverso`** (R2) — cópia versionada ou schema compartilhado?
