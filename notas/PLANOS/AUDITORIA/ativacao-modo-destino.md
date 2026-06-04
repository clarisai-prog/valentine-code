# Auditoria — Plano de Ativação do Modo Destino

> Auditoria do plano `notas/PLANOS/ativacao-modo-destino.md` · Data: 2026-05-30

## Veredito
Plano sólido e é o **maior build** dos features (cria lógica + conteúdo, não só liga fios). O risco técnico é baixo; os riscos reais são **de produto/tom** (um "medidor" num presente de amor não pode soar negativo) e o **gate** (semântica do `modo_destino`).

## Riscos / correções

| # | Risco | Sev. | Correção |
|---|---|---|---|
| **R1** | **Gate ambíguo**: `modulos_ativos.modo_destino` tem default **true** no wizard, mas a feature é do **plano 2**. Gatear só pelo módulo mostraria destino no plano 1 (que não comprou). | Alta | **Verificar como `modulos_ativos` é populado** hoje (é setado por plano ou sempre default?). Gate recomendado: `plano_tipo >= 2` **E** `modo_destino` **E** 2 signos. Decidir antes de F2. |
| **R2** | **Tom**: a matriz dá scores de 50–90. Num presente de amor, mostrar "50% compatível" é **péssimo**. | Alta | A **leitura é sempre afirmativa/positiva**, independente do score; e considerar **piso no % exibido** (ex.: nunca < ~70%) ou enquadrar como "sinergia" (não "nota"). O número não pode contradizer o romance. Decisão de produto. |
| **R3** | **IA (leitura)**: Ollama pode variar/falhar. | Média | Texto é plain (mais fácil que o JSON da timeline); **fallback curado** por faixa de score se sem IA/erro. Materializado (gera 1×). |
| **R4** | **Mudança de shape do `ctx.extras.destino`** quebra `mock.ts`, `types.ts` e `/experiencia/preview`. | Média | `score`/`leitura` **opcionais** no tipo (como fiz no Céu Estelar); rodar `tsc` cedo. |
| **R5** | **`signo_criador` não é carregado** (só destinatário) + signo materializado depende da **027 (pendente)** pros existentes. | Média | F3 adiciona `signo_criador` ao loader/unlock/schema. Aplicar **027** antes (novos já têm signo via server-side). |
| **R6** | **Auto-trigger precisa dos 2 signos** (= 2 aniversários, que são puláveis). | Baixa | Disparar só com os 2 signos presentes; co-locar com o trigger da timeline (`handleStep2Next`) p/ um único ponto pós-história. |
| **R7** | **Migration 028** (`destino_resultado` jsonb) entra na fila de pendências (junto com a 027). | Baixa | Documentar; aplicar 027 → 028 em ordem. |

## Ordem recomendada
1. **R1 primeiro** (semântica do gate / como `modulos_ativos` é setado) — bloqueante de design.
2. F1 (lib de compatibilidade, com teste) — barato e isolado.
3. F3 (contrato: carregar signo_criador + destino_resultado; normalize; tipo opcional R4).
4. F2 (geração + materialização + 028, com R2/R3).
5. F4 (TelaDestino).

## Pendência travada (decidir com a usuária)
(1) Gate (plano 2 + módulo?). (2) **Tom do %** — piso/positividade (R2, importante). (3) Leitura IA vs curada. (4) Quando gerar.
