# Plano — Ativação do Modo Destino (Medidor de Compatibilidade)

> Objetivo: ativar o **Modo Destino** — um medidor de compatibilidade do casal pelos 2 signos, reskined por universo. É **vendido no plano 2** ("Medidor de compatibilidade") mas hoje **não existe** (sem lógica, sem conteúdo, sem tela). Tudo **materializado no banco** (score + leitura), inspecionável.
> Data: 2026-05-30 · Branch base: `main` · Origem: análise "modo destino"

---

## Diagnóstico (o mais esquelético dos features)
- **Conceito 100% desenhado**: cada um dos 12 universos tem um label próprio em `UNIVERSOS[u].modoDestino` ("Barra de sinergia", "Placar da sintonia", "Compatibilidade do destino"...). Vendido no `StepPlano` (plano 2). `modulos_ativos.modo_destino` default true. Ori tem falas de 'destino'. Mock/preview têm destino ativo.
- **Núcleo inteiro faltando**:
  - `lib/astrologia/` só tem `calcularSigno` (→ `{ nome, emoji }`) — **sem elemento, sem compatibilidade, sem leitura**.
  - `normalize` hardcoda `ctx.extras.destino = { ativo:false, signoCriador:null, signoDestinatario:null }`.
  - Loader/unlock carregam **só `signo_destinatario`** (falta `signo_criador`).
  - **Sem `TelaDestino`**.
- **Insumo já resolvido**: o signo agora é materializado no banco (server-side no create/PATCH + backfill 027), derivado de `nasc_*`.

## Princípio
**Materializar no banco** (igual timeline/céu estelar): o **% + a leitura** são gerados e **gravados**, não recalculados no read. Gated por plano/módulo. Renderizado com o tema do universo.

```
nasc_* → signo_* (já materializado) → [gerar destino] % por elementos + leitura (IA)
        → grava destino_resultado (jsonb) no banco → normalize expõe extras.destino (gated)
        → TelaDestino (medidor + leitura, label do universo)
```

---

## Faseamento

### F1 — Núcleo de compatibilidade (lib pura) · risco baixo
- `lib/astrologia/` ganha:
  - **elemento por signo** (Fogo: Áries/Leão/Sagitário · Terra: Touro/Virgem/Capricórnio · Ar: Gêmeos/Libra/Aquário · Água: Câncer/Escorpião/Peixes).
  - **`compatibilidade(signoA, signoB) → { score: number }`** por matriz de elementos (determinístico):

    | | Fogo | Terra | Ar | Água |
    |---|---|---|---|---|
    | **Fogo** | 90 | 60 | 85 | 50 |
    | **Terra** | 60 | 90 | 55 | 85 |
    | **Ar** | 85 | 55 | 90 | 55 |
    | **Água** | 50 | 85 | 55 | 90 |

    (mesmo elemento alto; Fogo+Ar e Terra+Água altos; opostos menores. Ajustável.)
- Teste unitário (matriz simétrica, 12×12 cobertos).

### F2 — Geração + materialização · risco médio (IA/externo)
- Endpoint `POST /api/gerar-destino` (`presente_id`):
  - gate: plano/módulo (ver decisão) + **2 signos presentes**.
  - score = `compatibilidade(signoCriador, signoDestinatario)`.
  - **leitura** = IA (Ollama, padrão do `gerar-linha-do-tempo`/`sugestao-carta`) — texto curto de compatibilidade dos 2 signos + nomes + tom do universo; fallback texto curado por faixa de score se sem IA.
  - **grava** `presentes.destino_resultado` (jsonb `{ score, leitura, geradoEm }`).
  - **skip-if-exists** (não regenera/sobrescreve sem pedir).
- **Migration 028**: `alter table presentes add column destino_resultado jsonb`.
- **Auto-trigger** (não-bloqueante) quando os 2 signos existem — após a história (igual timeline) ou pós-pagamento.

### F3 — Contrato (normalize + ctx) · risco baixo
- Loader/unlock/schema: carregar **`signo_criador`** + `destino_resultado` + `plano_tipo`/`modulos_ativos` (p/ gate).
- `normalize`: parar de hardcodar → `extras.destino = { ativo: <gate>, signoCriador, signoDestinatario, score, leitura }`. Estender o tipo do `PresenteContext` (`score?`, `leitura?` opcionais p/ não quebrar mock/preview).

### F4 — Tela · risco baixo
- Nova `TelaDestino`: usa `UNIVERSOS[universo].modoDestino` como título, mostra os 2 signos (emoji+nome), o **% (barra/medidor)** e a **leitura**. Plugar no `MvpExperience`. Gated por `ctx.extras.destino.ativo`.

### F5 (opcional) — Dashboard
- Botão "Gerar/Atualizar compatibilidade" + preview (igual Céu Estelar), se quiser controle manual.

---

## Decisões (TRAVADAS com a usuária)
1. **Tom do %**: mostra %, mas com **piso (nunca < ~70%)** e **leitura sempre positiva/afirmativa** — o número nunca contradiz o romance. (score real da matriz é mapeado p/ a faixa 70–98%.)
2. **Gate**: `plano_tipo >= 2` **E** `modulos_ativos.modo_destino` **E** os 2 signos presentes.
3. **Leitura**: **IA (Ollama)**, materializada no banco; fallback curado por faixa/elemento se a IA falhar.
4. **Quando gerar**: auto pós-história (quando os 2 signos existem), não-bloqueante; skip-if-exists.
5. **Armazenamento**: `destino_resultado` jsonb (`{ score, leitura, geradoEm }`).
6. **Score**: matriz por elementos (acima), depois mapeado pro piso de exibição.

## Riscos
- **Aniversários puláveis** → sem signo → sem destino (gate trata; tela some). Aceitável.
- **IA** (custo/latência) — só na geração, materializado; fallback curado.
- **Mudança de shape do ctx** afeta mock/preview → campos opcionais.
- **Gate por plano**: confirmar como `modulos_ativos.modo_destino` é setado hoje (default true no wizard, mas é feature do plano 2).

## Validação por fase
`tsc`/`lint`/`test:unit`/`build`. F1: teste da matriz. F2: geração real (Ollama). F3/F4: conferência da tela + gate.

## Não entra
- Mapa astral completo / ascendente / sinastria avançada. Escopo = medidor (% por elementos) + leitura curta + tela por universo.
