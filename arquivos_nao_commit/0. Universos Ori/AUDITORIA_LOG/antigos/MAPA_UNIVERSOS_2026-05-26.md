# Mapa Completo — Universos
**Data:** 2026-05-26
**Escopo:** `valentine-nextjs` — varredura completa antes da implementação dos templates da experiência
**Objetivo:** Mapear tudo que existe sobre universos antes de implementar `components/presente/templateRouter.tsx` e os 12 templates

---

## 1. IDs de Universos — Lista Completa

**Tipo:** `UniversoId` (union literal) — definido em `lib/universos/index.ts`

| ID | Emoji | Nome |
|---|---|---|
| `viagem` | ✈️ | Viagem & Aventuras |
| `historias` | 🎬 | Histórias |
| `gamer` | 🎮 | Gamer |
| `musica` | 🎵 | Música |
| `evolucao` | 💪 | Evolução & Corpo |
| `futebol` | ⚽ | Futebol & Torcida |
| `pet` | 🐾 | Pet & Lar |
| `astros` | 🔮 | Astros & Energia |
| `anime` | 🍥 | Anime & Fantasia |
| `motores` | 🏎️ | Motores & Estrada |
| `agro` | 🌾 | Agro & Sertanejo |
| `fe` | 🤍 | Fé & Propósito |

**Total: 12 universos**

**Exportação de array disponível:**
```ts
export const UNIVERSO_IDS = Object.keys(UNIVERSOS) as UniversoId[]
```

---

## 2. Tipo `ConfigUniverso` — Todos os Campos

Definido em `lib/universos/index.ts`:

```ts
type ConfigUniverso = {
  id: UniversoId
  emoji: string
  nome: string

  paleta: {
    background: string        // hex — cor de fundo da tela inteira
    textoPrincipal: string    // hex
    textoSecundario: string   // hex — destaque/acento
    cards: string             // hex — fundo de cards
    botoes: string            // hex — CTA/interativos
    particulas: string        // ⚠️ TEXTO DESCRITIVO, não código
                              // ex: "estrelas e faíscas douradas"
  }

  microcopys: {
    contador: string          // ex: "Rota percorrida juntos"
    galeria: string
    playlist: string
    linhaDoTempo: string
    flipCards: string
    modoDestino: string
    conquistas: string
  }

  ori: {
    aura: string              // ⚠️ TEXTO DESCRITIVO — ex: "Luz de farol de avião"
    capa: string              // ⚠️ TEXTO DESCRITIVO
    segura: string            // ⚠️ TEXTO DESCRITIVO
    bau: string[]             // ⚠️ TEXTO DESCRITIVO — lista de itens
  }

  frases: {
    abertura: string          // frase exibida na tela de abertura
    carta: string             // frase antes da carta
    jogo: string              // frase no mini-game
    telaFinal: string         // frase na tela final
  }

  jogo: {
    personagem: string        // ⚠️ TEXTO DESCRITIVO
    cenario: string[]         // ⚠️ TEXTO DESCRITIVO — 3 fases
    coletaveis: string[]
    obstaculos: string[]
  }
}
```

---

## 3. Paletas por Universo — Referência Visual Completa

| Universo | `background` | `textoPrincipal` | `textoSecundario` | `cards` | `botoes` |
|---|---|---|---|---|---|
| viagem | `#0D2E4C` | `#F5EDD6` | `#F4C56A` | `#1B4F72` | `#2E9E94` |
| historias | `#2A0808` | `#FDF8F5` | `#D4AF37` | `#4A0E0E` | `#FFD700` |
| gamer | `#1A0A2E` | `#F0F0FF` | `#39FF14` | `#2D1B69` | `#0080FF` |
| musica | `#1C1040` | `#FFFFFF` | `#FFE135` | `#2D1B53` | `#FF3D9A` |
| evolucao | `#111111` | `#F5F5F5` | `#FF6B2B` | `#222222` | `#FF4500` |
| futebol | `#0A2E1A` | `#FFFFFF` | `#FFD700` | `#1A4D2E` | `#FFD700` |
| pet | `#3D1F0A` | `#FEF5E7` | `#E07B3B` | `#6B3220` | `#F5A623` |
| astros | `#0B0B2D` | `#C8C0FF` | `#F4C56A` | `#1A1050` | `#7C3AED` |
| anime | `#0D1B3E` | `#F0F8FF` | `#FF9EBC` | `#1A2F6B` | `#FF4D8E` |
| motores | `#0A0A0A` | `#F5F5F5` | `#FF1C1C` | `#1F1F1F` | `#CC0000` |
| agro | `#3B1F0A` | `#F5E6C8` | `#D4A017` | `#5C2E0E` | `#E07B3B` |
| fe | `#0B1E3D` | `#FFFFFF` | `#F4C56A` | `#162D5B` | `#D4AF37` |

---

## 4. Microcopys por Universo

| Universo | Contador | Galeria | Playlist | Linha do Tempo | Flip Cards | Modo Destino | Conquistas |
|---|---|---|---|---|---|---|---|
| viagem | Rota percorrida juntos | Cartões postais | Trilha da viagem | Mapa da nossa jornada | Postais do coração | Destino em comum | Carimbos de memória |
| historias | Duração da nossa história | Cenas de película | Trilha sonora original | Roteiro da nossa história | Cenas secretas | Nota da crítica especializada | Prêmios de bilheteria |
| gamer | Tempo de campanha | Cards de conquista | Trilha sonora épica | Fases desbloqueadas | Itens raros | Barra de sinergia | Achievements |
| musica | Beat da nossa história | Capas de álbum | Nossa playlist | Faixas da nossa história | Notas escondidas | Harmonia do casal | Discos desbloqueados |
| evolucao | Tempo de evolução | Cards de conquista | Playlist do treino | Progresso do casal | Séries do amor | Performance emocional | Metas batidas |
| futebol | Placar do nosso tempo | Cards de álbum | Hino do casal | Melhores lances | Cartões de memória | Placar da sintonia | Troféus do time |
| pet | Tempo de família | Retratos de família | Sons de casa | Memórias com patinhas | Memórias guardadas | Família em sintonia | Memórias da família |
| astros | Órbitas completadas | Cartões astrais | Frequências do universo | Constelação de marcos | Cartas celestiais | Sintonia astral | Estrelas conquistadas |
| anime | Temporadas juntos | Frames do episódio | Opening do nosso anime | Arcos da nossa história | Cenas do nosso anime | Compatibilidade do destino | Arcos completados |
| motores | Quilômetros rodados | Fotos da estrada | Trilha da estrada | Paradas da nossa rota | Mensagens do painel | Sintonia na estrada | Troféus de pista |
| agro | Tempo de parceria | Retratos do campo | Modão do casal | Colheitas do nosso amor | Cartas do campo | Parceria no campo | Medalhas do campo |
| fe | Tempo de graça | Retratos de gratidão | Louvores do casal | Marcos da nossa fé | Palavras guardadas | União abençoada | Graças alcançadas |

---

## 5. Frases por Universo

| Universo | Abertura | Carta | Jogo | Tela Final |
|---|---|---|---|---|
| viagem | Apertem os cintos. A história de vocês vai pousar agora. | Essa mensagem viajou pelo tempo e espaço até chegar em você. | Próxima parada: a memória mais bonita de vocês. | Essa foi só mais uma parada. A jornada de vocês não tem destino final. |
| historias | Prepare a pipoca. O filme de vocês vai começar. | Essa cena não estava no roteiro. Foi escrita só para você. | Ação! Abra a próxima cena. | O filme de vocês ainda tem muitas continuações pela frente. |
| gamer | Missão iniciada. Prepare-se para desbloquear o melhor capítulo de vocês. | Item raro encontrado. Leia com cuidado — foi craftado especialmente para você. | Nível carregado. Mostrem que vocês são a dupla invencível. | Missão cumprida. Mas o jogo de vocês ainda tem muitas fases pela frente. |
| musica | Essa playlist foi feita especialmente para você. Aperta o play. | Esse verso foi composto na quietude de quem ama de verdade. | Próxima faixa: desbloqueie e deixa tocar. | A música de vocês ainda tem muitos compassos para escrever juntos. |
| evolucao | Aquece o coração. O treino mais importante de vocês vai começar. | Isso não é PR de academia. É o PR do amor de vocês. | Mais uma série. Prove que essa dupla não desiste. | Relacionamento é como treino: fica melhor a cada dia que você aparece. |
| futebol | O estádio está cheio. E essa partida é só de vocês dois. | Esse bilhete não precisa de ingresso — mas vale mais do que qualquer jogo. | Pra fazer gol, precisa de parceria. Vocês têm isso de sobra. | Campeonato em andamento. Vocês são a dupla que vai longe. |
| pet | Bem-vindo ao lar mais especial do universo. O de vocês. | Esse bilhete tem cheiro de casa e gosto de amor de verdade. | Cada pata é uma lembrança. Abra a próxima com carinho. | Um lar se faz assim: um dia, uma memória, um latido de cada vez. |
| astros | As estrelas guardaram esse momento especialmente para você. | Isso foi escrito antes de vocês se conhecerem. O universo sabia. | Siga as constelações. Cada estrela é uma memória de vocês. | Certas histórias são escritas no céu. A de vocês é uma delas. |
| anime | Episódio especial: essa temporada foi feita só para você. | Essa é a cena que os fãs guardam para sempre. | Próximo arco desbloqueado. Vocês são os protagonistas. | Toda grande história tem uma cena assim. Essa foi a de vocês. |
| motores | Motor ligado. Próxima parada: a história de vocês. | Essa mensagem viajou na velocidade do coração. | Acelerou? Cada curva revela uma memória nova de vocês. | A estrada de vocês ainda tem muito asfalto pela frente. |
| agro | O sol tá baixando. E essa história merece ser contada com o pé na terra. | Isso saiu do coração, igual modão que fica na cabeça pra sempre. | Laço certo. Cada memória que você colher é sua. | Amor raiz é assim: cresce devagar, mas nunca arranca. |
| fe | Que bênção estar aqui. O que foi guardado para você agora pode ser aberto. | Algumas palavras só saem quando o coração está cheio de gratidão. | Cada bênção revelada foi colocada aqui com propósito. | Essa história tem a marca de quem cuida. E sempre vai ter. |

---

## 6. `getUniverso()` — Função de Lookup

```ts
// lib/universos/index.ts
export function getUniverso(id: string): ConfigUniverso | null {
  return UNIVERSOS[id as UniversoId] ?? null
}
```

- Parâmetro: `string` (aceita qualquer string, faz cast interno)
- Retorno: `ConfigUniverso | null` — nunca lança exceção
- Fallback: `null` (não é `undefined`)

---

## 7. `lib/universos/astrologia.ts`

```ts
export interface InfoSigno {
  nome: string   // ex: "Áries"
  emoji: string  // ex: "♈"
}

// Parâmetro: "MM-DD" (ex: "03-21")
export function calcularSigno(nascDiaMes: string): InfoSigno | null
```

**Dados disponíveis:** apenas `nome` e `emoji`. Sem elemento (Fogo/Terra/Ar/Água), sem cor, sem ícone SVG.

**Atenção:** `lib/presente/modoDestino.ts` usa os signos em minúsculo sem acento como chave:
`"aries"`, `"touro"`, `"gemeos"`, `"cancer"`, `"leao"`, `"virgem"`, `"libra"`, `"escorpiao"`, `"sagitario"`, `"capricornio"`, `"aquario"`, `"peixes"` — formato diferente do retornado por `calcularSigno` (`"Áries"` com acento e maiúscula).

---

## 8. `lib/presente/modoDestino.ts` — Engine de Compatibilidade

Não está relacionado diretamente com a escolha de universo. É a engine do **Modo Destino** (seção de compatibilidade zodiacal do casal).

```ts
interface CompatibilidadeData {
  score: number           // 0–100 — % de conexão emocional
  energia: string         // resumo emocional (2 linhas)
  pontos_fortes: string[] // 3–5 pontos positivos
  desafios: string[]      // 2–3 pontos de atenção
  frase_energia: string   // frase única para "A energia de vocês"
  carta_universo: string  // mensagem poética do "universo"
}

// Simétrico: getCompatibilidade("aries","leao") === getCompatibilidade("leao","aries")
export function getCompatibilidade(s1: string, s2: string): CompatibilidadeData | null
```

**78 pares** pré-calculados cobrindo todas as combinações possíveis entre os 12 signos.

---

## 9. `lib/presente/types.ts` — ExperienciaData e PresenteRow

### Campo que determina o universo em `ExperienciaData` (v2):
```ts
universo: { principal: string }   // UniversoId como string
```

### Campo que determina o universo no banco (`PresenteRow`):
```ts
config_universo: Json
// Estrutura interna: { universo_principal: UniversoId, universos_secundarios: UniversoId[] }
// Não é uma coluna tipada — é JSON
```

**Não há campo visual salvo no presente.** O tema visual é sempre derivado em runtime via `getUniverso(universo.principal)`.

---

## 10. `lib/presente/wizardData.ts` — Metadados por Universo

### Campo de universo (Etapa 3):
```ts
config_universo: {
  universo_principal:    UniversoId | ''   // vazio = não selecionado
  universos_secundarios: UniversoId[]
}
```

### Metadados específicos capturados por universo:

```ts
metadados_casal: {
  personalidades: string[]      // todos os universos
  hobbies:        string[]      // todos os universos
  estilo_ambiente?: string      // todos
  time_futebol?:  string        // → futebol
  nome_pet?:      string        // → pet
  jogo_favorito?: string        // → gamer
  anime_favorito?: string       // → anime
  veiculo?:       string        // → motores
  artista_musical?: string      // → musica
  lugar_viagem?:  string        // → viagem
  tipo_relacao?:  string        // legado
  apelido?:       string        // legado
  chamada_diaria?: string       // legado
}
```

---

## 11. `components/shared/UniversoProvider.tsx`

```ts
// Hook obrigatório — lança erro se fora do provider
export function useUniverso(): ConfigUniverso

// Hook opcional — retorna null se fora do provider
export function useUniversoOptional(): ConfigUniverso | null
```

**Fallback padrão:** `UNIVERSOS.viagem` quando o ID não existe ou não é reconhecido.

**CSS vars injetadas em `:root` via `useEffect`:**

```ts
--color-bg              → paleta.background
--color-text-primary    → paleta.textoPrincipal
--color-text-secondary  → paleta.textoSecundario
--color-cards           → paleta.cards
--color-button          → paleta.botoes
```

**Recebe:** `universoId: string` via prop — quem usa deve passar o `universo.principal` do presente.

---

## 12. `hooks/useAstrologia.ts`

```ts
// Memoizado com useMemo
export function useAstrologia(nascDiaMes: string): InfoSigno | null
```

Hook fino que apenas memoiza `calcularSigno`. Retorna `null` para string vazia.

---

## 13. Arquivos que Referenciam Universo

```
lib/universos/index.ts                           # fonte de verdade
lib/universos/astrologia.ts                      # signos
lib/presente/wizardData.ts                       # config_universo, UniversoId
lib/presente/types.ts                            # universo.principal
lib/presente/mock.ts                             # mock com universo
components/shared/UniversoProvider.tsx           # contexto React + CSS vars
components/wizard/steps/StepUniverso.tsx         # step de escolha no wizard
components/presente/templateRouter.tsx           # stub — consome universo.principal
app/admin/simular/page.tsx                       # Object.values(UNIVERSOS)
app/admin/simular/preview/page.tsx               # UniversoId, UNIVERSOS
app/admin/simular/_mockData.ts                   # UniversoId como parâmetro
hooks/useAstrologia.ts                           # indireto — signos do casal
```

---

## 14. Diagnóstico para Implementação do `templateRouter`

### O que já existe e funciona

| Item | Status |
|---|---|
| 12 IDs definidos (`UniversoId`) | ✅ |
| Paleta de 5 cores hex por universo | ✅ |
| 7 microcopys por universo | ✅ |
| 4 frases contextuais por universo | ✅ |
| `getUniverso()` com fallback `null` | ✅ |
| `UniversoProvider` com CSS vars | ✅ |
| `useUniverso()` / `useUniversoOptional()` | ✅ |
| Campo `universo.principal` em `ExperienciaData` | ✅ |
| Campo `config_universo` no banco (`PresenteRow`) | ✅ |
| 78 pares de compatibilidade zodiacal | ✅ |
| `useAstrologia()` hook | ✅ |

### O que está faltando

| Item | Status | Impacto |
|---|---|---|
| 12 componentes de template (um por universo) | ❌ | **Bloqueante** |
| Configs de animação/partículas em código | ❌ | Alto — `paleta.particulas` é só texto |
| Assets visuais do Ori por universo (imagens/SVGs) | ❌ | Alto — `ori.*` são só descrições |
| Fontes tipográficas por universo | ❌ | Médio |
| `metadados_casal` no `PresenteContext` | ❌ | Médio — necessário para templates específicos (`nome_pet`, `time_futebol`, etc.) |
| Normalização de signo para chave do `getCompatibilidade` | ❌ | Baixo — `calcularSigno` retorna `"Áries"` mas a chave é `"aries"` |

### Campo que determina o template

```ts
// Em PresenteContext:
ctx.universo.principal  // string → UniversoId

// Uso no templateRouter:
switch (ctx.universo.principal) {
  case 'viagem':    return <TemplateViagem ctx={ctx} callbacks={callbacks} />
  case 'gamer':     return <TemplateGamer ctx={ctx} callbacks={callbacks} />
  // ...
  default:          return <TemplateViagem ctx={ctx} callbacks={callbacks} /> // fallback = viagem
}
```

### Gap crítico: metadados no contexto

`WizardData.metadados_casal` captura dados específicos por universo (`nome_pet`, `time_futebol`, etc.) mas o `PresenteContext` atual só expõe:
```ts
universo: { principal: string; personalidades: string[]; hobbies: string[] }
```

Para templates como `pet`, `futebol`, `gamer`, `anime` funcionarem corretamente, o `PresenteContext` precisa ganhar:
```ts
universo: {
  principal:       string
  personalidades:  string[]
  hobbies:         string[]
  metadados?: {
    nome_pet?:       string
    time_futebol?:   string
    jogo_favorito?:  string
    anime_favorito?: string
    veiculo?:        string
    artista_musical?: string
    lugar_viagem?:   string
  }
}
```

### Universo padrão/fallback

`viagem` — convenção definida em `UniversoProvider.tsx`:
```ts
const config = getUniverso(universoId) ?? UNIVERSOS.viagem
```
Não há declaração explícita de default nos dados — é apenas a convenção do provider.
