# 🗺️ Mapa de Entregáveis — Espaço AmOri (verdade do código) — v2

> Fonte: código real em `valentine-nextjs/`. A verdade do código prevalece sobre qualquer documento.
> Versão de schema: **v2**. Data: 2026-05-29.
> Correções desta v2 sobre o `MAPA_ENTREGAVEIS.md`: (1) o mapper de produção é `apiToContext` (dentro de `TelaDesbloqueioPage.tsx`), não um genérico; (2) os callbacks da proposta são **no-op** em produção.

---

## BLOCO 1 — Visão geral do sistema

Fluxo completo do dado, do wizard ao template:

```
[1] WIZARD            [2] VALIDAÇÃO         [3] PERSISTÊNCIA       [4] UNLOCK API            [5] MAPPER            [6] TEMPLATE
WizardData       →   presenteCreateSchema → presentes + 6 tabelas → /api/presente/unlock  → apiToContext()     → TemplateRouter
(wizardtypes.ts)     (validations.ts)       (006_amori_schema)      (monta safePresente       (ctx achatado)      → MvpExperience
                                                                     + 6 arrays)                                   (5 telas)
```

1. **Wizard** coleta `WizardData` (6 etapas) no cliente (`lib/presente/wizardtypes.ts`).
2. **Validação** Zod (`presenteCreateSchema` em `lib/validations.ts`) valida apenas um **subconjunto** dos campos no `POST /api/presentes` (nomes, nascimentos, signos, marco, momento, data_entrega). O grosso (`metadados_casal`, `config_universo`, cartas, addons) entra como JSONB sem schema estrito nesse ponto.
3. **Persistência**: tabela `presentes` (colunas + 2 JSONB: `config_universo`, `metadados_casal`) + 6 tabelas-filhas (`fotos`, `playlist_items`, `linha_tempo`, `conquistas`, `propostas`, `respostas_pergunta`, `mensagens_finais`) — `supabase/migrations/006_amori_schema.sql`.
4. **Unlock** (`app/api/presente/unlock/route.ts`): valida código, ativa primeiro acesso, dispara email, e retorna `{ presente: safePresente, fotos, playlist, linha_tempo, conquistas, proposta, respostas_pergunta }`.
5. **Mapper de produção** `apiToContext()` (dentro de `TelaDesbloqueioPage.tsx`) achata isso em `PresenteContext`.
6. **Template**: `TemplateRouter` → **sempre** `MvpExperience` → 5 telas (Abertura, Carta, Galeria, Contador, Fim).

**Ponto crítico de arquitetura:** existem **dois mappers** que produzem o mesmo `PresenteContext` por caminhos diferentes:
- `experienciaDataToContext()` em `lib/presente/context.tsx` — consome `ExperienciaData` (schema v2). Usado pelo **preview** (`/experiencia/preview`).
- `apiToContext()` em `TelaDesbloqueioPage.tsx` — consome a resposta do unlock. Usado em **produção** (`/p/[slug]`).

Ambos convergem no mesmo tipo de saída, mas **divergem no que descartam** (Bloco 5).

---

## BLOCO 2 — Inventário completo dos entregáveis

| Entregável | Tabela / Armazenamento | Origem do dado | Aparece na tela? | Status |
|---|---|---|---|---|
| **Carta de abertura** | `presentes.carta_abertura_texto/_assinatura` | Usuário (+IA sugestão) | ✅ `TelaCarta` | **Pronto** |
| **Carta final** | `presentes.carta_final_texto/_assinatura` | Usuário | ✅ `TelaFim` | **Pronto** |
| **Galeria** | `fotos` | Usuário (upload) | ✅ `TelaGaleria` | **Pronto\*** |
| **Contador** | `presentes.marco_zero_data` | Usuário | ✅ `TelaContador` | **Pronto** |
| **Abertura (universo)** | `config_universo` (jsonb) | Usuário | ✅ `TelaAbertura` | **Pronto** |
| **Proposta / Pergunta** | `propostas` | Usuário | ⚠️ `TelaFim` renderiza, mas callbacks **no-op** | **Parcial** |
| **Playlist** | `playlist_items` | Usuário (link/manual) | ❌ chega ao ctx, sem tela | **Parcial** |
| **Linha do tempo** | `linha_tempo` | IA (Haiku) | ❌ chega ao ctx, sem tela | **Parcial** |
| **Conquistas** | `conquistas` | IA (Haiku) | ❌ chega ao ctx, sem tela | **Parcial** |
| **Flip cards** | sem tabela | Usuário | ❌ ctx fixado `[]` | **Ausente** |
| **Mapa das estrelas** | `presentes.mapa_estrelas_url` | AstronomyAPI + Storage | ❌ mapper ignora; sem fetch no front | **Ausente (backend pronto)** |
| **Modo destino (signos)** | `presentes.signo_*` | Derivado (`calcularSigno`) | ❌ mapper força `ativo:false` | **Ausente (dado pronto)** |
| **Jogo / Jornada** | `presentes.progresso_jogo` | Config por universo | ❌ mapper força `ativo:false` | **Ausente** |
| **Momento final** | `mensagens_finais` | Usuário (addon) | ❌ mapper força `ativo:false` | **Ausente** |

\* Galeria é "pronta" na renderização, mas o mapper descarta metadados da foto (ver Bloco 4).

---

## BLOCO 2.5 — Matriz de tráfego: existe ≠ é consumido

> **Este é o coração do diagnóstico.** O gargalo do projeto não é "falta dado" — é a diferença entre **trafegar** e **ser renderizado**. Um dado pode existir no banco, chegar ao unlock, e ainda assim chegar **vazio** ao ctx porque o mapper lê a chave errada. As 4 colunas abaixo separam cada checkpoint do trajeto.
>
> Confirmado em: `select` do unlock (`unlock/route.ts:47-68`), `safePresente` (`:127-147`), mapper `apiToContext` (`TelaDesbloqueioPage.tsx:138-208`) e nomes de coluna reais em `006_amori_schema.sql`.

**Legenda:** ✅ chega/consome · ⚠️ chega degradado · ❌ não chega/não consome

| Entregável | 1. Existe no banco | 2. Chega ao unlock | 3. Chega ao ctx | 4. Consumido pela tela |
|---|---|---|---|---|
| Carta abertura | ✅ `presentes` | ✅ `safePresente` | ✅ | ✅ `TelaCarta` |
| Carta final | ✅ | ✅ | ✅ | ✅ `TelaFim` |
| Galeria (fotos) | ✅ `fotos` | ✅ array | ⚠️ só `.url` (key ✅ `url_storage`) | ✅ `TelaGaleria` |
| Contador | ✅ `marco_zero_data` | ✅ | ✅ | ✅ `TelaContador` |
| Universo | ✅ `config_universo` | ✅ | ✅ | ✅ Abertura/Fim/Contador |
| como_conheceram / cidade | ✅ jsonb `textos_abertos`/`metadados_casal` | ⚠️ só jsonb-pai | ❌ **mapper lê coluna flat inexistente → `''`** | ❌ vazio |
| Proposta | ✅ `propostas` | ✅ | ⚠️ 3 de 7 campos | ⚠️ render, mas **callbacks no-op** |
| **Playlist** | ✅ `playlist_items` | ⚠️ **objeto único, não array** | ❌ **shape + keys errados** | ❌ sem tela |
| **Linha do tempo** | ✅ `linha_tempo` | ✅ array | ❌ **keys erradas → `''`** | ❌ sem tela |
| **Conquistas** | ✅ `conquistas` | ✅ array | ❌ **keys erradas → `''`** | ❌ sem tela |
| Flip cards | ❌ sem tabela | ❌ | ❌ fixo `[]` | ❌ |
| Mapa estrelas | ✅ `mapa_estrelas_url` | ✅ `safePresente` | ❌ mapper ignora | ❌ |
| Modo destino (signos) | ✅ `signo_*` | ✅ `signo_destinatario` | ❌ mapper força `false` | ❌ |
| Jogo | ✅ `progresso_jogo` | ✅ `safePresente` | ❌ mapper força `false` | ❌ |
| Momento final | ✅ `mensagens_finais` | ❌ **nem é consultado no unlock** | ❌ | ❌ |

### 🔴 Bugs de mapper — dado trafega, mas chega VAZIO ao ctx

Pior que "sem tela": mesmo que a tela existisse, viria em branco. O mapper lê chaves que não existem no payload do unlock.

| # | Entregável | Mapper lê | Coluna/shape real | Resultado |
|---|---|---|---|---|
| 1 | **Linha do tempo** | `m.titulo`, `m.data` | `titulo_evento`, `data_marco` (só `icone` casa) | título e data sempre `''` |
| 2 | **Conquistas** | `c.titulo`, `c.descricao`, `c.icone` | `titulo_conquista`, `icone_url` (sem `descricao`) | todos os campos `''` |
| 3 | **Playlist** | `.map(m => m.titulo/artista)` | unlock retorna **objeto único** `data?.[0]`; dados em `config` jsonb | quebrado ponta a ponta |
| 4 | **como_conheceram/cidade** | `presente.como_conheceram`, `presente.cidade_encontro` | não estão no `select`; moram em `textos_abertos`/`metadados_casal` jsonb | sempre `''` |

**Padrão:** só o mapper de **fotos** usa a chave correta (`url_storage`). Todos os outros mappers de arrays leem nomes que não existem no payload. O gargalo não é só "falta tela" — é "o fio unlock→ctx está com a chave errada".

---

## BLOCO 3 — Mapa por camada

| Entregável | (1) Entrada Wizard | (2) Persistência | (3) Domínio (`types.ts`) | (4) Mapper produção (`apiToContext`) | (5) Template |
|---|---|---|---|---|---|
| Carta abertura | `carta_abertura_texto/_assinatura` | `presentes.*` | `carta` | `ctx.carta` ✅ | `TelaCarta` ✅ |
| Carta final | `carta_final_*` | `presentes.*` | `cartaFinal` | `ctx.cartaFinal` ✅ | `TelaFim` ✅ |
| Galeria | `fotos_ids[]` | `fotos` | `FotoItem` (6 campos) | só `.url` → `string[]` | `TelaGaleria` ✅ |
| Contador | `marco_zero_data` | `presentes.marco_zero_data` | `historia.marcaZero` | `ctx.historia.marcaZero` ✅ | `TelaContador` ✅ |
| Universo | `config_universo.universo_principal` | `config_universo` jsonb | `universo.principal` | `ctx.universo.principal` ✅ | `TelaAbertura/Fim/Contador` |
| Proposta | `proposta.*` / `momento_final_*` | `propostas` | `extras.proposta` (7 campos) | `ativo/texto/tipo` (3) | `TelaFim` ⚠️ no-op |
| Playlist | `playlist: PlaylistConfig` | `playlist_items` | `PlaylistItem` (5 campos) | `titulo/artista`, `urlOriginal:''` | ❌ sem tela |
| Linha do tempo | `linha_tempo[]` (ou IA) | `linha_tempo` | `LinhaTempoItem` (4 campos) | `titulo/data/icone` (descarta `descricao`) | ❌ sem tela |
| Conquistas | `conquistas_personalizadas[]` (ou IA) | `conquistas` | `ConquistaItem` | `titulo/descricao/icone` | ❌ sem tela |
| Flip cards | — | — | `FlipCardItem` | `flipCards: []` (fixo) | ❌ sem tela |
| Mapa estrelas | `addon_ceu_estelar` | `mapa_estrelas_url` | `extras.mapaEstrelas` | `ativo: false` (fixo) | ❌ sem tela |
| Modo destino | `signo_*`, `addon_jornada` | `signo_*` | `extras.destino` | `ativo: false` (fixo) | ❌ sem tela |
| Jogo | `addon_jogo` | `progresso_jogo` | `extras.jogo` | `ativo: false` (fixo) | ❌ sem tela |
| Momento final | `addon_momento_final`, `momento_final_*` | `mensagens_finais` | `extras.momentoFinal` | `ativo: false` (fixo) | ❌ sem tela |

**Camada de domínio rica por universo** (`universos-dados.ts`, 12 universos): cada `ConfigUniverso` tem `paleta` (6), `microcopys` (7), `frases` (4), `ori` (mascote, 4), `jogo` (4). O template usa só `emoji`, `frases.abertura`, `frases.telaFinal` e `microcopys.contador`. Todo o resto (paleta, mascote Ori, config de jogo, 5 dos 7 microcopys) **não é lido por nenhuma tela**.

---

## BLOCO 4 — Dados que se perdem (existem no banco/domínio, não chegam ao front)

| Campo | Existe em | Some em | Como |
|---|---|---|---|
| `FotoItem.legenda/papel/orientacao/momento/pesoEmocional` | domínio + `fotos` | mapper | `fotos.map(f => f.url)` → só URL |
| `PlaylistItem.motivo/embedUrl/capa` + `urlOriginal` | domínio + `playlist_items` | mapper | `urlOriginal: ''` hardcoded, resto ignorado |
| `LinhaTempoItem.descricao`, `linha_tempo.foto_url` | domínio + DB | mapper | não mapeados |
| `proposta.label_sim/label_nao/opcoes/msg_sucesso` | DB `propostas` | `TelaFim` | botões "Sim"/"Ainda não" hardcoded |
| `signo_destinatario`, `mapa_estrelas_url`, `progresso_jogo` | **retornados pelo unlock** | mapper | `apiToContext` não lê esses campos do `presente` |
| `metadados_casal.*` (time_futebol, nome_pet, veiculo, anime_favorito, lugar_viagem…) | DB jsonb | mapper | `universo.personalidades/hobbies` fixados `[]` |
| `criador.nascDiaMes` | wizard | mapper | `null` fixo |
| `historia.dataEntrega/momentoTipo` | DB | mapper | `null` fixo |
| `ConfigUniverso.paleta/ori/jogo` + 5 microcopys | `universos-dados.ts` | template | nenhuma tela consome |

**Destaque:** `signo_destinatario` e `mapa_estrelas_url` **são entregues pela API unlock** (estão no `safePresente`), mas o mapper `apiToContext` simplesmente **não os lê** — força `extras.destino.ativo:false` e `extras.mapaEstrelas.ativo:false`. É descarte explícito no mapper, não falta de dado.

---

## BLOCO 5 — Gaps reais (incompleto / desconectado / valor fixo)

**Valores fixos (hardcoded) no mapper de produção (`apiToContext`):**
- `flipCards: []`
- `extras.destino: { ativo: false, signoCriador: null, signoDestinatario: null }` — apesar de `signo_destinatario` estar disponível
- `extras.mapaEstrelas: { ativo: false, data: null }` — apesar de `mapa_estrelas_url` estar disponível
- `extras.jogo: { ativo: false }`
- `extras.momentoFinal: { ativo: false }`
- `criador.nascDiaMes: null`, `universo.personalidades: []`, `universo.hobbies: []`, `historia.dataEntrega: null`, `historia.momentoTipo: null`

**Desconectado:**
- **Callbacks no-op**: em produção, `onAceitar/onRecusar/onResponderPergunta` são `async () => {}`. A proposta **renderiza os botões mas não persiste resposta** — existem `/api/proposta`, `/api/respostas`, tabela `respostas_pergunta`, mas o front não os chama nesse fluxo.
- **Mapa das estrelas**: `/api/mapa-estrelas` está completo (AstronomyAPI + geocode + Storage + cache + rate limit), mas **nenhum componente faz fetch**. "Backend pronto, front ausente".
- **TemplateRouter é stub**: comentário "V2: roteamento por universo" — hoje os 12 universos caem todos em `MvpExperience`. Sem skins.

**Sem tela (dado chega ao ctx, nenhum componente renderiza):** Playlist, Linha do tempo, Conquistas.

**Divergência entre os dois mappers:**

| Campo | `experienciaDataToContext` (preview) | `apiToContext` (produção) |
|---|---|---|
| `carta.assinatura` | `''` fixo | lê `carta_abertura_assinatura` |
| `proposta.ativo` | `data.extras.proposta.ativo` | `!!proposta` (existência da linha) |
| `flipCards` | `data.flipCards` (passa adiante) | `[]` fixo |
| origem | `ExperienciaData` (mock/editor) | resposta do unlock |

Ou seja: o **preview mostra coisas que produção não mostra** (ex.: flipCards). Risco de validar no preview algo que nunca renderiza no presente real.

---

## BLOCO 6 — Prioridade de implementação

Ordenado por **valor destravado / esforço** (dados já existem, falta só apresentação):

> ⚠️ Correção importante sobre a v2 anterior: Playlist, Linha do tempo e Conquistas **não chegam íntegros ao ctx** — chegam **vazios** por bug de chave no mapper (Bloco 2.5). Logo, "só falta tela" está errado: **antes da tela, é preciso corrigir o mapper**. Isso é mais barato ainda, e sem isso a tela renderiza em branco.

0. **Corrigir as chaves do mapper `apiToContext`** (pré-requisito de tudo): linha do tempo (`titulo_evento`/`data_marco`), conquistas (`titulo_conquista`/`icone_url`), playlist (objeto único + `config` jsonb), `como_conheceram`/`cidade` (ler do jsonb). Sem isso, qualquer tela nova vem vazia.
1. **Ligar Playlist + Linha do tempo + Conquistas** — após o passo 0, criar `TelaPlaylist`, `TelaLinhaTempo`, `TelaConquistas` e plugá-las no `MvpExperience`. **3 entregáveis pagos invisíveis hoje.**
2. **Conectar resposta da Proposta** — trocar callbacks no-op por chamadas reais a `/api/respostas` + usar `label_sim/label_nao` da tabela. Persistência já existe.
3. **Ligar Mapa das estrelas** — `useMapaEstrelas(presenteId)` + render; e fazer `apiToContext` ler `mapa_estrelas_url`/`signo_destinatario` em vez de fixar `false`. Backend 100% pronto.
4. **Modo destino (signos)** — barato: dado já no unlock, só parar de descartar no mapper + tela simples.
5. **Unificar os dois mappers** num só (eliminar divergência preview↔produção) — idealmente `apiToContext` delegar a uma função compartilhada.
6. **Roteamento por universo no TemplateRouter** (skins) — maior esforço; consome `paleta/ori/microcopys` hoje mortos.
7. **Jogo e Momento final** — maior escopo (lógica de jogo, addon); deixar por último.

---

## Resumo final

**✅ PRONTO (5):** Carta abertura, Carta final, Galeria, Contador, Tela de abertura (universo).

**⚠️ PARCIAL (4):** Proposta (renderiza, mas callbacks no-op + labels ignorados) · Playlist · Linha do tempo · Conquistas — mas estes 3 últimos têm **bug de mapper** (chegam vazios ao ctx, ver Bloco 2.5) **e** não têm tela.

**❌ FALTANDO (5):** Flip cards (ctx `[]`) · Mapa das estrelas (backend pronto, front ausente) · Modo destino/signos (dado no unlock, mapper descarta) · Jogo · Momento final.

**🔴 BUGS DE MAPPER (4):** Linha do tempo, Conquistas, Playlist e como_conheceram/cidade — dado trafega até o unlock mas o mapper lê chaves erradas → chega `''`/quebrado ao ctx.

**Próxima prioridade única:** **corrigir as chaves do `apiToContext`** (passo 0) e então criar as telas de Playlist, Linha do tempo e Conquistas. Sem o passo 0, as telas renderizam em branco — porque o gargalo real é o fio unlock→ctx, não a ausência de componente.
