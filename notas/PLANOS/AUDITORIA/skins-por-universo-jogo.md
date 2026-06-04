# Auditoria — Plano Skins de arte por universo (Love Quest)

> Auditoria do plano `notas/PLANOS/skins-por-universo-jogo.md` · Data: 2026-06-01
> Repos: love-game (Phaser) + valentine-nextjs (passa `?u=`).

## Veredito
**Aprovável, com 1 ressalva de produto.** A **arquitetura** é sólida e barata (o loader já é
manifest-driven, a `bridge` já lê `?u=`, as cenas não mudam). O risco técnico é baixo **se** a
disciplina "pure visual swap" for tratada como gate de aceite. O risco real é **não-técnico**:
o **volume de arte** (~240 assets) e o fato de que **skin sem texto temático** entrega só meia
personalização. O plano acerta ao embutir **fallback + rollout incremental** — é o que torna
13 universos viável sem travar tudo até a arte ficar pronta.

## Pontos fortes
- **Zero mudança em cenas/física/layout** — skin é troca de pasta + base path. ✅
- **Reaproveita o que já existe:** manifest-driven loader + `?u=` na bridge. ✅
- **Fallback em build (não runtime):** pasta de tema sempre completa → loader "burro", sem 404. ✅
- **Rollout incremental:** todo casal funciona dia 1 (romântico); universos acendem por chegada de arte. ✅
- **Zero migration** (universo já está no presente). ✅

## Riscos / correções

| # | Risco | Sev. | Correção |
|---|---|---|---|
| **R1** | **Volume de arte (~240 ilustrações)** é o verdadeiro custo; código é ~1–2 dias. Expectativa errada vira frustração. | **Alta** | Tratar como projeto de **conteúdo/arte**, não de código. Priorizar 2–3 universos (Etapa 4) e medir esforço real de 1 set completo antes de escalar. |
| **R2** | **Quebra de convenção por tema** (herói com proporção/anims diferentes) → deixa de ser skin e vira retrabalho de hitbox/layout ×N. | **Alta** | A disciplina (mesmas chaves/anims/proporções/grade) é **gate de aceite** de cada tema. Validar no `tmp_art_preview` + in-game antes de subir. |
| **R3** | **Skin sem texto temático**: arte gamer com carta/flipcards românticos destoa. | **Alta** | Decidir a relação com `ativacao-jogo-conteudo-personalizado.md`. Skin e texto são frentes separadas, mas o **valor real** aparece quando andam juntas. Alinhar ordem. |
| **R4** | **Peso do deploy / pré-carga**: 13 temas × ~20 PNGs inflam `public/`; se o Preloader pré-carregar tudo, mata o mobile. | **Média** | Confirmar **lazy-load por tema** (só a pasta do `?u=`). O `setPath` favorece; garantir que nada itera todas as pastas no preload. Medir tamanho por tema. |
| **R5** | **Tileset frágil** (mestre romântico perdido, índices 0/2/18 calibrados) **×13 temas** multiplica o ponto de falha. | **Média** | Padronizar a fonte de tileset por tema (grade fixa 6×5 documentada) ou usar tiles avulsos por tema. Conferir recorte por universo. |
| **R6** | **`cano`/`bloco`/`bloco-interrogacao` não estão no `process_art.py`** (gap já conhecido) → some em cada tema novo. | **Média** | Fechar esse buraco **na Etapa 2** (adicionar ao script) antes de gerar temas — senão cada universo herda o gap. Ver `CHECKLIST-TROCA-DE-ARTE.md` (seção D). |
| **R7** | **Sincronia `?u=`**: valores do app pai (`gamer`, `anime`…) precisam bater 1:1 com as pastas `temas/<u>`. Typo silencioso → fallback sem aviso. | Baixa | Lista canônica única de ids de universo; `tema.ts` loga quando cai no fallback (diagnóstico). |
| **R8** | **Áudio por tema** indefinido. | Baixa | Decisão de produto; default = compartilhado até haver trilha por universo. |

## Ordem recomendada
1. **Etapa 2 (gap do `process_art.py`: cano/bloco/bloco-interrogacao)** antes de gerar qualquer tema (R6) — senão o buraco se multiplica.
2. **Etapa 1** (reestrutura + `tema.ts`, tudo cai no romântico) — sem risco visual, prova a arquitetura.
3. **Etapa 3** (app pai passa `?u=`) — pequena, casa com B1 do outro plano.
4. **Etapa 4** com **1 universo piloto completo** primeiro → medir esforço de arte real (R1) → só então escalar.

## Pendências travadas (decidir com a usuária)
1. **Quais 2–3 universos** entram primeiro (R1/R3).
2. **Skin sozinha ou junto com texto temático** por universo (R3) — define se isso depende do plano de conteúdo personalizado.
3. **Áudio por tema** ou compartilhado (R8).
4. **Lazy-load por tema** confirmado como requisito de mobile (R4).
