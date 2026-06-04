# Plano — Jogo Love Quest: conteúdo personalizado do casal (reaproveitando o banco)

> Repos envolvidos: **love-game** (jogo Phaser, repo próprio) e **valentine-nextjs** (app pai).
> Modelo de integração: **Opção A** (jogo é um "momento" — sem persistência de progresso).
> Premissa-chave: **personalização ≠ persistência**. A Opção A entrega a história real do
> casal em todos os pontos sem salvar "em que fase parou".

---

## Contexto

O jogo já é **100% data-driven**: todo texto vem do contrato `ConteudoUniverso`
(`public/conteudo.json`), lido pelo helper `conteudo()`. Nenhuma cena tem texto hardcoded.
Para personalizar por casal, basta **trocar a FONTE** desse JSON — de "arquivo embutido"
para "conteúdo daquele presente". As cenas não mudam uma linha.

Auditoria do banco (até migration 028) + leitura do código do app pai mostram que **quase
todo o conteúdo já existe e já é carregado**:

- `app/api/presente/unlock/route.ts` lê o presente por `link_hash` (via `supabaseAdmin()`,
  service role → ignora RLS com segurança) e **já carrega** `linha_tempo`, `conquistas`,
  `carta_final_texto/assinatura` e tem `flip_cards_gerados` no presente.
- `lib/presente/normalize.ts` já entrega um `ctx` (`PresenteContext`) com `cartaFinal`,
  `linhaTempo[{titulo,data,icone}]`, `conquistas[{titulo,icone}]` e nomes prontos.
- `flip_cards_gerados` (jsonb em `presentes`) é **array de `{ frente, verso }`** — formato
  **idêntico** ao tipo `Flipcard` do jogo (confirmado em `lib/presente/mock.ts`).

> Achado de segurança: a RLS de `presentes` exige claim JWT custom (`presente_id`) pro
> destinatário e **não tem SELECT público por hash**. Logo, o jogo (iframe anônimo) **não
> pode** ler o banco direto via Supabase anon — tem de passar pelo server-side do app pai.
> Isso descarta a "Opção 2 (Supabase direto)" e confirma a leitura via app pai.

---

## Decisão de transporte (a definir na aprovação)

O app pai **já busca tudo** no `unlock`. Duas formas de entregar ao jogo:

- **B1 — postMessage do app pai (RECOMENDADA).** A página do presente (que já desbloqueou
  com o código e tem os dados em memória) **mapeia → `ConteudoUniverso` e injeta no iframe**
  via `postMessage`. **Sem endpoint novo, sem CORS, sem expor o código no iframe**; a carta
  final continua protegida pelo gate de unlock já existente. O jogo espera a mensagem
  (com timeout) e cai no `conteudo.json` embutido se não vier (standalone).
- **B2 — endpoint `GET /api/jogo/conteudo?h=&c=`.** Jogo busca direto. Mais desacoplado
  (testável standalone), mas exige novo endpoint + CORS pro domínio do jogo + passar o
  código (`c`) ao iframe pra proteger a carta. Espelha o `unlock`.

**Recomendação:** B1 (reaproveita o `unlock`, menos superfície, mais seguro). B2 fica como
alternativa se você quiser o jogo totalmente independente do handshake do iframe.

---

## Mapeamento ConteudoUniverso ← banco (reaproveitando o que existe)

| Campo do jogo | Origem (já existe) | Reuso |
|---|---|---|
| `cartaFinalBase` | `carta_final_texto` (+ `carta_final_assinatura`) | ✅ direto |
| `fase{1,2,3}.intro` | `linha_tempo.titulo_evento` (marcos reais, `ordem`) — usa os 3 primeiros | ✅ |
| `fase{1,2,3}.flipcard.{frente,verso}` | `flip_cards_gerados[0..2]` (array `{frente,verso}`) | ✅ |
| `fase{1,2,3}.conquista.titulo` | `conquistas.titulo_conquista[0..2]` | ✅ |
| `fase{1,2,3}.conquista.toast` | derivado: `Pingente coletado! {titulo}.` | ✅ |
| `tema` (nomes p/ personalizar) | `nome_destinatario` / `nome_criador` | ✅ |
| `fase{1,2,3}.presenteVirtual` | — (não há coluna natural) | default do universo |
| `fase{1,2,3}.mensagemVitoria` | — | default do universo |
| `hud`, `win` | — | default do universo |

**Resultado: ZERO migration.** Só `presenteVirtual` e `mensagemVitoria` ficam como
**defaults temáticos do universo** (são sabor do jogo, não dado pessoal). Tudo o que é da
história do casal sai de coluna/tabela que **já existe**.

### Merge (defaults moram num lugar só: o jogo)

O app pai monta um **`ConteudoUniverso` PARCIAL** (só o que tem do banco). O **jogo faz
deep-merge** desse parcial sobre o `conteudo.json` embutido. Assim, campo não preenchido cai
no default e o presente sem a parte do jogo configurada ainda roda perfeito.

```
conteudo.json embutido (defaults do universo)
   ←  parcial do app pai (cartaFinal, intros, flipcards, conquistas, nomes)
   =  ConteudoUniverso final  →  cache 'conteudo'  →  cenas (sem mudança)
```

---

## Etapas

### Etapa 1 — Jogo recebe conteúdo dinâmico (love-game) — independe de B1/B2
- `src/conteudo.ts`: helper `mergeConteudo(defaults, parcial)` (deep-merge raso por fase).
- `src/bridge.ts`: hoje só **envia**. Adicionar caminho de **recebimento** seguro
  (`message` listener com checagem de `event.origin === VITE_PARENT_ORIGIN`) pro evento
  `conteudo:set` (B1). No load, o jogo emite `jogo:pronto` pro pai (handshake).
- `src/scenes/Boot.ts`: em vez de carregar `conteudo.json` direto, decide a fonte:
  - embedded (tem `?h=` e/ou está em iframe) → espera `conteudo:set` (timeout ~1500ms) →
    merge sobre o `conteudo.json` → cacheia em `'conteudo'`.
  - standalone / timeout / erro → usa `conteudo.json` puro (fallback).
- **Sem mudança nas cenas** — todas já leem de `conteudo()`/`faseConteudo()`.
- Build verde + testar standalone (jogo.espacoamori.com sem `?h=` continua igual).

### Etapa 2 — App pai monta e injeta o conteúdo (valentine-nextjs)
- `lib/presente/normalize.ts`: popular `ctx.flipCards` a partir de `flip_cards_gerados`
  (hoje devolve `[]`). Shape `{frente,verso}` já bate.
- `lib/jogo/mapConteudo.ts` (novo): `mapJogoConteudo(ctx, flipCards) → Partial<ConteudoUniverso>`
  conforme a tabela de mapeamento acima (carta final, 3 intros da linha do tempo, 3 flipcards,
  3 títulos de conquista + toast derivado, nomes). **Contrato `ConteudoUniverso` versionado**
  (copiar/compartilhar o tipo do jogo) pra não divergirem.
- **Se B1:** em `TelaJogo.tsx` — ao receber `jogo:pronto` do iframe, `postMessage`
  `{ type: 'conteudo:set', conteudo }` com `targetOrigin` = origin do jogo. Gate:
  só injeta se `addon_jogo`/`modulos_ativos.jogo`.
- **Se B2:** `app/api/jogo/conteudo/route.ts` (espelha `unlock`: valida `h`+`c`, gate
  `status_ativo`+`addon_jogo`, devolve o `Partial<ConteudoUniverso>`) + headers CORS pro
  domínio do jogo + passar `c` ao `src` do iframe.

### Etapa 3 — Autoria no dashboard (valentine-nextjs) — pré-requisito de dados
Para a personalização aparecer, o criador precisa ter preenchido — e a autoria **já existe**:
- `linha_tempo` (editor da linha do tempo já existe) — pelo menos 3 marcos.
- `flip_cards_gerados` — populado no **wizard `etapa-1-5/modulos`** (existe). ⚠️ confirmar a
  **quantidade** de cards gerados e o **shape real** salvo (não confiar só no `mock.ts`).
- `conquistas` — tabela + autoria via **`app/dashboard/_components/PersonalizarDrawer.tsx`**
  (aba "Conquistas"). ⚠️ confirmar que o que é salvo bate com `titulo_conquista`.
- `carta_final_texto` — editor da linha do tempo (4–12) já cobre.

> `presenteVirtual` e `mensagemVitoria` **não exigem autoria** (defaults do universo).

---

## Arquivos

**love-game (novos/modificados):** `src/conteudo.ts` (merge), `src/bridge.ts` (receber +
handshake), `src/scenes/Boot.ts` (fonte dinâmica). Sem tocar nas cenas.

**valentine-nextjs (novos/modificados):** `lib/presente/normalize.ts` (flipCards),
`lib/jogo/mapConteudo.ts` (novo), `components/.../TelaJogo.tsx` (B1) **ou**
`app/api/jogo/conteudo/route.ts` (B2). Tipo `ConteudoUniverso` compartilhado.

**Banco:** nenhuma migration.

---

## Verificação
- Jogo standalone (sem `?h=`) roda igual com `conteudo.json` (fallback) — build verde.
- Jogo embedded: intro de cada fase = marco real da linha do tempo; flipcards = `flip_cards_gerados`;
  títulos de conquista = `conquistas`; carta final = `carta_final_texto`; nomes personalizados.
- Presente **sem** parte do jogo configurada → cai nos defaults sem quebrar.
- Gate: presente sem `addon_jogo` não injeta (não vaza carta).
- B1: checar `event.origin` nos dois lados; B2: checar CORS + gate `código`/`status_ativo`.

## Riscos / dependências
- **Autoria de `conquistas` e `flip_cards_gerados`** pode não ter editor pronto → Etapa 3 é
  pré-requisito de DADOS (não de código). Sem dados, cai no default (degradação graciosa).
- **Sincronia do contrato** `ConteudoUniverso` entre os dois repos (versionar/compartilhar tipo).
- B1 acopla início do jogo ao handshake do iframe (mitigado por timeout + fallback).
- `linha_tempo` tem ~4 itens e o jogo tem 3 fases (usa os 3 primeiros por `ordem`).
