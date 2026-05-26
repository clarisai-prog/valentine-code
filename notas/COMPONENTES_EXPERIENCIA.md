# Documentação: `/components/experiencia`

Pasta responsável por toda a experiência interativa entregue ao destinatário — da tela de desbloqueio até a tela final. É o coração do produto que o cliente comprou.

---

## Visão Geral do Fluxo

```
URL com linkHash
     ↓
TelaDesbloqueioPage   ← orquestra o fluxo completo
     ↓
TelaDesbloqueio       ← tela de código (teaser → código → unlock)
     ↓  POST /api/presente/unlock
normalizarParaContexto()  ← converte dados brutos → PresenteContext
     ↓
TemplateRouter        ← escolhe o template pelo universo
     ↓
templates/romantico   ← renderiza as telas em sequência
     ↓
Tela01 → Tela02 → ... → Tela12
```

---

## Arquivos — O que é cada um

### `types.ts`
Tipos legados usados pelas telas individuais (Tela01–Tela12). Mapeia diretamente as tabelas do Supabase.

| Tipo | Origem |
|------|--------|
| `PresenteRow` | tabela `presentes` |
| `FotoRow` | tabela `fotos` |
| `PlaylistItemRow` | tabela `playlist_items` |
| `LinhaTempoRow` | tabela `linha_tempo` |
| `ConquistaRow` | tabela `conquistas` |
| `PropostaRow` | tabela `propostas` |

**`ExperienciaData`** — agrupamento de tudo isso, passado como prop `data` para cada tela.

**`ModulosAtivos`** — quais módulos o criador ativou (galeria, playlist, flip cards, linha do tempo, modo destino, mapa de estrelas, conquistas, pergunta personalizada, proposta).

**`ConfigUniverso`** — qual universo principal e secundários foram escolhidos.

**`MetadadosCasal`** — dados extras do casal: personalidades, hobbies, pet, time, jogo favorito, artista musical, cidade/horário do encontro.

**`PlaylistConfig`** — configuração da playlist: tipo (`link_unico` / `playlist_pronta` / `manual`), URL, músicas manuais com título/artista/motivo.

---

### `templates/context.ts`
**Fonte de verdade do sistema de templates novo (v2).**

#### `PresenteContext`
Interface normalizada que todo template recebe via prop `ctx`. Campos:

| Campo | O que contém |
|-------|-------------|
| `criador.nome` | Nome de quem criou |
| `criador.nascDiaMes` | Aniversário do criador (`MM-DD`) |
| `destinatario.nome` | Nome de quem recebe |
| `destinatario.apelido` | Apelido opcional |
| `universo.principal` | ID do universo (`"romantico"`, `"gamer"`, etc.) |
| `universo.personalidades` | Array de personalidades do casal |
| `universo.hobbies` | Array de hobbies |
| `historia.marcaZero` | Data de início do relacionamento (ISO) |
| `historia.dataEntrega` | Data de entrega do presente (ISO) |
| `historia.comoConheceram` | Texto de como se conheceram |
| `historia.cidade` | Cidade do primeiro encontro |
| `historia.momentoTipo` | Tipo do momento especial |
| `carta.texto` | Texto da carta principal |
| `cartaFinal.texto` | Texto da carta final (encerramento) |
| `cartaFinal.assinatura` | Assinatura da carta final |
| `galeria.fotos` | Array de URLs do Supabase Storage |
| `playlist.items` | Array de `{ titulo, artista, urlOriginal }` |
| `flipCards` | Array de `{ frente, verso }` |
| `linhaTempo` | Array de `{ titulo, data, icone }` |
| `conquistas` | Array de `{ titulo, descricao, icone }` |
| `extras.destino` | Modo destino: ativo, signos dos dois |
| `extras.mapaEstrelas` | Mapa de estrelas: ativo, data |
| `extras.jogo` | Jogo: ativo |
| `extras.proposta` | Proposta/pergunta: ativo, texto, tipo, se já respondeu, resposta |
| `extras.momentoFinal` | Momento final: ativo |
| `meta.versao` | `"v1"` ou `"v2"` |
| `meta.hash` | Hash único do link |
| `meta.criadoEm` | Timestamp de criação |

#### `TemplateCallbacks`
Callbacks obrigatórios que todo template deve suportar:
- `onAcceitar()` — destinatário aceitou a proposta
- `onRecusar()` — destinatário recusou
- `onResponderPergunta(resposta)` — respondeu pergunta personalizada

#### `normalizarParaContexto(data)`
Converte os dados brutos vindos da API (`/api/presente/unlock`) para o formato `PresenteContext`. Trata compatibilidade v1/v2, monta playlist, flip cards, proposta, conquistas.

#### `experienciaDataToContext(data)`
Converte `ExperienciaData` (formato legado) para `PresenteContext`. Usado pelo template `romantico` que ainda opera com o formato antigo.

#### `fotoUrl(url, width, quality?)`
Helper que transforma uma URL de storage normal em URL de transformação do Supabase (resize + compressão).

---

### `templateRouter.tsx`
Recebe `ctx` e `callbacks`, identifica o universo pelo `ctx.universo.principal` e renderiza o template correto. Atualmente só existe `romantico`. Universos futuros são registrados no objeto `TEMPLATES`.

Se o universo não existe, faz fallback para `romantico` e loga um warning.

---

### `templates/_base/index.tsx`
**Biblioteca de primitivos compartilhados por todos os templates.**

#### Hooks
| Hook | O que faz |
|------|-----------|
| `useUniversoConfig(universoPrincipal)` | Retorna config, cor primária e background do universo |
| `useSlots(ctx)` | Monta a lista de telas ativas baseado no que o criador preencheu |
| `useTelaNavigation(slots)` | Controla o índice atual, progresso, funções `avancar`, `voltar`, `irPara` |
| `useDots(total, idx)` | Gera array de dots para a barra de progresso |

#### Componentes
| Componente | O que faz |
|------------|-----------|
| `DotProgress` | Barra de progresso fixa no topo com dots expansíveis |
| `TelaWrapper` | Wrapper com linha de progresso contínua e padding padrão |
| `BtnContinuar` | Botão primário estilizado com cor do universo |
| `OriBase` | Instância do personagem Ori flutuante |

#### `TemplateBase`
Template de referência funcional. Não é usado em produção — serve como ponto de partida para novos templates.

---

### `templates/romantico/index.tsx`
Template ativo em produção. Monta a sequência de telas dinamicamente com base no `PresenteContext`.

**Lógica de telas ativas:**
- `tela01` — sempre presente
- `tela02` — se `ctx.carta.texto` existe
- `tela03` — se `ctx.historia.marcaZero` existe
- `tela04` — se `ctx.playlist.items.length > 0`
- `tela05` — se `ctx.galeria.fotos.length > 0`
- `tela06` — se `ctx.flipCards.length > 0`
- `tela07` — se `ctx.linhaTempo.length > 0`
- `tela08` — se `ctx.extras.destino.ativo`
- `tela09` — se `ctx.extras.mapaEstrelas.ativo`
- `tela10` — se `ctx.extras.jogo.ativo`
- `tela11` — se proposta ativa e ainda não respondida (tipo `sim_nao`)
- `tela11b` — se proposta ativa, tipo `pergunta_personalizada`, ainda não respondida
- `tela12` — sempre presente (última tela)

Internamente converte `PresenteContext` → `ExperienciaData` via `buildExperienciaData()` para alimentar as telas legadas (Tela01–Tela12).

---

### `TelaDesbloqueioPage.tsx`
Componente de página raiz da experiência. Orquestra o fluxo completo:
1. Renderiza `TelaDesbloqueio` enquanto o destinatário não se identificou
2. No unlock bem-sucedido, chama `normalizarParaContexto()` e passa para `TemplateRouter`
3. Instancia os `callbacks` que chamam as APIs de resposta (`/api/acceptance`, `/api/respostas`)

Recebe `linkHash` (string do link único) e `teaser` (dados públicos do presente, sem código).

---

### `TelaDesbloqueio.tsx`
Tela de entrada da experiência. Dois estados:
- **teaser** — apresenta o nome do destinatário e um botão "Abrir meu presente"
- **codigo** — campo de código, validação via `POST /api/presente/unlock`

Comportamento de erros:
- Código incorreto: erro com contagem de tentativas (bloqueia após 3)
- Link expirado ou removido: mensagem específica
- Erro de rede: fallback genérico

Cor e identidade visual vêm do universo do presente (via `UNIVERSOS[universoId]`).

---

### `OriFloating.tsx`
Personagem Ori flutuante fixo no canto inferior direito. Ao clicar, exibe uma mensagem em balão. Recebe `emoji`, `mensagem` e `cor`. Presente em todos os templates.

---

### `JogoCanvas.tsx`
Jogo de plataforma (auto-runner) implementado com **Phaser 3**, carregado dinamicamente (`dynamic import` sem SSR).

- 3 níveis com layouts de plataformas diferentes
- Controles: seta cima / espaço / toque na tela para pular
- Player corre automaticamente para a direita; wraps ao chegar na borda
- Objetivo: alcançar o portal `✦` no topo
- Ao completar cada nível, chama `onNivelCompleto(nivel)`
- Cores e fragmentos de carta variam por universo
- Progresso é salvo via `PATCH /api/jogo/progresso`

---

## Telas — Detalhamento

### `Tela01Abertura`
**Primeira impressão.** Animação sequencial (800ms → 1600ms → 3000ms) revelando:
1. Avatar do Ori (emoji do universo)
2. Nome do destinatário
3. Fala personalizada do Ori (baseada em hobbies/pet/time/artista)
4. Botão "Abrir meu universo"

Dados usados: `nome_destinatario`, `metadados_casal` (hobbies, nome_pet, time_futebol, jogo_favorito, artista_musical).

---

### `Tela02Carta`
**Carta pessoal.** Mostra um cadeado; ao clicar, revela a carta num "papel temático". Exibe:
- Texto da carta (`carta_texto`)
- Assinatura (`carta_assinatura`)
- Data formatada (`data_especial` ou `marco_zero_data`)
- Emoji do universo como detalhe decorativo

---

### `Tela03Contador`
**Cronômetro ao vivo** do tempo juntos, atualizado a cada segundo. Exibe anos, meses, dias, horas, minutos e segundos desde `marco_zero_data`.

Modo especial (pedido de namoro): exibe frase poética em vez do contador.

**Curiosidades da data** (plano tipo ≥ 2, se o módulo estiver ativo):
- Dia da semana
- Estação do ano
- Dia ordinal do ano
- Cidade (se informada)

Dados usados: `marco_zero_data`, `horario_encontro`, `plano_tipo`, `modulos_ativos.curiosidades_data`, `cidade_encontro`.

---

### `Tela04Playlist`
**Playlist do casal.** Três modos de exibição:
1. **Embed** — iframe do Spotify (track, playlist ou álbum) ou YouTube
2. **Manual** — lista de músicas com título, artista e motivo
3. **Fallback** — link externo se URL não for reconhecida

Nome do módulo muda por universo (ex: "Trilha Sonora Original" para `historias`, "Soundtrack da Campanha" para `gamer`).

Dados usados: `playlist.config` (tipo, url_original, musicas_manuais).

---

### `Tela05Galeria`
**Galeria de fotos.** Dois layouts:
1. **Cartões** (padrão) — foto grande com navegação anterior/próxima, lightbox ao clicar
2. **Stories** (`layout_galeria === 'stories'`) — foto full-screen com toque esquerdo/direito

Exibe fotos do tipo `galeria` e `capa` (capas aparecem primeiro). Mostra legenda se existir.

Nome muda por universo (ex: "Cartões Postais" para `viagem`, "Cards de Conquista" para `gamer`).

---

### `Tela06FlipCards`
**Cartões interativos** que revelam texto ao toque. Grid 2×N.

Fonte dos cards (por prioridade):
1. `flip_cards_gerados` (gerado pela IA do criador)
2. Fallback: textos de `textos_abertos` (como_conheceram, momento_marcante, ama_na_pessoa, torna_diferente)

Nome muda por universo (ex: "Itens Raros" para `gamer`, "Postais do Coração" para `viagem`).

---

### `Tela07LinhaTempo`
**Linha do tempo vertical** com os marcos do casal. Cada marco exibe:
- Ícone + data
- Título do evento
- Foto (se tiver `foto_url`)

Marcos ordenados pelo campo `ordem`. Nome muda por universo.

Dados usados: tabela `linha_tempo` (titulo_evento, data_marco, icone, foto_url, ordem).

---

### `Tela08ModoDestino`
**Compatibilidade astrológica.** Exibe os signos do criador e destinatário com barra de compatibilidade percentual e frase de energia do casal.

Visível apenas se ambos os signos estiverem informados (`signo_criador` e `signo_destinatario`).

Dados calculados via `getCompatibilidade()` de `@/lib/modoDestino`: score %, frase_energia, pontos_fortes.

---

### `Tela09MapaEstrelas`
**Mapa astronômico** da data do `marco_zero`. Faz fetch em `/api/mapa-estrelas?presente_id=...` que retorna:
- `starUrl` — imagem do mapa das estrelas (ou constelação do signo)
- `moonUrl` — imagem da fase da lua

Estados: carregando (skeleton), erro (estado poético com estrelas decorativas), pronto (imagens com botão de download).

Nota: sem cidade informada, o posicionamento das estrelas é aproximado.

---

### `Tela10Jogo`
**Jogo de plataforma temático** com 3 fases. Estrutura:

| Fase | Descrição |
|------|-----------|
| intro | Apresentação, exibe progresso anterior |
| jogando | `JogoCanvas` ativo |
| recompensa | Fragmento de carta + flip card desbloqueado |
| completo | Carta completa montada dos dois fragmentos |

A cada nível concluído, salva progresso via `PATCH /api/jogo/progresso`. Ao entrar, busca progresso anterior via `GET /api/jogo/estado`.

Fragmentos de carta e cores das plataformas são temáticos por universo.

---

### `Tela11Proposta`
**Momento da proposta** (namoro, casamento, etc.). Exibe a pergunta com dois botões:
- **Sim** — chama `PATCH /api/proposta/{id}` com `{ resposta: 'sim' }`
- **Não** — foge quando o cursor se aproxima (hover/touch escapam aleatoriamente)

Ao responder: exibe feedback emocional e permite continuar.

Dados usados: `proposta.pergunta`, `proposta.label_sim`, `proposta.label_nao`, `proposta.msg_sucesso`.

---

### `Tela11bPergunta`
**Pergunta personalizada** criada pelo criador. Três formatos:
- `sim_nao` — dois botões
- `texto_livre` — textarea até 500 caracteres
- `multipla_escolha` — lista de opções

Resposta salva via `POST /api/respostas`. Após envio, exibe `mensagem_pos` configurada pelo criador.

Dados usados: `modulos_ativos.pergunta_personalizada` (ativa, pergunta, formato, opcoes, mensagem_pos).

---

### `Tela12Final`
**Tela de encerramento.** Contém:

1. **Ori celebrando** — fala varia por tipo de presente (relacionamento vs. pedido_surpresa)
2. **Conquistas** (se plano tipo ≥ 2 e módulo ativo):
   - Conquista padrão: "🌟 Abriu o universo"
   - Conquistas personalizadas do criador
3. **Carta final** — se `modulos_ativos.carta_final.ativa` e texto preenchido
4. **Mensagem para o criador** — textarea para o destinatário enviar mensagem via `POST /api/mensagens`
5. **Captura de e-mail** — campo para o destinatário deixar e-mail e receber o link depois via `PATCH /api/presente/{id}/email-destinatario`
6. **CTA de aquisição** — convida o destinatário a criar sua própria surpresa (`/criar`)

---

## Resumo das APIs Chamadas

| Endpoint | Método | Tela | Finalidade |
|----------|--------|------|------------|
| `/api/presente/unlock` | POST | TelaDesbloqueio | Verificar código e retornar dados completos |
| `/api/mapa-estrelas` | GET | Tela09 | Buscar imagens astronômicas da data |
| `/api/jogo/estado` | GET | Tela10 | Buscar progresso salvo do jogo |
| `/api/jogo/progresso` | PATCH | Tela10 | Salvar progresso do jogo |
| `/api/proposta/{id}` | PATCH | Tela11 | Registrar resposta à proposta |
| `/api/respostas` | POST | Tela11b / TelaDesbloqueioPage | Registrar resposta à pergunta |
| `/api/acceptance` | POST | TelaDesbloqueioPage | Registrar aceite/recusa da proposta (novo fluxo) |
| `/api/mensagens` | POST | Tela12 | Enviar mensagem do destinatário ao criador |
| `/api/presente/{id}/email-destinatario` | PATCH | Tela12 | Salvar e-mail do destinatário |

---

## Compatibilidade v1 / v2

O campo `schema_version` no banco determina como os dados são interpretados:

| Comportamento | v1 (schema_version < 2) | v2 (schema_version ≥ 2) |
|--------------|------------------------|------------------------|
| Modo destino | `modulos_ativos.modo_destino` | `signo_criador` + `signo_destinatario` presentes |
| Mapa de estrelas | `modulos_ativos.mapa_estrelas` | `addon_ceu_estelar` |
| Jogo | `modulos_ativos.flip_cards` | `addon_jogo` |
| Proposta | `modulos_ativos.proposta` ou `pergunta_personalizada` | `addon_momento_final` + tabela `propostas` |
| Carta final | `modulos_ativos.carta_final` | `addon_momento_final` |
