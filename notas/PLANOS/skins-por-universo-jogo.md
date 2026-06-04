# Plano — Skins de arte por universo (Love Quest)

> Repos: **love-game** (Phaser) + **valentine-nextjs** (app pai, passa `?u=`).
> Decisão aprovada: a **arte do jogo troca conforme o universo do casal** (Gamer vê arte gamer,
> Anime vê anime…), com **Romântico como tema base/fallback**.
> Princípio-chave: **skin = troca puramente visual**. Nenhuma física, layout de fase ou código
> de cena muda por universo. Isso é o que torna 12+ temas viável.
>
> **Decisões da usuária (2026-06-01):**
> 1. **Texto por universo vem pronto de JSON** → o `conteudo.json` passa a ser **por tema**
>    (cada universo tem o seu, com intro/flipcard/conquista/carta). Arte + texto no mesmo bundle.
> 2. **Todos os universos prontos** — a usuária gera todas as imagens; eu deixo a estrutura/
>    pipeline dos 13 prontos pra receber arte.
> 3. **Áudio por universo** — `music` entra no bundle do tema.
> 4. **Fallback = preencher cada pasta com defaults** — toda pasta de tema é fisicamente
>    completa (arte real onde existe + cópia do Romântico onde falta). Permite universo "meio
>    pronto"; aceito o peso extra no deploy até tudo virar custom.

---

## Status (2026-06-02)
- ✅ **Etapa 1** (reestrutura + `tema.ts` + Boot/Preloader) — build verde, standalone = Romântico.
- ✅ **Scaffold dos 13 universos** (bundle visual copiado do Romântico) + `assets/compartilhado/{bg,audio}`.
- ✅ Fallback "só visual duplica; áudio+fundo compartilhados" implementado (~18MB total vs ~74MB).
- ✅ **Etapa 2 pipeline:** `process_art.py --theme/--all/--no-fill` + passo `fill` (não sobrescreve
  custom/`conteudo.json`) + manifest do tema herdando as chaves da base. **Gap cano/bloco/
  bloco-interrogacao fechado** (gerados do source: cano 112px, blocos 64px). Regen do Romântico =
  byte-idêntico exceto os 3 tiles (agora reproduzíveis); 13 temas com base idêntica; build verde.
- ⏳ `conteudo.json` por universo (texto temático real — hoje são cópias do Romântico).
- ⏳ **Etapa 3:** app pai passa `?u=<universo>` no iframe (`TelaJogo`).
- ⏳ Commit (nada commitado ainda).
- ⏳ **Etapa 4 / arte real** por universo (agora destravada: `imagens/<u>/` + `--theme <u>`).

## Contexto (o que já existe a favor)
- **Loader manifest-driven:** `Boot.ts` carrega `assets/sprites/manifest.json`; `Preloader.ts`
  enfileira os sheets pelas chaves do manifest. Regerar arte não quebra o loader.
- **`bridge.ts` já lê `?u=<universo>`** (`config.universo`). Falta o jogo *usar* esse valor pra
  escolher a pasta de arte.
- **Pipeline `process_art.py`:** `imagens/` → `public/assets/` + `manifest.json`.
- **12+ universos** no app pai: `viagem, historias, gamer, musica, evolucao, futebol, pet,
  astros, anime, motores, agro, fe` (+ `romantico` = base atual do jogo).

## A verdade sobre o custo (honesto)
O **código** da arquitetura de skins é ~1–2 dias. O **gargalo real** é a **arte**:
~13 universos × ~20 assets = **~240 ilustrações-fonte**, cada uma respeitando as convenções
abaixo. Por isso o plano embute **rollout incremental + fallback**: o jogo funciona pra todo
casal desde o dia 1 (cai no Romântico) e cada universo "acende" quando a arte dele chega.

---

## Disciplina inegociável: "pure visual swap"
Para a skin ser troca só visual (zero ajuste de física/layout por universo), **todo tema** deve
respeitar as MESMAS convenções:
- **Mesmas chaves de textura** (`hero`, `coin`, `enemy`, `heart`, `chao`, `cano`, `bg-ceu`…).
- **Mesmos nomes de animação do herói:** `idle/walk/jump/throw/comemora/rosa`.
- **Mesmas proporções de referência** (herói target_h=64, moeda 30, coração 24, inimigo 44,
  bandeira 80, tile 64). Assim os hitboxes (`Player.ts`/`Enemy.ts`) e os layouts (`fase*.json`)
  **nunca mudam por tema**.
- **Mesma grade de tileset** (6×5, índices calibrados).

> Se um tema quebrar essas convenções, deixa de ser "skin" e vira retrabalho de física/layout.

---

## Arquitetura

### 1. Pasta por tema (reestrutura de `public/assets/`)
```
public/assets/
  temas/
    romantico/           ← arte atual movida pra cá (base/fallback)
      sprites/{hero,coin,heart,enemy,flag}.png + manifest.json
      sprites/tiles/{chao,plataforma,terra,cano,bloco,bloco-interrogacao}.png
      bg/{ceu,colinas,arbustos}.png
      ui/{logo,win,btn_left,btn_right,btn_jump}.png
      audio/music.m4a    ← áudio por tema (decisão 3)
      conteudo.json      ← texto por tema (decisão 1)
    gamer/   (MESMA estrutura, MESMAS chaves; pasta COMPLETA — fill com defaults)
    anime/   ...
    (13 universos, cada um completo)
  temas.json             ← índice dos universos conhecidos + flag de "tem arte custom"
```
**Fallback = preencher (decisão 4):** toda pasta de tema é fisicamente completa. O passo `fill`
do pipeline copia os assets do `romantico` pros que faltam no tema, então o loader nunca acha
asset faltando e um universo "meio pronto" mistura arte custom + defaults românticos sem 404.

### 2. Resolver o tema (`src/tema.ts`, novo)
- Lê `?u=` (mesma fonte da `bridge`), valida contra `temas.json`/lista conhecida.
- Universo ausente/desconhecido/incompleto → `'romantico'`.
- Expõe `temaAtual()` e `basePathTema()` = `assets/temas/<universo>`.

### 3. Boot/Preloader usam o base path do tema
- `Boot.ts`: resolve o tema → carrega `assets/temas/<u>/sprites/manifest.json` **e**
  `assets/temas/<u>/conteudo.json` (texto do universo, decisão 1).
- `Preloader.ts`: `this.load.setPath(basePathTema())` — **resto idêntico**, chaves não mudam.
- **Cenas: zero mudança** (já referenciam por chave).

### 4. Fallback garantido em build (não em runtime)
Para o loader ficar "burro" (sem tratar 404), **toda pasta de tema é COMPLETA**: arte real onde
existe, **cópia do Romântico** onde falta. Um passo de build preenche os buracos. Assim nunca há
asset faltando em runtime, e um tema parcial degrada graciosamente pro visual romântico.

### 5. `process_art.py --theme <universo>`
- Lê de `imagens/<universo>/` → escreve em `public/assets/temas/<universo>/` + manifest do tema.
- Passo `fill` copia defaults do `romantico` pros assets ausentes do tema (completa a pasta).
- `--all` itera todos os temas listados.

### 6. App pai passa `?u=` (valentine-nextjs)
- `TelaJogo` monta o `src` do iframe com `?h=<hash>&u=<universo_do_presente>`.
- A `bridge` já lê; nada novo do lado do jogo. (Casa com o plano B1 de conteúdo personalizado.)

---

## Etapas (commits separados, build verde a cada uma)

### Etapa 1 — Reestrutura + tema base (love-game) · sem mudança visual
- Mover a arte atual pra `public/assets/temas/romantico/` (manifest junto).
- Criar `src/tema.ts` + `temas.json` (`["romantico"]`).
- `Boot`/`Preloader` passam a usar `basePathTema()` (default romantico).
- **Resultado:** jogo idêntico ao de hoje, mas já lendo de `temas/romantico`. Build verde.

### Etapa 2 — Pipeline multi-tema (love-game)
- `process_art.py --theme` + `--all` + passo `fill` (copia romantico pros buracos).
- Doc curto: "como adicionar um universo" (pasta `imagens/<u>/` + rodar o script).

### Etapa 3 — App pai passa o universo (valentine-nextjs)
- `TelaJogo`: `?u=<universo>` no `src` do iframe (gate normal do jogo).
- Testar: presente de universo X abre o jogo no tema X (ou romântico se incompleto).

### Etapa 4 — Primeiros universos reais (incremental, art-driven)
- Produzir arte de **2–3 universos prioritários** (a definir) respeitando as convenções.
- Rodar `process_art.py --theme <u>`, adicionar a `temas.json`, validar in-game.
- Repetir por universo conforme a arte for ficando pronta. **Sem novo código por tema.**

---

## Arquivos
**love-game (novos/modificados):** `src/tema.ts` (novo), `src/scenes/Boot.ts`,
`src/scenes/Preloader.ts`, `scripts/process_art.py`, `public/assets/temas/**` (reestrutura),
`public/assets/temas.json` (novo). **Cenas e física: intocadas.**
**valentine-nextjs:** `TelaJogo` (passar `?u=`).
**Banco:** nenhuma migration (o universo já está no presente).

## Verificação
- Standalone sem `?u=` → tema romântico (igual a hoje). Build verde.
- `?u=gamer` com arte completa → jogo com skin gamer; chaves/anims/hitbox idênticos.
- `?u=<sem arte>` → cai no romântico sem erro (pasta completa via fill).
- Trocar de tema **não** mexe em `fase*.json` nem em hitbox (prova do "pure visual swap").
- Mobile: nitidez + 60fps por tema.

## Riscos / decisões abertas
- **Custo de arte (~240 assets):** mitigado por fallback + rollout incremental.
- **Quebra de convenção por tema** (proporção/anim diferente) → vira retrabalho de física. Impor
  a disciplina como gate de aceite de cada tema.
- **Texto por universo:** RESOLVIDO (decisão 1) — `conteudo.json` por tema, vem pronto. (O plano
  `ativacao-jogo-conteudo-personalizado.md` segue separado: lá é o texto do CASAL injetado pelo
  app pai; aqui é o texto do UNIVERSO no bundle do tema. Os dois fazem deep-merge no jogo.)
- **Áudio por tema:** RESOLVIDO (decisão 3) — `music` no bundle do tema.
- **Peso do deploy:** 13 temas × ~20 PNGs infla o `public/`. Avaliar lazy-load por tema (carregar
  só a pasta do `?u=`) — o `setPath` já favorece isso; confirmar que não pré-carrega tudo.
- **Decisão de produto:** quais 2–3 universos entram primeiro (Etapa 4).
