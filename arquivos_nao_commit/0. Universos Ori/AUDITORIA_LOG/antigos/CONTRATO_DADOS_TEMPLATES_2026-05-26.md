# Contrato de Dados dos Templates
**Data:** 2026-05-26
**Escopo:** Mapeamento completo banco → getPresente → page → provider → template
**Objetivo:** Definir exatamente quais dados chegam nos templates antes de implementá-los

---

## 1. `ExperienciaData` — Campo a Campo

Definido em `lib/presente/types.ts`.

### Campos de nível 1

| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `criador` | `{ nome: string }` | ✅ | `{ nome: 'Ana' }` |
| `destinatario` | `{ nome: string; apelido?: string \| null }` | ✅ | `{ nome: 'Bruno', apelido: 'Bru' }` |
| `universo` | `{ principal: string }` | ✅ | `{ principal: 'viagem' }` |
| `historia` | object | ✅ | ver abaixo |
| `carta` | `{ texto: string }` | ✅ | `{ texto: 'Bruno, ...' }` |
| `cartaFinal` | `{ texto: string; assinatura: string }` | ✅ | `{ texto: '...', assinatura: '— Ana' }` |
| `galeria` | `{ fotos: FotoItem[] }` | ✅ | `{ fotos: [] }` |
| `playlist` | `{ items: PlaylistItem[] }` | ✅ | `{ items: [] }` |
| `flipCards` | `FlipCardItem[]` | ✅ | `[{ frente: '...', verso: '...' }]` |
| `linhaTempo` | `LinhaTempoItem[]` | ✅ | ver abaixo |
| `conquistas` | `ConquistaItem[]` | ✅ | ver abaixo |
| `extras` | object | ✅ | ver abaixo |
| `meta` | `{ hash: string }` | ✅ | `{ hash: 'abc123def456' }` |

### `historia`
| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `marcaZero` | `string` | ✅ | `'2022-02-14'` |
| `cidade` | `string` | ✅ | `'Lisboa'` |
| `comoConheceram` | `string` | ✅ | `'Nos conhecemos numa viagem...'` |
| `periodo` | `string \| undefined` | ❌ opcional | `'2 anos'` |

### `FotoItem` (item de `galeria.fotos[]`)
| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `url` | `string` | ✅ | `'https://...'` |
| `orientacao` | `'vertical' \| 'horizontal' \| 'quadrado'` | ✅ | `'vertical'` |
| `papel` | `'hero' \| 'destaque' \| 'galeria' \| 'polaroid' \| 'fundo'` | ✅ | `'galeria'` |
| `momento` | `'primeiro_encontro' \| 'cotidiano' \| 'viagem' \| 'especial' \| 'familia' \| 'conquista'` | ✅ | `'viagem'` |
| `pesoEmocional` | `1 \| 2 \| 3` | ✅ | `2` |
| `legenda` | `string \| null \| undefined` | ❌ opcional | `'Aquele primeiro dia'` |

### `PlaylistItem` (item de `playlist.items[]`)
| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `titulo` | `string` | ✅ | `'Yellow'` |
| `artista` | `string` | ✅ | `'Coldplay'` |
| `motivo` | `string` | ✅ | `'Tocava quando nos conhecemos'` |
| `embedUrl` | `string \| undefined` | ❌ opcional | `'https://open.spotify.com/...'` |
| `capa` | `string \| undefined` | ❌ opcional | `'https://...'` |

### `LinhaTempoItem` (item de `linhaTempo[]`)
| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `titulo` | `string` | ✅ | `'O dia que tudo começou'` |
| `data` | `string` (ISO `AAAA-MM-DD`) | ✅ | `'2022-02-14'` |
| `descricao` | `string` | ✅ | `'Lisboa, plataforma 3'` |
| `icone` | `string \| undefined` | ❌ opcional | `'✈️'` |

### `ConquistaItem` (item de `conquistas[]`)
| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `titulo` | `string` | ✅ | `'🌍 Primeiros aventureiros'` |
| `descricao` | `string` | ✅ | `'Nossa primeira viagem juntos'` |
| `icone` | `string \| undefined` | ❌ opcional | `'🏆'` |

### `FlipCardItem` (item de `flipCards[]`)
| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `frente` | `string` | ✅ | `'✈️ Como tudo começou'` |
| `verso` | `string` | ✅ | `'Uma estação de trem...'` |

### `extras`
| Campo | Tipo | Obrigatório | Exemplo |
|---|---|---|---|
| `extras.destino.ativo` | `boolean` | ✅ | `true` |
| `extras.destino.signoCriador` | `string` | ✅ | `'Sagitário'` |
| `extras.destino.signoDestinatario` | `string` | ✅ | `'Áries'` |
| `extras.mapaEstrelas.ativo` | `boolean` | ✅ | `true` |
| `extras.mapaEstrelas.data` | `string` | ✅ | `'2022-02-14'` |
| `extras.jogo.ativo` | `boolean` | ✅ | `false` |
| `extras.proposta.ativo` | `boolean` | ✅ | `true` |
| `extras.proposta.texto` | `string` | ✅ | `'Você topa continuar...'` |
| `extras.proposta.tipo` | `'sim_nao' \| 'pergunta_personalizada'` | ✅ | `'sim_nao'` |
| `extras.proposta.labelSim` | `string \| undefined` | ❌ opcional | `'Claro que sim! ❤️'` |
| `extras.proposta.labelNao` | `string \| undefined` | ❌ opcional | `'Deixa eu pensar...'` |
| `extras.proposta.opcoes` | `string[] \| undefined` | ❌ opcional | `['Opção A', 'Opção B']` |

---

## 2. `mockExperiencia` — Objeto Completo

```ts
// lib/presente/mock.ts
export const mockExperiencia: ExperienciaData = {
  criador:      { nome: 'Ana' },
  destinatario: { nome: 'Bruno', apelido: 'Bru' },
  universo:     { principal: 'romantico' },   // ⚠️ BUG: 'romantico' não é UniversoId válido!
  historia: {
    marcaZero:      '2022-02-14',
    cidade:         'Lisboa',
    comoConheceram: 'Nos conhecemos numa viagem, por acaso, numa estação de trem.',
    periodo:        '2 anos',
  },
  carta:     { texto: 'Bruno,\n\nNão sei exatamente quando você virou...' },
  cartaFinal:{ texto: 'E assim chegamos ao final desta experiência...', assinatura: '— Ana' },
  galeria:   { fotos: [] },      // ⚠️ Array vazio — sem FotoItem com todos os campos
  playlist:  { items: [] },      // ⚠️ Array vazio — sem PlaylistItem com todos os campos
  flipCards: [
    { frente: '✈️ Como tudo começou', verso: 'Uma estação de trem, uma mala perdida e uma pergunta.' },
  ],
  linhaTempo: [
    { titulo: 'O dia que tudo começou', data: '2022-02-14', descricao: 'Lisboa, plataforma 3', icone: '✈️' },
  ],
  conquistas: [
    { titulo: '🌍 Primeiros aventureiros', descricao: 'Nossa primeira viagem juntos' },
  ],
  extras: {
    destino:      { ativo: true, signoCriador: 'Sagitário', signoDestinatario: 'Áries' },
    mapaEstrelas: { ativo: true, data: '2022-02-14' },
    jogo:         { ativo: false },
    proposta: {
      ativo:    true,
      texto:    'Você topa continuar escrevendo essa história comigo?',
      tipo:     'sim_nao',
      labelSim: 'Claro que sim! ❤️',
      labelNao: 'Deixa eu pensar...',
    },
  },
  meta: { hash: 'mock-hash-001' },
}
```

### Problemas do mock atual

| # | Problema | Impacto |
|---|---|---|
| 1 | `universo.principal: 'romantico'` não é `UniversoId` válido | `getUniverso()` retorna `null`, `UniversoProvider` cai no fallback `viagem` |
| 2 | `galeria.fotos: []` — sem FotoItem com `orientacao`, `papel`, `momento`, `pesoEmocional` | Templates de galeria não testam layout real |
| 3 | `playlist.items: []` — sem PlaylistItem com `motivo`, `embedUrl`, `capa` | Templates de playlist não testam campos opcionais |
| 4 | `carta` sem `assinatura` | ExperienciaData.carta só tem `texto` — a assinatura da carta de abertura não existe no tipo |

---

## 3. WizardData → ExperienciaData: O Que Se Perde

### Campos mapeados (chegam ao ExperienciaData)

| WizardData | ExperienciaData |
|---|---|
| `nome_criador` | `criador.nome` |
| `nome_destinatario` | `destinatario.nome` |
| `apelido_destinatario` | `destinatario.apelido` |
| `config_universo.universo_principal` | `universo.principal` |
| `marco_zero_data` | `historia.marcaZero` |
| `cidade_encontro` | `historia.cidade` |
| `como_conheceram` | `historia.comoConheceram` |
| `carta_abertura_texto` | `carta.texto` |
| `carta_final_texto` | `cartaFinal.texto` |
| `carta_final_assinatura` | `cartaFinal.assinatura` |
| `signo_criador` | `extras.destino.signoCriador` |
| `signo_destinatario` | `extras.destino.signoDestinatario` |
| `addon_ceu_estelar` | `extras.mapaEstrelas.ativo` |
| `addon_momento_final` | `extras.proposta.ativo` |
| `momento_final_pergunta` | `extras.proposta.texto` |
| `momento_final_label_sim` | `extras.proposta.labelSim` |
| `momento_final_label_nao` | `extras.proposta.labelNao` |
| fotos via tabela `fotos` | `galeria.fotos[]` |
| playlist via tabela `playlist_items` | `playlist.items[]` |
| `linha_tempo` (tabela) | `linhaTempo[]` |
| `conquistas` (tabela) | `conquistas[]` |
| `flip_cards_gerados` (coluna JSON) | `flipCards[]` |

### Campos PERDIDOS — existem no WizardData/banco mas NÃO chegam ao ExperienciaData

| Campo no WizardData / Banco | Por que existe | Impacto de não mapear |
|---|---|---|
| `nasc_criador` (MM-DD) | Data de nascimento do criador | `useAstrologia` não funciona no template |
| `nasc_destinatario` (MM-DD) | Data de nascimento do destinatário | idem |
| `data_entrega` | Data de entrega do presente | não disponível no template |
| `momento_tipo` | pedido_especial / comemorar_data / outro | contexto emocional da abertura perdido |
| `momento_subtipo` | subtipo do momento (namoro, aniversário, etc.) | idem |
| `momento_outro_texto` | texto livre se momento = 'outro' | idem |
| `carta_abertura_assinatura` | assinatura da carta de abertura | **BUG**: `ExperienciaData.carta` só tem `texto`, não tem `assinatura` |
| `config_universo.universos_secundarios` | universos secundários do casal | personalização extra perdida |
| `metadados_casal.personalidades` | lista de personalidades | **não mapeia para ExperienciaData.universo** |
| `metadados_casal.hobbies` | lista de hobbies | idem |
| `metadados_casal.time_futebol` | time — universo futebol | template futebol não recebe dado específico |
| `metadados_casal.nome_pet` | nome do pet — universo pet | template pet não recebe dado específico |
| `metadados_casal.jogo_favorito` | jogo — universo gamer | template gamer não recebe dado específico |
| `metadados_casal.anime_favorito` | anime — universo anime | template anime não recebe dado específico |
| `metadados_casal.veiculo` | veículo — universo motores | template motores não recebe dado específico |
| `metadados_casal.artista_musical` | artista — universo musica | template musica não recebe dado específico |
| `metadados_casal.lugar_viagem` | lugar — universo viagem | template viagem não recebe dado específico |
| `plano_tipo` (1/2/3) | plano do presente | não disponível para limitar features no template |
| `layout_galeria` ('cartoes' / 'stories') | layout escolhido para fotos | template não sabe qual layout renderizar |
| `mapa_estrelas_url` | URL da imagem do céu estelar | `extras.mapaEstrelas` tem só `ativo` e `data`, não a URL |
| `progresso_jogo` | progresso do mini-game | estado do jogo não disponível |
| `data_especial`, `data_especial_tipo`, `data_especial_motivo` | data especial personalizada | perdida |
| `titulo_presente`, `frase_especial` | título e frase personalizados | perdidos |
| `propostas.msg_sucesso` | mensagem após aceitar proposta | templates de proposta não têm acesso |

---

## 4. `presenteRepository.ts` — Análise

### Função de leitura com relações

```ts
// getPresenteByHashWithRelations — une 7 tabelas
.from('presentes')
.select('*, fotos(*), playlist_items(*), linha_tempo(*), conquistas(*), propostas(*), respostas_pergunta(*), mensagens_finais(*)')
```

**Tabelas unidas:**
- `presentes` — dados principais
- `fotos` — fotos da galeria
- `playlist_items` — itens de playlist (dados em campo JSON `config`)
- `linha_tempo` — marcos da linha do tempo
- `conquistas` — conquistas do casal
- `propostas` — proposta/pergunta final
- `respostas_pergunta` — resposta do destinatário
- `mensagens_finais` — mensagem final enviada

**Tipo retornado:** `PresenteWithRelations` — dados crus do banco, sem conversão.

### ⚠️ CRÍTICO: NÃO EXISTE função `PresenteDoc/PresenteWithRelations → ExperienciaData`

Confirmado por grep: **zero** ocorrências de `presenteDocToExperienciaData`, `toExperienciaData` ou qualquer função de conversão no codebase inteiro. O `ExperienciaData` é um schema v2 definido mas **sem builder** que o popule a partir do banco.

---

## 5. `getPresente.ts` — Análise

```ts
// Retorna PresenteDoc (= PresenteRow + 7 tabelas), NÃO ExperienciaData
export function getPresente(hash: string): Promise<PresenteDoc | null>
```

- Usa `unstable_cache` com `revalidate: 300` (5 min) e tag `cacheTags.presente(hash)`
- Busca por `link_hash`
- Retorna `PresenteDoc | null` — dados crus do banco

**Nota:** `app/p/[slug]/page.tsx` NÃO usa esta função. Tem sua própria query inline.

---

## 6. `app/p/[slug]/page.tsx` — Análise Completa

```ts
// Query PRÓPRIA — ignora getPresente.ts e seu cache
async function getPresenteByHash(hash: string) {
  const db = supabaseAdmin()
  const { data } = await db
    .from('presentes')
    .select('id, nome_criador, nome_destinatario, config_universo, status_ativo, expira_em')
    .eq('link_hash', hash)
    .single()
  return data
}

export default async function ExperiencePage({ params }: Props) {
  const { slug } = await params
  if (!/^[a-z0-9]{12}$/.test(slug)) notFound()

  const presente = await getPresenteByHash(slug)
  if (!presente) notFound()

  return <TelaDesbloqueioPage linkHash={slug} teaser={presente} />
}
```

**O que a página recebe:** `params: Promise<{ slug: string }>` — o hash da URL

**O que passa para `TelaDesbloqueioPage`:**
```ts
{
  linkHash: string         // o hash da URL (slug)
  teaser: {
    id: string
    nome_criador: string
    nome_destinatario: string
    config_universo: Json  // { universo_principal, universos_secundarios }
    status_ativo: boolean
    expira_em: string | null
  }
}
```

**Gaps críticos:**
1. **Não usa `getPresente.ts`** — função com cache de 5 min ignorada; usa query direta sem cache
2. **Não usa `UniversoProvider`** — CSS vars do universo não são aplicadas
3. **`TelaDesbloqueioPage` é um stub** — retorna `null`; o unlock e carregamento da experiência completa não existe
4. **Após unlock, não há fluxo definido** para buscar `PresenteDoc` completo e convertê-lo para os templates

---

## 7. `context.tsx` (stub atual) — Análise de Gaps

### Campos em `PresenteContext` mas AUSENTES de `ExperienciaData`

| Campo em `PresenteContext` | Valor gerado | Observação |
|---|---|---|
| `criador.nascDiaMes` | sempre `null` | não existe em `ExperienciaData` |
| `historia.dataEntrega` | sempre `null` | não existe em `ExperienciaData` |
| `historia.momentoTipo` | sempre `null` | não existe em `ExperienciaData` |
| `universo.personalidades` | sempre `[]` | não mapeado de `ExperienciaData` |
| `universo.hobbies` | sempre `[]` | não mapeado de `ExperienciaData` |
| `playlist.items[].urlOriginal` | sempre `''` | não existe em `ExperienciaData.PlaylistItem` |
| `extras.momentoFinal` | sempre `{ ativo: false }` | não existe em `ExperienciaData` |
| `meta.versao` | sempre `'v2'` | não existe em `ExperienciaData` |
| `meta.criadoEm` | `new Date().toISOString()` (hora da conversão!) | não existe em `ExperienciaData` |

### Campos em `ExperienciaData` PERDIDOS na conversão para `PresenteContext`

| Campo em `ExperienciaData` | O que acontece |
|---|---|
| `galeria.fotos[].orientacao` | descartado — `PresenteContext.galeria.fotos` é `string[]` (só URL) |
| `galeria.fotos[].papel` | descartado |
| `galeria.fotos[].momento` | descartado |
| `galeria.fotos[].pesoEmocional` | descartado |
| `galeria.fotos[].legenda` | descartado |
| `playlist.items[].motivo` | descartado |
| `playlist.items[].embedUrl` | descartado |
| `playlist.items[].capa` | descartado |
| `linhaTempo[].descricao` | **descartado** — `PresenteContext.linhaTempo` não tem `descricao` |
| `historia.periodo` | descartado |
| `extras.proposta.labelSim` | descartado — `PresenteContext.extras.proposta` não tem `labelSim` |
| `extras.proposta.labelNao` | descartado |
| `extras.proposta.opcoes` | descartado |

---

## Respostas Finais

### A. ExperienciaData → PresenteContext: campos que se perdem

```
galeria.fotos[]:  orientacao, papel, momento, pesoEmocional, legenda
playlist.items[]: motivo, embedUrl, capa
linhaTempo[]:     descricao
historia:         periodo
extras.proposta:  labelSim, labelNao, opcoes
```

### B. Campos opcionais que podem ser `undefined` em runtime

O template precisa tratar `undefined`/`null` para:

| Campo | Condição |
|---|---|
| `destinatario.apelido` | `null` se não informado |
| `historia.periodo` | `undefined` — campo opcional |
| `galeria.fotos[].legenda` | `string \| null \| undefined` por item |
| `galeria.fotos[]` (array) | pode ser vazio `[]` |
| `playlist.items[]` | pode ser vazio `[]` |
| `playlist.items[].embedUrl` | `undefined` por item |
| `playlist.items[].capa` | `undefined` por item |
| `linhaTempo[]` | pode ser vazio `[]` |
| `linhaTempo[].icone` | `undefined` por item |
| `conquistas[]` | pode ser vazio `[]` |
| `conquistas[].icone` | `undefined` por item |
| `flipCards[]` | pode ser vazio `[]` |
| `extras.destino.ativo` | `false` → não renderizar seção |
| `extras.mapaEstrelas.ativo` | `false` → não renderizar seção |
| `extras.jogo.ativo` | `false` → não renderizar seção |
| `extras.proposta.ativo` | `false` → não renderizar seção |
| `extras.proposta.labelSim` | `undefined` → usar fallback 'Sim' |
| `extras.proposta.labelNao` | `undefined` → usar fallback 'Não' |
| `extras.proposta.opcoes` | `undefined` → só relevante se tipo = 'pergunta_personalizada' |

### C. Fluxo completo de dados: banco → template

**Estado atual (incompleto):**

```
Banco (presentes + 7 tabelas)
  ↓
getPresenteByHash() — query inline em app/p/[slug]/page.tsx
  ↓ retorna: { id, nome_criador, nome_destinatario, config_universo, status_ativo, expira_em }
  ↓ (só 6 campos — sem fotos, playlist, carta, etc.)
TelaDesbloqueioPage (stub — retorna null)
  → PARA AQUI ❌
```

**Fluxo correto esperado (a implementar):**

```
URL /p/[hash]
  ↓
app/p/[slug]/page.tsx
  ↓ chama getPresente(hash) — com unstable_cache 5min
  ↓ retorna PresenteDoc (presentes + 7 tabelas)
  ↓
TelaDesbloqueioPage recebe PresenteDoc
  ↓ verifica status_ativo, expira_em
  ↓ mostra tela de desbloqueio com codigo_protecao
  ↓ após código correto →
  ↓
[FUNÇÃO FALTANTE] presenteDocToExperienciaData(doc: PresenteDoc): ExperienciaData
  ↓
experienciaDataToContext(data: ExperienciaData): PresenteContext
  ↓
<UniversoProvider universoId={ctx.universo.principal}>
  ↓ injeta CSS vars: --color-bg, --color-text-primary, etc.
  ↓
<TemplateRouter ctx={ctx} callbacks={callbacks} />
  ↓ switch(ctx.universo.principal)
  ↓
<TemplateViagem /> | <TemplateGamer /> | ... (12 templates)
```

### D. `UniversoProvider` em `app/p/[slug]`?

**Não está sendo usado.** A página atual passa apenas o teaser para o stub `TelaDesbloqueioPage`.

Para que as CSS vars do universo (`--color-bg`, `--color-text-primary`, etc.) sejam aplicadas, o `UniversoProvider` precisa envolver o template **após o desbloqueio**, quando o `universo.principal` já é conhecido:

```tsx
// Onde inserir — dentro de TelaDesbloqueioPage, após unlock:
<UniversoProvider universoId={ctx.universo.principal}>
  <TemplateRouter ctx={ctx} callbacks={callbacks} />
</UniversoProvider>
```

Não faz sentido colocar no `page.tsx` porque o universo só é relevante após o desbloqueio. O `teaser` já tem `config_universo` disponível se quiser aplicar o tema mesmo na tela de unlock.

### E. Dados que o destinatário NÃO deve ver

Em `PresenteDoc` (o que o banco retorna), os seguintes campos chegam na query mas **NÃO devem ser expostos ao client** após o desbloqueio:

| Campo | Por quê não expor |
|---|---|
| `usuario_id` | UUID do criador — dado interno |
| `codigo_protecao` | Código de desbloqueio — após uso, não deve ser re-enviado |
| `email_destinatario` | E-mail privado da pessoa |
| `plano_tipo` | Tier de negócio — não relevante para o destinatário |
| `status_pagamento` | Informação financeira interna |
| `expira_em` | Data de expiração — risco de gamification do acesso |
| `primeiro_acesso_em` | Metadata interna de analytics |
| `ultimo_aviso_aniversario_em` | Metadata interna de crons |
| `progresso_jogo` | Pode ser exposto, mas é estado interno do jogo |
| `pagamentos_presentes` | Toda a tabela de pagamentos — nunca deve ir ao client |

**`ExperienciaData` já protege a maioria** — o tipo v2 não inclui `usuario_id`, `codigo_protecao`, `email_destinatario`, `plano_tipo`, `status_pagamento`. A função `presenteDocToExperienciaData` (a ser criada) deve ser a única responsável por esse filtro.

O campo `meta.hash` em `ExperienciaData` (e `PresenteContext`) é o hash da URL — seguro de expor pois o destinatário já tem na URL do browser.

---

## Resumo de Itens a Implementar (em ordem de dependência)

```
1. [BLOQUEANTE] Criar presenteDocToExperienciaData() em lib/presente/getPresente.ts
   → converte PresenteDoc → ExperienciaData
   → é onde filtra campos sensíveis

2. [BLOQUEANTE] Implementar TelaDesbloqueioPage real
   → valida codigo_protecao via API
   → após unlock: chama getPresente() → presenteDocToExperienciaData() → experienciaDataToContext()
   → envolve com UniversoProvider + TemplateRouter

3. [RECOMENDADO] Atualizar app/p/[slug]/page.tsx para usar getPresente() com cache
   → remover query inline duplicada

4. [RECOMENDADO] Corrigir ExperienciaData para incluir campos perdidos:
   → carta.assinatura (assinatura da carta de abertura)
   → universo.metadados (nome_pet, time_futebol, etc.)
   → historia.dataEntrega, historia.momentoTipo
   → extras.mapaEstrelas.url
   → galeria.layoutTipo ('cartoes' | 'stories')

5. [RECOMENDADO] Corrigir PresenteContext para incluir campos perdidos:
   → linhaTempo[].descricao
   → extras.proposta.labelSim, labelNao, opcoes
   → galeria.fotos[] como FotoItem[] (não apenas string[])

6. [BUG] Corrigir mock.ts: universo.principal 'romantico' → 'viagem' (ou outro ID válido)

7. [RECOMENDADO] Atualizar mock com fotos e playlist preenchidas (não arrays vazios)
```
