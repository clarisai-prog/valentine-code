# 🗺️ Mapa de Entregáveis — Espaço AmOri (verdade do código) — v3

> Fonte: código real em `valentine-nextjs/`. A verdade do código prevalece sobre qualquer documento.
> Versão de schema: **v2**. Data: 2026-06-01. Branch: `feat/love-game-romantic-quest`.
> **Substitui o `MAPA_ENTREGAVEIS_v2.md`** (2026-05-29), que virou histórico — descrevia o estado *antes* do épico de ativação de features.
>
> Principais mudanças desde a v2 (todas verificadas no código):
> 1. O mapper de produção `apiToContext` foi **removido**; agora há **um único motor** `normalizePresente` (`lib/presente/normalize.ts`). O segundo mapper (`experienciaDataToContext`) também sumiu.
> 2. Os **4 bugs de chave** do Bloco 2.5 da v2 estão **corrigidos**.
> 3. O template passou de **5 para 9 telas**; 5 entregáveis "ausentes/sem tela" da v2 foram **ligados** (Linha do tempo, Céu Estelar, Modo Destino, Jogo, Proposta).
> 4. Os callbacks **no-op** da proposta foram conectados (persistem resposta sim/não).
> 5. Entrou a **camada de inspeção** (`normalizePresente` → `{ ctx, report }`) + telas de auditoria (admin) e revisão (criador), com gate de publicação por dupla condição (migrations 024–028, aplicadas).

---

## BLOCO 1 — Visão geral do sistema

Fluxo completo do dado, do wizard ao template:

```
[1] WIZARD            [2] VALIDAÇÃO         [3] PERSISTÊNCIA       [4] UNLOCK API            [5] MOTOR ÚNICO          [6] TEMPLATE
WizardData       →   presenteCreateSchema → presentes + 6 tabelas → /api/presente/unlock  → normalizePresente()  → MvpExperience
(wizardtypes.ts)     (validations.ts)       (006_amori_schema)      (monta payload cru        → { ctx, report }      (9 telas)
                                                                     + 6 arrays + jsonb)       (corrige chaves)
```

1. **Wizard** coleta `WizardData` (6 etapas) no cliente (`lib/presente/wizardtypes.ts`).
2. **Validação** Zod (`presenteCreateSchema` em `lib/validations.ts`) valida um **subconjunto** no `POST /api/presentes`. O grosso (`metadados_casal`, `config_universo`, `textos_abertos`, cartas, addons) entra como JSONB.
3. **Persistência**: tabela `presentes` (colunas + JSONB `config_universo`/`metadados_casal`/`textos_abertos`) + tabelas-filhas (`fotos`, `playlist_items`, `linha_tempo`, `conquistas`, `propostas`, `respostas_pergunta`, `mensagens_finais`) — `006_amori_schema.sql` + migrations 024–028.
4. **Unlock** (`app/api/presente/unlock/route.ts`): valida código, ativa primeiro acesso, dispara email, retorna `{ presente, fotos, playlist, linha_tempo, conquistas, proposta, respostas_pergunta }`. O `select` agora inclui os jsonb e os campos de gate (signos, `plano_tipo`, `modulos_ativos`, `destino_resultado`, addons, `mapa_estrelas_url`).
5. **Motor único** `normalizePresente()` (`lib/presente/normalize.ts`): recebe o payload cru e devolve `{ ctx, report }`. **Corrige as chaves** e aplica os **gates** de cada extra. Consumido em produção pelo `TelaDesbloqueioPage.tsx:43`.
6. **Template**: `MvpExperience` → **9 telas** (Abertura, Carta, Galeria, Linha do Tempo, Contador, Céu Estelar, Destino, Jogo, Fim). Cada tela "extra" se auto-oculta via gate (`ctx.extras.*.ativo`).

**Mapper único (resolveu a dívida da v2):** `normalizePresente` substituiu os dois mappers divergentes. Sobra **uma** divergência conhecida: o preview `/experiencia/preview` ainda usa um mapper local `toPresenteContext` (`page.tsx:12`) sobre **dados mock** (`ExperienciaData`) — baixo risco, mas não passa pelo motor real.

---

## BLOCO 2 — Inventário completo dos entregáveis

| Entregável | Tabela / Armazenamento | Origem do dado | Aparece na tela? | Status |
|---|---|---|---|---|
| **Carta de abertura** | `presentes.carta_abertura_texto/_assinatura` | Usuário (+IA) | ✅ `TelaCarta` | **Pronto** |
| **Carta final** | `presentes.carta_final_texto/_assinatura` | Usuário | ✅ `TelaFim` | **Pronto** |
| **Galeria** | `fotos` | Usuário (upload) | ✅ `TelaGaleria` | **Pronto\*** |
| **Contador** | `presentes.marco_zero_data` | Usuário | ✅ `TelaContador` | **Pronto** |
| **Abertura (universo)** | `config_universo` (jsonb) | Usuário | ✅ `TelaAbertura` | **Pronto** |
| **Linha do tempo** | `linha_tempo` | IA Ollama (gemma3) | ✅ `TelaLinhaTempo` (gate ≥4) | **Pronto** |
| **Modo destino (signos)** | `signo_*` + `destino_resultado` | IA Ollama + score | ✅ `TelaDestino` (gate plano 2+) | **Pronto** |
| **Céu das estrelas** | `mapa_estrelas_url` | AstronomyAPI + Storage | ✅ `TelaCeuEstelar` (gate add-on) | **Pronto** |
| **Jogo / Jornada** | `modulos_ativos.jogo` | love-game (repo próprio) | ✅ `TelaJogo` (gate módulo) | **Pronto** |
| **Proposta / Momento final** | `propostas` (+ `momento_final_*`) | Usuário (add-on) | ✅ `TelaFim` — persiste sim/não | **Pronto** (gate add-on) |
| **Playlist** | `playlist_items` | Usuário (link/manual) | ❌ chega ao ctx, **sem tela** | **Parcial** |
| **Conquistas** | `conquistas` | IA | ❌ chega ao ctx, **sem tela** | **Parcial** |
| **Flip cards** | sem tabela | — | ❌ ctx fixado `[]` | **Ausente** |

\* Galeria renderiza, mas o motor ainda descarta metadados da foto (legenda/papel/ordem) — só `url_storage` (ver Bloco 4).

---

## BLOCO 2.5 — Matriz de tráfego: existe → unlock → ctx → tela

> Os 4 bugs de chave da v2 estão **corrigidos** no `normalizePresente`. O gargalo agora não é mais "fio com chave errada" — é "falta tela" para Playlist e Conquistas.

**Legenda:** ✅ chega/consome · ⚠️ chega degradado · ❌ não chega/não consome · 🔒 gated (ativa só com add-on/plano)

| Entregável | 1. Existe no banco | 2. Chega ao unlock | 3. Chega ao ctx | 4. Consumido pela tela |
|---|---|---|---|---|
| Carta abertura | ✅ `presentes` | ✅ | ✅ | ✅ `TelaCarta` |
| Carta final | ✅ | ✅ | ✅ | ✅ `TelaFim` |
| Galeria (fotos) | ✅ `fotos` | ✅ array | ⚠️ só `url_storage` | ✅ `TelaGaleria` |
| Contador | ✅ `marco_zero_data` | ✅ | ✅ | ✅ `TelaContador` |
| Universo | ✅ `config_universo` | ✅ | ✅ | ✅ Abertura/Fim/Contador |
| como_conheceram / cidade | ✅ jsonb `textos_abertos`/`metadados_casal` | ✅ (jsonb + flat fallback) | ✅ **corrigido** | ✅ |
| **Linha do tempo** | ✅ `linha_tempo` | ✅ array | ✅ **corrigido** (`titulo_evento`/`data_marco`) | ✅ `TelaLinhaTempo` |
| **Modo destino** | ✅ `signo_*`/`destino_resultado` | ✅ | 🔒 gate plano 2+ + módulo + 2 signos | ✅ `TelaDestino` |
| **Céu das estrelas** | ✅ `mapa_estrelas_url` | ✅ | 🔒 gate `addon_ceu_estelar` | ✅ `TelaCeuEstelar` |
| **Jogo** | ✅ `modulos_ativos.jogo` | ✅ | 🔒 gate módulo | ✅ `TelaJogo` |
| **Proposta** | ✅ `propostas` | ✅ `maybeSingle` | 🔒 gate `addon_momento_final` | ✅ `TelaFim` (persiste resposta) |
| **Playlist** | ✅ `playlist_items` | ✅ `row[0]` | ✅ **corrigido** (`config` jsonb) | ❌ **sem tela** |
| **Conquistas** | ✅ `conquistas` | ✅ array | ✅ **corrigido** (`titulo_conquista`/`icone_url`) | ❌ **sem tela** |
| Flip cards | ❌ sem tabela | ❌ | ❌ fixo `[]` | ❌ |

### ✅ Bugs de mapper da v2 — todos corrigidos no `normalizePresente`

| # | Entregável | v2 (era) | v3 (agora) |
|---|---|---|---|
| 1 | Linha do tempo | `m.titulo`/`m.data` → `''` | lê `titulo_evento`/`data_marco` (`normalize.ts:226`) |
| 2 | Conquistas | `c.titulo`/`c.descricao` → `''` | lê `titulo_conquista`/`icone_url` (`normalize.ts:240`); `descricao` segue `''` (coluna não existe) |
| 3 | Playlist | `.map` sobre objeto único → quebrado | `flattenPlaylist(config jsonb)` trata objeto + tipos (`normalize.ts:51`) |
| 4 | como_conheceram/cidade | coluna flat inexistente → `''` | lê jsonb `textos_abertos`/`metadados_casal` + fallback flat (`normalize.ts:181`) |

---

## BLOCO 3 — Gates dos extras (lógica do `normalizePresente`)

Cada extra só ativa (`ctx.extras.*.ativo = true`) sob condições verificadas no motor:

| Extra | Gate (código) | Fonte do conteúdo | Como é gerado |
|---|---|---|---|
| **Modo Destino** | `plano_tipo >= 2 && modulos_ativos.modo_destino !== false && signo_criador && signo_destinatario && destino_resultado` | `destino_resultado` (score + leitura) | `/api/gerar-destino` (auto no checkout); skip-if-exists |
| **Céu Estelar** | `addon_ceu_estelar === true && mapa_estrelas_url(stars)` | `mapa_estrelas_url` = `{ stars, moon }` | `/api/mapa-estrelas` disparado no dashboard; experiência só lê cache |
| **Jogo** | `modulos_ativos.jogo === true` | repo próprio love-game | externo (jogo.espacoamori.com) |
| **Proposta/Momento Final** | `addon_momento_final === true && perguntaFinal` | `propostas.pergunta` \| `momento_final_pergunta` | wizard + upsert no PATCH; só sim/não |
| **Momento Final (extra legado)** | sempre `ativo: false` | — | reformulado dentro de `extras.proposta` |
| **Flip cards** | — | — | `flipCards: []` fixo (sem tabela, sem tela) |

A resposta da proposta é persistida: `TelaFim` chama `/api/proposta/[id]` via `callbacks.onAceitar/onRecusar` (`TelaDesbloqueioPage.tsx:57,72`). `onResponderPergunta` segue no-op — variante de pergunta aberta não usada (escopo = só sim/não).

---

## BLOCO 4 — Dados que ainda se perdem (existem, não chegam à tela)

| Campo | Existe em | Some em | Como |
|---|---|---|---|
| `FotoItem.legenda/papel/orientacao/momento/pesoEmocional` | domínio + `fotos` | motor | `fotos.map(f => f.url_storage)` → só URL |
| `conquistas.descricao` | — | motor | coluna não existe no banco; ctx mantém `''` |
| `PlaylistItem.*` | `playlist_items.config` | template | chega ao ctx corrigido, mas **não há `TelaPlaylist`** |
| `conquistas` (lista) | `conquistas` | template | chega ao ctx corrigido, mas **não há `TelaConquistas`** |
| `criador.nascDiaMes`, `destinatario.apelido` | wizard | motor | `null` fixo no ctx |
| `historia.dataEntrega/momentoTipo` | DB | motor | `null` fixo no ctx |
| `universo.personalidades/hobbies` | `metadados_casal` jsonb | motor | `[]` fixo no ctx |
| `ConfigUniverso.paleta/ori/jogo` + microcopys | `universos-dados.ts` | template | template único não consome (sem skins por universo) |

---

## BLOCO 5 — Gaps reais que sobram (v3)

**Sem tela (dado chega correto ao ctx, nenhum componente renderiza):**
- **Playlist** — `ctx.playlist.items` populado, falta `TelaPlaylist` no `MvpExperience`.
- **Conquistas** — `ctx.conquistas` populado, falta `TelaConquistas`. *(Único item do épico de ativação ainda não fechado.)*

**Ausente de ponta a ponta:**
- **Flip cards** — sem tabela, sem dado, `ctx.flipCards = []`, sem tela.

**Arquitetura:**
- **Template único**: `MvpExperience` serve os 12 universos; não há roteamento/skin por universo no presente (paleta/mascote Ori/microcopys do `universos-dados.ts` seguem majoritariamente não consumidos). *(O plano de skins em andamento é o do **jogo**, não do template do presente.)*
- **Preview divergente**: `/experiencia/preview` usa `toPresenteContext` sobre mock, fora do motor real — risco de validar no preview algo diferente do presente real.

**Camada de inspeção (nova na v3):** `normalizePresente` também emite `report` (jornada campo a campo). Superfícies: admin `/admin/projetos/[id]/inspecionar` (técnico) e criador `/dashboard/revisar/[id]` (amigável + edição inline). Aprovação grava `preview_aprovado_em`; publicação por **dupla condição** (pago E aprovado) via RPC `processar_webhook_mp` (migration 025). Migrations 024–028 **aplicadas**.

---

## BLOCO 6 — Prioridade de implementação (v3)

Os bugs de chave e os 5 entregáveis "mortos" da v2 já foram resolvidos. O que resta:

1. **`TelaConquistas`** — dado já chega correto ao ctx; criar a tela e plugar no `MvpExperience`. (Fecha o épico de ativação.) Avaliar adicionar coluna `descricao` em `conquistas` se o design pedir.
2. **`TelaPlaylist`** — dado já chega correto; criar tela (link único / faixas manuais) e plugar.
3. **Unificar o preview** — fazer `/experiencia/preview` passar por `normalizePresente` (ou um adaptador), eliminando o último mapper divergente (`toPresenteContext`).
4. **Galeria rica** — surfaçar legenda/papel/ordem da foto (motor já recebe; hoje descarta).
5. **Skins por universo** no template do presente — maior esforço; consome `paleta/ori/microcopys` hoje mortos.
6. **Flip cards** — escopo maior (sem tabela/dado); só se virar entregável de produto.

---

## Resumo final (v3)

**✅ PRONTO (10):** Carta abertura, Carta final, Galeria, Contador, Abertura/universo, **Linha do tempo, Modo Destino, Céu Estelar, Jogo, Proposta/Momento Final** (estes 5 ativados após a v2).

**⚠️ PARCIAL (2):** Playlist e Conquistas — dado chega **correto** ao ctx (bugs corrigidos), falta só a **tela**.

**❌ AUSENTE (1):** Flip cards (sem tabela/dado/tela).

**🔴 BUGS DE MAPPER:** **zerados** — os 4 da v2 (linha do tempo, conquistas, playlist, como_conheceram/cidade) estão corrigidos no `normalizePresente`.

**Próxima prioridade única:** criar `TelaConquistas` e `TelaPlaylist` (o dado já chega íntegro ao ctx) e unificar o preview no motor real.
