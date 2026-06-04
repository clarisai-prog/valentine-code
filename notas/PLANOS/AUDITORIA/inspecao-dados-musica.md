# Auditoria — Inspeção de Dados (universo MÚSICA)

> Auditoria do resultado da inspeção do presente `b4329eaf-1294-4121-92bc-3f7120abd0a3` (universo principal `musica`, secundário `gamer`) · Data: 2026-06-02
> Motor: `lib/presente/normalize.ts` + `lib/presente/inspection.ts`

## Veredito
A inspeção **funciona** e os 4 campos `OK` (nomes, universo, marco zero) estão corretos. As 2 correções de chave (`linhaTempo`/`conquistas`) estão aplicadas. **Mas o veredito "Válido / Contrato OK" é enganoso** para este presente: ele está praticamente vazio (13 de 17 ausentes, incluindo a **carta de abertura** e as **fotos** — ambos obrigatórios — e a **playlist**, que é o coração do universo música) e ainda assim aparece como **Válido**. Além disso, a inspeção **não rastreia 3 campos que existem no banco** (`hobbies`, `personalidades`, `estilo_ambiente`), dando falsa sensação de cobertura total. O problema não é o presente de teste estar vazio — é o painel **dizer que está OK quando não está**.

## Achados / correções

| # | Achado | Sev. | Onde | Correção |
|---|---|---|---|---|
| **R1** | **"Válido" desacoplado dos obrigatórios.** `statusGeral` só vira `parcial` quando há `vazio`/`descartado`; **`ausente` nunca reprova**, e a lista `obrigatorios` é calculada mas **não alimenta o veredito**. Resultado: `carta.texto` e `galeria.fotos` (obrigatórios) ausentes → ainda "Válido". | **Alta** | `normalize.ts:401-405` (statusGeral) e `:394-398` (obrigatorios sem uso) | `statusGeral` deve cair pra `parcial`/`incompleto` quando **qualquer obrigatório** estiver `ausente`. Separar "Contrato OK" (Zod passou) de "Pronto para publicar" (obrigatórios preenchidos) — são coisas diferentes. |
| **R2** | **Obrigatórios são agnósticos de universo.** O set é fixo: `carta.texto`, `galeria.fotos`, `historia.marcaZero`, `universo.principal`. Num presente **música**, a `playlist` (o entregável central) **não é obrigatória** → música sem música passa como válida. | **Alta** | `normalize.ts:394` | Obrigatórios **por universo**: em `musica`, incluir `playlist.items`. Idealmente um mapa `obrigatoriosPorUniverso[universoPrincipal]`. Conecta com `AUDITORIA/ativacao-tela-playlist.md`. |
| **R3** | **3 campos gravados somem invisíveis.** `metadados_casal` tem `hobbies:["anime"]`, `personalidades:["Aventureiro(a)"]`, `estilo_ambiente:"campo"`, mas o ctx **hardcoda `personalidades:[]`/`hobbies:[]`** e **nenhum** dos 3 é rastreado na matriz. A matriz "17 campos" está incompleta. | **Média‑Alta** | `normalize.ts:342` (hardcode) · sem `track()` dos 3 | Decidir: (a) consumir na experiência (skin/tema) e mapear no ctx, **ou** (b) rastrear como `descartado` ("gravado, não consumido pelos templates"). Em ambos, **adicionar à matriz**. *Atenuante:* o **jogo** lê `metadados_casal` direto (`jogo/estado/route.ts`), então não é 100% morto — mas templates + inspeção ignoram. |
| **R4** | **Carta em campo duplo (v1/v2).** Banco tem `carta_texto:null` (legado) **e** `carta_abertura_texto:""` (v2). normalize lê `carta_abertura_texto \|\| carta_texto`. O `""` (string vazia, não null) indica linha inicializada mas nunca preenchida. | Baixa‑Média | `normalize.ts:170,351` | Débito de migração: consolidar numa coluna só (backfill v1→v2 e aposentar `carta_texto`). Sem urgência, mas documentar. |
| **R5** | **Split flat↔jsonb persiste** em `como_conheceram`/`cidade`. normalize lê jsonb-first com fallback flat; o wizard grava flat. São 2 fontes pro mesmo dado (gambiarra de fallback). Neste presente ambos estão vazios (`textos_abertos:{}`, colunas `null`). | Média | `normalize.ts:206-226` | Consolidar: wizard passa a gravar no jsonb (`textos_abertos`/`metadados_casal`) como fonte única — mesma recomendação da `AUDITORIA/ativacao-ceu-estelar.md` (R3). |
| **R6** | **Galeria descarta `legenda`/`tipo`/`ordem`** (só `url_storage` passa). A **ordem** importa pra narrativa das fotos; a **legenda** é conteúdo emocional. Marcado `degradado` na observação (aqui `ausente` só porque `fotos:[]`). | Média | `normalize.ts:229-236` | Preservar `ordem` (ordenar por ela) e `legenda` no `ctx.galeria.fotos[]` quando houver fotos. |
| **R7** | **`signo_destinatario:null` → Modo Destino nunca gera.** Plano 2 + `modo_destino` ligado por default, mas o gate exige **2 signos**. Só o signo do criador (`Gêmeos`) foi salvo. Se o wizard não coleta o signo do **destinatário**, a feature paga (plano 2+) silenciosamente não dispara. | Média | `normalize.ts:282-301` (gate) | Conferir se o wizard coleta a data de nascimento/signo do destinatário; se não, é pré-requisito do Modo Destino. Ver `project_preview_inspecao` (fix 027 salvou só o signo do criador). |

## Leitura da matriz (o que cada "Ausente" significa aqui)
- **Esperado por ser presente de teste vazio:** cartas (abertura+final), fotos, playlist, linha do tempo, conquistas, como_conheceram, cidade. Nenhum bug — só não foi preenchido. O ponto é **R1/R2**: vazio não deveria dar "Válido".
- **Ausente por gate fechado (correto):** `extras.mapaEstrelas` (`addon_ceu_estelar:false`), `extras.proposta` (`addon_momento_final:false`). Bem sinalizado.
- **Ausente por dependência não satisfeita:** `extras.destino` (falta 2º signo — ver R7).
- **OK e corretos:** `criador.nome`, `destinatario.nome`, `universo.principal`, `historia.marcaZero`.

## Ordem recomendada
1. **R1 primeiro** — é barato e muda o significado do painel: reprovar quando faltar obrigatório. Sem isso, o resto do veredito não é confiável.
2. **R2** junto — obrigatórios por universo (música → playlist). Casa com a ativação da TelaPlaylist.
3. **R3** — decidir consumir vs. marcar `descartado`, e **incluir os 3 campos na matriz** (a inspeção precisa ser completa pra ter valor).
4. **R6** (ordem/legenda) e **R5** (consolidar jsonb) — qualidade de dados, sem urgência.
5. **R7** — verificar coleta do signo do destinatário (afeta feature paga).
6. **R4** — débito de migração, last.

## Pendência travada (decisão da usuária)
1. **`hobbies`/`personalidades`/`estilo_ambiente`**: a experiência (templates) deve usá-los (skin/tema) ou são exclusivos do jogo? Isso define R3 (consumir vs. marcar descartado).
2. **Playlist obrigatória no universo música?** (R2) — confirmar que um presente música não pode ir ao ar sem playlist.
3. **Veredito**: "Contrato OK" e "Pronto para publicar" devem ser **dois selos distintos** no painel? (recomendado — R1).
