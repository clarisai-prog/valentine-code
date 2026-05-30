# 🎁 Mapeamento Completo — Entregáveis/Presentes do Espaço AmOri

> Fonte: código real em `valentine-nextjs/`. Versão de schema: **v2**.
> Cada entregável é um "módulo" que pode estar dentro de uma experiência (`/p/[slug]`).
> Data: 2026-05-29

---

## Visão geral do fluxo de dados

```
WIZARD (entrada)         →  DB (verdade)              →  UNLOCK API (monta pacote)  →  MAPPER (ctx)              →  TEMPLATE (telas)
WizardData (wizardtypes)    tabelas presentes + 6 aux    /api/presente/unlock          experienciaDataToContext    MvpExperience
                                                          → safePresente + arrays       / TelaDesbloqueio→ctx       (5 telas só)
```

**Dado bruto** → **persistido** → **lido no unlock** → **achatado no PresenteContext** → **consumido (ou não) pela tela**.

Arquivos-chave:
- Entrada: `lib/presente/wizardtypes.ts` (`WizardData`)
- Validação: `lib/validations.ts` (`presenteCreateSchema`, `zDiaMes`, `zDataISO`)
- Domínio: `lib/presente/types.ts` (`ExperienciaData`) · `lib/universos/universos-dados.ts` (`UNIVERSOS`)
- Persistência: `supabase/migrations/006_amori_schema.sql`
- Montagem do pacote: `app/api/presente/unlock/route.ts`
- Mappers: `lib/presente/context.tsx` (`experienciaDataToContext`, usado no preview) + mapper inline em `app/p/[slug]/_components/TelaDesbloqueioPage.tsx` (produção)
- Templates: `app/p/[slug]/_components/templates/` (`MvpExperience` + 5 telas)

---

## 1. Inventário de entregáveis/presentes existentes

| # | Entregável | Tabela DB | Gerado por | Chega ao template? |
|---|---|---|---|---|
| 1 | **Carta de abertura** | `presentes.carta_abertura_texto` | Usuário (+ IA sugestão) | ✅ `TelaCarta` |
| 2 | **Carta final** | `presentes.carta_final_texto` | Usuário | ✅ `TelaFim` |
| 3 | **Galeria de fotos** | `fotos` | Usuário (upload) | ✅ `TelaGaleria` |
| 4 | **Contador / Marco zero** | `presentes.marco_zero_data` | Usuário | ✅ `TelaContador` |
| 5 | **Tela de abertura** (universo) | `config_universo` | Usuário | ✅ `TelaAbertura` |
| 6 | **Proposta / Pergunta** | `propostas` | Usuário | ✅ `TelaFim` (parcial) |
| 7 | **Playlist** | `playlist_items` | Usuário (link/manual) | ⚠️ no ctx, **sem tela** |
| 8 | **Linha do tempo** | `linha_tempo` | **IA (Haiku)** | ⚠️ no ctx, **sem tela** |
| 9 | **Conquistas** (achievements) | `conquistas` | **IA (Haiku)** | ⚠️ no ctx, **sem tela** |
| 10 | **Flip cards** | (sem tabela própria) | Usuário | ❌ ctx fixado `[]` |
| 11 | **Mapa das estrelas / Céu estelar** | `presentes.mapa_estrelas_url` | API externa (AstronomyAPI) | ❌ ctx fixado `ativo:false` |
| 12 | **Modo destino** (signos) | `signo_criador/destinatario` | Derivado (`calcularSigno`) | ❌ ctx fixado `ativo:false` |
| 13 | **Jogo / Jornada** | `presentes.progresso_jogo` | Config por universo | ❌ ctx fixado `ativo:false` |
| 14 | **Momento final** (addon) | `mensagens_finais` | Usuário | ❌ ctx fixado `ativo:false` |

**Planos** (`lib/presente/presenteConfig.ts`): Essencial (R$47), Universo (R$79), Amor Eterno (R$97).
Add-ons: Jornada/Céu Estelar (R$19), Momento Final (R$27), Jogo (R$14–27).

---

## 2. Estrutura, entrada e saída de cada entregável

### ✅ PRONTOS (entram no template)

**1. Carta de abertura** — `TelaCarta.tsx`
- **Recebe:** `carta_abertura_texto`, `carta_abertura_assinatura` (do wizard etapa 4).
- **Entrega ao template:** `ctx.carta.{texto, assinatura}`. Fallback de assinatura → `criador.nome`.

**2. Carta final** — `TelaFim.tsx`
- **Recebe:** `carta_final_texto`, `carta_final_assinatura`.
- **Entrega:** `ctx.cartaFinal.{texto, assinatura}`. Só renderiza se `texto` não-vazio.

**3. Galeria** — `TelaGaleria.tsx`
- **Recebe:** linhas de `fotos` (`url_storage`, `tipo`, `ordem`, `legenda`).
- **Entrega:** `ctx.galeria.fotos: string[]` (só URLs — **legenda/papel/orientação são descartados** no mapper).
- Limite por plano: 5 / 10 / 12 fotos.

**4. Contador** — `TelaContador.tsx`
- **Recebe:** `marco_zero_data` (YYYY-MM-DD).
- **Entrega:** `ctx.historia.marcaZero` + microcopy do universo via `getContadorTexto(universo, 'tornamos_casal')`.

**5. Tela de abertura** — `TelaAbertura.tsx`
- **Recebe:** `config_universo.universo_principal`.
- **Entrega:** `ctx.universo.principal` → resolve `UNIVERSOS[id]` (emoji + `frases.abertura` com `{{nome}}`).

**6. Proposta** — `TelaFim.tsx` (parcial)
- **Recebe:** tabela `propostas` (`pergunta`, `label_sim/nao`, `msg_sucesso`, `resposta`).
- **Entrega:** `ctx.extras.proposta.{ativo, texto, tipo}` + callbacks `onAceitar/onRecusar`.
- ⚠️ **Gap:** os botões usam **"Sim"/"Ainda não" hardcoded** — `label_sim/label_nao`, `tipo: pergunta_personalizada`, `opcoes[]` e `msg_sucesso` **não chegam** à tela.

### ⚠️ GERADOS mas SEM TELA (chegam ao ctx, nenhum componente consome)

**7. Playlist** — `playlist_items`
- **Recebe:** `PlaylistConfig` (link único / playlist pronta / manual com `{titulo, artista, motivo}`).
- **Entrega ao ctx:** `ctx.playlist.items[]` — mas mapper **zera `urlOriginal: ''`** e descarta `motivo`, `embedUrl`, `capa`. **Nenhuma tela renderiza.**

**8. Linha do tempo** — `linha_tempo` · **gerada por IA**
- **API:** `POST /api/gerar-linha-do-tempo` → Claude `claude-3-haiku-20240307` → `[{data_marco, titulo_evento, icone}]`.
- **Entrega ao ctx:** `ctx.linhaTempo[]` (descarta `descricao`, `foto_url`). **Nenhuma tela.**

**9. Conquistas** — `conquistas` · **gerada por IA**
- **API:** `POST /api/gerar-conquistas` → Haiku → 5 achievements `{titulo_conquista, emoji}`.
- **Entrega ao ctx:** `ctx.conquistas[]`. **Nenhuma tela.**

### ❌ INCOMPLETOS (mapper força valor morto — nunca ativam)

**10. Flip cards** — `ctx.flipCards` é **fixado `[]`** no mapper de produção (`TelaDesbloqueioPage.tsx:178`). Tipo existe (`FlipCardItem`), mas nada popula.

**11. Mapa das estrelas** — `mapa_estrelas_url` é gerado e cacheado por `/api/mapa-estrelas` (AstronomyAPI + Supabase Storage), **mas** o mapper força `extras.mapaEstrelas.ativo: false` e **nenhum front faz fetch** da rota. Backend pronto, "último fio" desconectado.

**12. Modo destino (signos)** — `signo_destinatario` é persistido e o domínio prevê `extras.destino`, mas mapper força `ativo: false`.

**13. Jogo/Jornada** — config rica por universo (`UNIVERSOS[id].jogo`: personagem, cenário, coletáveis, obstáculos) + coluna `progresso_jogo`, mas `extras.jogo.ativo: false`.

**14. Momento final** — tabela `mensagens_finais` existe, addon cobrável, mas `extras.momentoFinal.ativo: false`.

---

## 3. Campos específicos por universo

Em `lib/universos/universos-dados.ts` — **12 universos**: `viagem, historias, gamer, musica, evolucao, futebol, pet, astros, anime, motores, agro, fe`.

Cada `ConfigUniverso` carrega:

| Campo | Conteúdo | Usado no template? |
|---|---|---|
| `emoji`, `nome` | Identidade | ✅ Abertura/Fim |
| `paleta` (6 cores) | background, textos, cards, botões, partículas | ❌ telas usam CSS vars `--color-*`, **não** a paleta do universo |
| `microcopys` (7) | contador, galeria, playlist, linhaDoTempo, flipCards, modoDestino, conquistas | ⚠️ só `contador` (via `getContadorTexto`) |
| `frases` (4) | abertura, carta, jogo, telaFinal | ⚠️ só `abertura` e `telaFinal` |
| `ori` | aura, capa, segura, baú[] (mascote) | ❌ não usado |
| `jogo` | personagem, cenário, coletáveis, obstáculos | ❌ não usado |

**Metadados específicos por universo (entrada)** — `WizardData.metadados_casal`: `time_futebol`, `nome_pet`, `jogo_favorito`, `anime_favorito`, `veiculo`, `artista_musical`, `lugar_viagem`, `estilo_ambiente`. **Nenhum desses chega ao template** — `ctx.universo.{personalidades, hobbies}` é fixado `[]` nos dois mappers.

---

## 4. Campos que NÃO chegam ao template (resumo crítico)

Estes são capturados/gerados/persistidos mas morrem antes da tela:

| Campo | Onde morre |
|---|---|
| `criador.nascDiaMes` | mapper → `null` |
| `universo.personalidades / hobbies` | mapper → `[]` |
| `metadados_casal.*` (time, pet, veículo…) | nunca lido pelo mapper |
| `historia.dataEntrega / momentoTipo` | mapper → `null` |
| `galeria` legenda/papel/orientação/momento/pesoEmocional | mapper só mapeia `.url` |
| `playlist` motivo/embedUrl/capa/urlOriginal | mapper zera |
| `linhaTempo.descricao`, `foto_url` | mapper descarta |
| `proposta` label_sim/nao, opcoes, tipo personalizado, msg_sucesso | `TelaFim` ignora |
| `flipCards` | mapper → `[]` |
| `extras.destino / mapaEstrelas / jogo / momentoFinal` | mapper → `ativo:false` |
| `paleta`, `ori`, `jogo`, maioria dos `microcopys`/`frases` por universo | nenhuma tela lê |

---

## 5. Estado: pronto vs incompleto

### ✅ Pronto ponta-a-ponta
- Wizard de entrada (6 etapas, `WizardData` v2 + migração v1→v2).
- Persistência: tabela `presentes` + 6 auxiliares (`fotos`, `playlist_items`, `linha_tempo`, `conquistas`, `propostas`, `respostas_pergunta`, `mensagens_finais`).
- `/api/presente/unlock`: autentica código, ativa primeiro acesso, dispara email, monta o pacote completo (presente + 6 arrays).
- Geração por IA: linha do tempo e conquistas (Haiku) funcionando.
- Backend do mapa das estrelas (AstronomyAPI + Storage + cache + rate limit).
- **5 telas** renderizando: Abertura, Carta, Galeria, Contador, Fim.

### ⚠️ Parcial
- **Proposta**: lógica existe, mas template não usa labels/opções customizadas.
- **Roteamento por universo**: `TemplateRouter` é stub — **sempre** retorna `MvpExperience`; o comentário diz "V2: roteamento por universo.principal com skins específicas". Hoje todos os 12 universos renderizam a mesma experiência genérica.

### ❌ Incompleto (existe dado/backend, falta a tela)
- **Playlist, Linha do tempo, Conquistas**: chegam ao ctx, **sem componente** que renderize.
- **Flip cards, Mapa das estrelas, Modo destino, Jogo, Momento final**: forçados a inativos no mapper.
- **Duplicação de mappers**: há **dois** caminhos de montagem do ctx — `experienciaDataToContext` (`context.tsx`, usado pelo preview) e o mapper inline em `TelaDesbloqueioPage.tsx` (produção). Ambos descartam campos, mas de formas ligeiramente diferentes — risco de divergência.

---

## Conclusão do arquiteto

O projeto tem um **domínio rico e bem modelado** (14 entregáveis, 12 universos, schema v2 completo) e o **pipeline de dados de entrada/persistência/geração está pronto**. O gargalo está na **camada de apresentação**: o template é um MVP de 5 telas que consome ~12 dos ~50 campos disponíveis. A maior parte do trabalho restante não é capturar ou gerar dados — é **construir as telas e ligar os mappers** para os 8 entregáveis que já existem no banco mas não têm renderização.

**Prioridades sugeridas** (maior valor já-pago/destravado primeiro):
1. Conectar **Playlist, Linha do tempo, Conquistas** (dados já existem, só falta tela).
2. Ligar o **Mapa das estrelas** (backend 100% pronto, falta fetch + render).
3. Implementar **roteamento por universo** no `TemplateRouter` (skins).
4. Unificar os **dois mappers** num só para eliminar divergência.
