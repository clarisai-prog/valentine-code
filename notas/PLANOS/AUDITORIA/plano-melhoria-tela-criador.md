# PLANO TÉCNICO COMPLETO — REDESENHO DA EXPERIÊNCIA ORI
## Versão: 2.0 | Data: 2026-05-23 | Status: APROVADO — AGUARDANDO IMPLEMENTAÇÃO

---

## 1. VISÃO ESTRATÉGICA

### Problema atual
O wizard atual transmite formulário. O usuário sente que está configurando funcionalidades, escolhendo módulos, preenchendo campos técnicos. Isso reduz percepção de valor e aumenta abandono.

### Solução
Transformar o fluxo em experiência emocional narrativa guiada pelo Ori — de "estou configurando um presente" para "estou construindo uma memória".

### Impacto esperado
- Conversão: +30–50% (investment emocional antes da oferta)
- Ticket médio: +25% (upsells apresentados como expansões emocionais)
- Abandono: -40% (progressão cinematográfica, sem sensação de formulário longo)
- Percepção de premium: significativa (sem tabela de features, sem módulos técnicos)

---

## 2. NOVO FLUXO — MAPA COMPLETO

```
ETAPA 0   Abertura              tela impacto emocional + CTA
ETAPA 1   O Momento             tipo + subtipo condicional
ETAPA 2   A História            criador (perfil) + destinatário + dados + narrativa
ETAPA 3   Universo              escolha visual + personalidades + hobbies
ETAPA 4   Construção            fotos · playlist · flip cards · linha tempo ·
                                conquistas · carta abertura · carta final
                                [preview mockup lateral (desktop) / alternável (mobile)]
ETAPA 5   Expansões             jornada · céu · momento final — um por vez, emocional
ETAPA 6   Escolha do Plano      2 cards emocionais (não tabela técnica)
ETAPA 7   Checkout              tela emocional de encerramento + pagamento PagBank
```

### Steps técnicos internos (numeração de código)

| Step | Componente | Etapa |
|------|-----------|-------|
| 0    | StepAbertura | 0 — Abertura |
| 1    | StepMomento | 1 — O Momento |
| 2    | StepHistoria | 2 — A História |
| 3    | StepUniverso | 3 — Universo |
| 4.1  | StepConstrucaoFotos | 4 — Construção |
| 4.2  | StepConstrucaoPlaylist | 4 — Construção |
| 4.3  | StepConstrucaoCartas | 4 — Construção |
| 5    | StepExpansoes | 5 — Expansões |
| 6    | StepPlano | 6 — Escolha do Plano |
| 7    | StepCheckout | 7 — Checkout |

Total: 10 steps técnicos (3 sub-steps de construção navegados sequencialmente dentro da etapa 4)

---

## 3. DETALHE DE CADA ETAPA

### ETAPA 0 — Abertura

**Objetivo:** impacto emocional imediato antes de qualquer informação.

**Elementos visuais:**
- Fundo escuro com gradiente suave (não o wizard-theme creme — exceção visual)
- Partículas suaves animadas (CSS puro, sem library pesada)
- Texto centralizado com fade-in

**Texto:**
> "Algumas histórias merecem ser guardadas para sempre."

**CTA:** "Começar experiência →"

**Comportamento:** ao clicar, transição suave para Etapa 1. Não salva nada no banco.

---

### ETAPA 1 — O Momento

**Objetivo:** entender o contexto emocional antes de qualquer dado pessoal.

**Pergunta principal (Ori):**
> "Esse presente é para celebrar algo especial… ou mudar um momento importante?"

**Opções principais + subopções (fluxo condicional):**

```
💍 Pedido especial
   → namoro
   → casamento
   → desculpas
   → reconciliação
   → surpresa
   → outro

🎉 Comemorar uma data
   → aniversário de namoro
   → mêsversário
   → aniversário da pessoa
   → dia dos namorados
   → primeira viagem
   → data especial do casal
   → outro

✨ Outro momento
   → campo aberto (texto curto, 200 chars)
```

**Comportamento do Ori por escolha:**
- Pedido especial → `"Entendi… então isso aqui precisa ser inesquecível."`
- Comemorar data → `"Agora quero entender qual capítulo da história de vocês estamos celebrando."`
- Outro → `"Me conta rapidamente o que torna esse momento tão importante."`

**Impacto dessa escolha:**
- Altera tom das mensagens do Ori nas etapas seguintes
- Altera sugestão de texto na Carta de Abertura (sugestão pré-programada por tipo)
- Altera apresentação do Momento Final na Etapa 5

**Salva no banco:** NÃO (ainda sem `presenteId`)

---

### ETAPA 2 — A História

**Objetivo:** fazer o usuário reviver emocionalmente a história. Conversa guiada, não formulário.

**Layout:** não tela fria. Cada campo aparece com uma frase do Ori introduzindo. Usar cards com transição suave (não lista de inputs empilhados).

**Bloco A — Criador (pré-preenchido do `profiles`):**

| Campo | Fonte | Comportamento |
|-------|-------|---------------|
| Nome | `profiles.full_name` | pré-preenchido, editável |
| E-mail | `profiles.email` | readonly |
| Data de nascimento | `profiles.nasc_dia_mes` | pré-preenchida (MM-DD), editável |

Se `full_name` ou `nasc_dia_mes` estiver vazio no perfil: campo aparece vazio para o usuário preencher. Após preenchimento, salvar no perfil (PATCH `/api/auth/profile`).

**Bloco B — Destinatário (campos na ordem definitiva):**

1. **Nome do destinatário** — obrigatório
2. **Apelido carinhoso** — opcional (`"Como você chama ele(a) com carinho?"`)
3. **Data de nascimento** — MM-DD (signo calculado automaticamente, exibido)
4. **Data em que tudo começou** — date picker completo YYYY-MM-DD, obrigatório
5. **Data da surpresa** — date picker YYYY-MM-DD, opcional
   - Ao preencher: exibir imediatamente `"faltam X dias para esse momento."` (cálculo client-side)
   - Ori: `"E quando essa surpresa vai acontecer?"`
   - Se < 7 dias → Ori: `"Então está chegando… vamos deixar tudo pronto."`
   - Se > 30 dias → Ori: `"Ainda dá tempo de caprichar em cada detalhe."`
6. **Cidade onde se conheceram** — text input, opcional
7. **Como vocês se conheceram?** — textarea curto (300 chars), opcional
   - Ao preencher: Ori reage com uma de 5 frases pré-programadas (rotação por index)

**Reações do Ori ao "como se conheceram" (pré-programadas):**
```
"As melhores histórias quase sempre começam sem aviso…"
"Então foi aí que tudo começou."
"Que início bonito de se imaginar."
"Parece que o universo sabia o que estava fazendo."
"Cada detalhe importa mais do que parece."
```

**Campos removidos vs. hoje:**
- `email_destinatario` — REMOVIDO (não coletado no wizard)
- `chamada_diaria` — REMOVIDO (unificado em apelido)
- `como_conheceram` — MOVIDO de Step3Memorias para cá (campo mais curto: 300 chars)
- `momento_marcante`, `ama_na_pessoa`, `torna_diferente` — REMOVIDOS

**Draft criado no banco:** ao avançar desta etapa (tem nome_criador e nome_destinatario).

---

### ETAPA 3 — Universo

**Objetivo:** definir como a história vai ser sentida visualmente.

**Ori:** `"Agora vamos transformar essa história em um universo."`

**Universos disponíveis (12):**
`gamer · anime · música · viagem · futebol · pet · fé · agro · motores · evolução · histórias · astros`

**O que o universo altera na experiência do destinatário:**
- Visual geral (paleta, gradientes)
- Partículas e animações
- Frases do jogo temático
- Cor dos botões
- Trilha sonora de fundo (se implementado)

**Campos:**
- Universo principal (obrigatório, grid de cards visuais)
- Personalidades do casal (chips: Romântico, Aventureiro, Calmo, etc.)
- Hobbies (chips com drill-down: time de futebol, nome do pet, jogo favorito, etc.)
- Estilo de ambiente (chips: praia, montanha, cidade, campo, casa, viajando)

**Preview:** ao selecionar universo, o preview vivo (etapa 4) já mostra a cor temática.

---

### ETAPA 4 — Construção da Experiência

**Objetivo:** fazer o usuário sentir que o presente está nascendo.

**Regra principal:** o preview mockup existe o tempo inteiro nesta etapa.

#### Preview Vivo (Opção A — Mockup Visual)

**Desktop:** painel fixo lateral direito (~40% da tela)
**Mobile:** botão flutuante "Ver preview" abre modal

**O que o mockup mostra:**
- Card com nome do destinatário + apelido + universo (cor temática)
- Miniatura das fotos adicionadas (grid 3x3 de thumbs)
- Indicador de playlist (ícone + "X músicas")
- Prévia das cartas (primeiras 2 linhas do texto)
- Badges dos módulos incluídos (Flip Cards ✓, Linha do Tempo ✓, etc.)
- Contador regressivo para data da surpresa

**O mockup não precisa ser a experiência real** — é um card visual bonito que transmite sensação de completude.

#### Sub-etapa 4.1 — Fotos

- Upload capa (1 foto, aspect-ratio wide)
- Upload galeria (múltiplas fotos)
- Sem seleção de layout (removido)
- Limite de fotos: **8 fotos** para Plano Ori / **15 fotos** para Ori+
- Upload via `/api/presentes/[id]/fotos`
- Preview ao vivo: thumbs aparecem no card de preview imediatamente

#### Sub-etapa 4.2 — Playlist

- Mesma lógica atual (link único / Spotify / manual)
- Ori: `"Qual é a trilha sonora de vocês?"`
- Limite: **10 músicas** Ori / **20 músicas** Ori+
- Preview: ícone de nota + contador de músicas no card

#### Sub-etapa 4.3 — Cartas

**Carta de Abertura** — lacrada, lida antes da experiência
- Ori: `"Chegou a hora da primeira mensagem que essa pessoa vai ler."`
- Textarea (5000 chars)
- Botão "✦ Ori sugere" — chama `/api/wizard/sugestao-carta` com `tipo: 'abertura'`
  - A sugestão usa: momento_tipo + nome_destinatario + como_conheceram
- Assinatura opcional

**Carta Final** — lida no encerramento da experiência
- Ori: `"E agora… a mensagem que ficará depois de toda a jornada."`
- Textarea (5000 chars)
- Botão "✦ Ori sugere" — chama `/api/wizard/sugestao-carta` com `tipo: 'final'`
- Assinatura opcional

**Módulos sempre ativos (incluídos automaticamente):**
Flip Cards, Curiosidades da data, Modo Destino, Linha do Tempo, Conquistas

**Conquistas + Linha do Tempo:** geradas automaticamente no backend com dados disponíveis.
- Marco zero data → entrada #1 da linha do tempo: `"O início de tudo"`
- Tipo do momento → conquista automática (ex: "Nosso primeiro aniversário")
- Editáveis no dashboard após pagamento

---

### ETAPA 5 — Expansões Emocionais

**Objetivo:** upsell emocional, nunca técnico. Apresentar uma expansão por vez.

**Regra:** nunca tabela, nunca lista fria. Card grande, preview visual, frase do Ori, preço discreto.

#### Expansão 1 — 🎮 Jornada Jogável

**Ori:**
> "Também posso transformar essa história em uma jornada jogável… onde cada fase desbloqueia pedaços da sua mensagem."

**Preview mockup:** personagem animado + plataforma + carta desbloqueando (CSS animation simples)

**CTA:** "Adicionar Jornada Jogável" | preço discreto: `+R$19`

**Skip:** "Talvez depois →"

---

#### Expansão 2 — 🌠 Céu do Primeiro Encontro

**Ori:**
> "Posso mostrar exatamente como estava o céu na noite em que tudo começou."

**Preview mockup:** pontos de estrela animados surgindo com data e cidade

**CTA:** "Adicionar Céu Estelar" | `+R$19`

**Nota:** usa `marco_zero_data` + `cidade_encontro` para gerar o mapa.
Se `cidade_encontro` estiver vazio, perguntar aqui: `"Qual cidade vai ser o ponto de partida desse mapa?"`

---

#### Expansão 3 — 💍 Momento Final

**Ori:**
> "E se essa experiência terminasse com uma pergunta impossível de esquecer?"

**Preview mockup:** tela escura + animação de suspense + botão "Sim" pulsando

**Exemplos de uso:**
- pedido de namoro
- pedido de casamento
- reconciliação
- revelação especial
- pergunta surpresa

**Campo adicional ao selecionar:** texto da pergunta (max 200 chars)
Labels dos botões: Sim (editável) / Não (editável, bem-humorado)

**CTA:** "Adicionar Momento Final" | `+R$27`

**Nota:** substitui Proposta Sim/Não + Pergunta Personalizada do fluxo antigo.

---

### ETAPA 6 — Escolha do Plano

**Objetivo:** planos como "níveis emocionais", não pacotes técnicos.

**Layout:** 2 cards grandes, sem tabela de comparação, pouco texto, muito visual.

#### ✨ Experiência Ori — R$79

> "Uma experiência emocional interativa criada para transformar histórias em memórias inesquecíveis."

**Inclui:**
- Toda experiência base completa
- 8 fotos · 10 músicas
- Validade: 1 ano

#### 🌌 Experiência Ori+ — R$109

> "A experiência completa, com momentos interativos e expansões emocionais."

**Inclui:**
- Tudo do Ori
- Jornada Jogável ✓
- Céu do Primeiro Encontro ✓
- 15 fotos · 20 músicas
- Validade: permanente

**Badge:** ⭐ Mais escolhido

---

**Lógica de apresentação dos add-ons já selecionados:**
- Se o usuário adicionou Jornada Jogável na Etapa 5 + escolhe Ori+: desconto/remoção automática do add-on (já incluído no plano)
- Resumo do que será cobrado aparece antes do checkout

---

### ETAPA 7 — Checkout

**Objetivo:** encerrar com sensação emocional forte.

**Ori:** `"Acho que alguém vai lembrar desse momento para sempre."`

**Tela:**
- Preview final do presente (card resumo completo)
- Resumo do plano + add-ons selecionados
- Total a pagar
- Método: PIX ou Cartão
- CTA: "Finalizar experiência"

**Após pagamento confirmado:**
- Página de confirmação emocional
- Link gerado + código de proteção
- Instrução de como compartilhar
- Botão "Ir para o dashboard" (onde pode editar Linha do Tempo e Conquistas)

---

## 4. ESTRUTURA DE DADOS — WIZARDDATA (NOVO vs. ATUAL)

### WizardData v2 (novo)

```typescript
export type MomentoTipo = 'pedido_especial' | 'comemorar_data' | 'outro' | ''

export type MomentoSubtipoPedido =
  | 'namoro' | 'casamento' | 'desculpas' | 'reconciliacao' | 'surpresa' | 'outro'

export type MomentoSubtipoData =
  | 'aniversario_namoro' | 'mesversario' | 'aniversario_pessoa'
  | 'dia_namorados' | 'primeira_viagem' | 'data_especial' | 'outro'

export interface WizardData {
  // ETAPA 1 — O Momento
  momento_tipo: MomentoTipo
  momento_subtipo: string
  momento_outro_texto: string

  // ETAPA 2 — A História (Criador — pré-preenchido do perfil)
  nome_criador: string
  nasc_criador: string          // MM-DD
  signo_criador: string

  // ETAPA 2 — A História (Destinatário)
  nome_destinatario: string
  apelido_destinatario: string
  nasc_destinatario: string     // MM-DD
  signo_destinatario: string
  marco_zero_data: string       // YYYY-MM-DD obrigatório
  data_entrega: string          // YYYY-MM-DD opcional (data da surpresa)
  cidade_encontro: string       // opcional
  como_conheceram: string       // texto curto 300 chars, opcional

  // ETAPA 3 — Universo
  config_universo: {
    universo_principal: UniversoId | ''
    universos_secundarios: UniversoId[]
  }
  metadados_casal: {
    personalidades: string[]
    hobbies: string[]
    estilo_ambiente?: string
    time_futebol?: string
    nome_pet?: string
    jogo_favorito?: string
    anime_favorito?: string
    veiculo?: string
    artista_musical?: string
    lugar_viagem?: string
  }

  // ETAPA 4 — Construção
  fotos_ids: string[]
  playlist: PlaylistConfig | null
  carta_abertura_texto: string
  carta_abertura_assinatura: string
  carta_final_texto: string
  carta_final_assinatura: string

  // ETAPA 5 — Expansões
  addon_jornada: boolean
  addon_ceu_estelar: boolean
  addon_momento_final: boolean
  momento_final_pergunta: string
  momento_final_label_sim: string
  momento_final_label_nao: string

  // ETAPA 6 — Plano
  plano_tipo: 1 | 2  // 1=Ori R$79, 2=Ori+ R$109
}
```

### Campos REMOVIDOS da WizardData atual

| Campo removido | Motivo |
|---------------|--------|
| `email_destinatario` | Removido do fluxo |
| `layout_galeria` | Removido (sem seleção de layout) |
| `textos_abertos.momento_marcante` | Removido |
| `textos_abertos.ama_na_pessoa` | Removido |
| `textos_abertos.torna_diferente` | Removido |
| `textos_abertos.apelidos[]` | Removido (simplificado) |
| `modulos_ativos.*` | Removido — módulos agora fixos por plano |
| `conquistas_personalizadas[]` | Removido do wizard — editável no dashboard |
| `linha_tempo[]` | Removido do wizard — auto-gerada + editável no dashboard |
| `proposta.*` | Substituído por `addon_momento_final` |
| `addon_jogo` | Renomeado para `addon_jornada` |
| `plano_tipo: 3` | Removido — agora só 1 ou 2 |
| `carta_texto` | Renomeado para `carta_abertura_texto` |
| `carta_assinatura` | Renomeado para `carta_abertura_assinatura` |
| `tipo_presente` (antigo) | Substituído por `momento_tipo` + `momento_subtipo` |

---

## 5. BANCO DE DADOS — MIGRATION 009

**Arquivo:** `supabase/migrations/009_redesign_wizard.sql`

```sql
-- 009_redesign_wizard.sql
-- Redesenho do wizard Ori — novos campos, novos planos, novos add-ons.
-- INCREMENTAL — sem DROP de nada existente (compatibilidade com presentes antigos).

-- ─── presentes: novos campos ───────────────────────────────────────────────

ALTER TABLE public.presentes
  -- Contexto emocional do presente
  ADD COLUMN IF NOT EXISTS momento_tipo    text
    CHECK (momento_tipo IN ('pedido_especial', 'comemorar_data', 'outro')),
  ADD COLUMN IF NOT EXISTS momento_subtipo text,
  ADD COLUMN IF NOT EXISTS momento_outro_texto text,

  -- Dados que saíram do JSON e viram colunas próprias
  ADD COLUMN IF NOT EXISTS apelido_destinatario text,
  ADD COLUMN IF NOT EXISTS cidade_encontro text,
  ADD COLUMN IF NOT EXISTS como_conheceram text,

  -- Data da entrega/surpresa
  ADD COLUMN IF NOT EXISTS data_entrega date,

  -- Carta final (estava enterrada em modulos_ativos JSONB)
  ADD COLUMN IF NOT EXISTS carta_final_texto       text,
  ADD COLUMN IF NOT EXISTS carta_final_assinatura  text,

  -- Add-ons novos
  ADD COLUMN IF NOT EXISTS addon_ceu_estelar    boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS addon_momento_final  boolean NOT NULL DEFAULT false,

  -- Pergunta do Momento Final (substituiu proposta + pergunta_personalizada)
  ADD COLUMN IF NOT EXISTS momento_final_pergunta   text,
  ADD COLUMN IF NOT EXISTS momento_final_label_sim  text DEFAULT 'Sim',
  ADD COLUMN IF NOT EXISTS momento_final_label_nao  text DEFAULT 'Não';

-- Expandir check do plano_tipo para aceitar novos valores (1=Ori, 2=Ori+)
-- Manter compatibilidade: registros antigos têm plano_tipo=3 (Amor Eterno)
-- O check existente é "between 1 and 3" — sem alteração necessária.
-- plano_tipo=1 e plano_tipo=2 já são válidos.

-- Expandir check do tipo_presente para novos subtipos
ALTER TABLE public.presentes
  DROP CONSTRAINT IF EXISTS presentes_tipo_presente_check;

ALTER TABLE public.presentes
  ADD CONSTRAINT presentes_tipo_presente_check
  CHECK (tipo_presente IN (
    -- Legados (compatibilidade)
    'relacionamento', 'pedido_surpresa',
    -- Novos: pedido especial
    'pedido_namoro', 'pedido_casamento', 'pedido_desculpas',
    'reconciliacao', 'pedido_surpresa_especial', 'pedido_outro',
    -- Novos: comemorar data
    'aniversario_namoro', 'mesversario', 'aniversario_pessoa',
    'dia_namorados', 'primeira_viagem', 'data_especial_casal',
    'comemorar_outro',
    -- Outro
    'outro_momento'
  ));

-- Index para data_entrega (útil para contagem regressiva e crons de notificação)
CREATE INDEX IF NOT EXISTS idx_presentes_data_entrega
  ON public.presentes(data_entrega)
  WHERE data_entrega IS NOT NULL;

-- ─── profiles: adicionar telefone ───────────────────────────────────────────
-- nasc_dia_mes já existe (migration 006)
-- full_name já existe
-- telefone é novo: string com DDD, armazenado sem formatação (só dígitos, 10-11)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS telefone varchar(11)
  CHECK (telefone ~ '^[0-9]{10,11}$');  -- DDD (2) + número (8 ou 9 dígitos)

-- ─── Linha do tempo: auto-geração ────────────────────────────────────────────
-- Sem alteração de schema. Backend vai INSERT via service_role.
-- Apenas garantir que a tabela aceita o campo icone como emoji string.
-- icone já é text (006), ok.

-- ─── Conquistas: auto-geração ────────────────────────────────────────────────
-- Sem alteração. is_personalizada=false para as auto-geradas.

-- ─── Propostas: manter tabela mas usar addon_momento_final ───────────────────
-- Tabela propostas permanece para compatibilidade com presentes antigos.
-- Novos presentes usam addon_momento_final + momento_final_* no próprio presente.
```

---

## 6. NOVO PRESENTECONFIG (lib/presenteConfig.ts)

```typescript
// lib/presenteConfig.ts

export const PLANO_PRECOS: Record<number, number> = {
  1: 79,   // Experiência Ori
  2: 109,  // Experiência Ori+
  // 3 mantido para compatibilidade com presentes antigos
  3: 97,
}

export const PLANO_NOMES: Record<number, string> = {
  1: 'Experiência Ori',
  2: 'Experiência Ori+',
  3: 'Amor Eterno',  // legado
}

export const PLANO_LIMITE_FOTOS: Record<number, number> = {
  1: 8,
  2: 15,
  3: 12,  // legado
}

export const PLANO_LIMITE_PLAYLIST: Record<number, number> = {
  1: 10,
  2: 20,
  3: 20,  // legado
}

export const PLANO_PERMANENTE: Record<number, boolean> = {
  1: false,  // 1 ano
  2: true,   // permanente
  3: false,  // 1 ano (legado)
}

export const ADDON_PRECOS = {
  jornada:       19,
  ceu_estelar:   19,
  momento_final: 27,
} as const

// Jornada e Céu Estelar já incluídos no Ori+
export const PLANO_INCLUI_ADDONS: Record<number, (keyof typeof ADDON_PRECOS)[]> = {
  1: [],
  2: ['jornada', 'ceu_estelar'],
  3: [],  // legado
}
```

---

## 7. FRONTEND — COMPONENTES NOVOS E MODIFICADOS

### 7.1 Componentes NOVOS a criar

#### `/components/wizard/StepAbertura.tsx`
```
Props: onNext: () => void
Visual: fundo escuro, partículas CSS, texto com fade-in, CTA principal
Sem dados, sem validação. Só transição emocional.
```

#### `/components/wizard/StepMomento.tsx`
```
Props: data, update, onNext
Estado local: mostrandoSubopcoes (boolean)
Lógica: 3 opções principais → condicional expande subopções
Nenhum dado obrigatório para avançar (pode selecionar e pular subopção)
```

#### `/components/wizard/StepHistoria.tsx`
```
Props: data, update, onNext, onBack, saving
Lê: useProfile() para pré-preencher nome_criador, nasc_criador
Cálculo countdown: useMemo(() => diffDays(data.data_entrega, today), [data.data_entrega])
Reações Ori: array de 5 frases, rotação por index quando campo como_conheceram muda
Draft criado ao avançar desta etapa
```

#### `/components/wizard/StepExpansoes.tsx`
```
Props: data, update, onNext, onBack, planoSelecionado
Estado local: expansaoAtual (0|1|2), mostrarCampoPergunta (boolean)
Lógica: exibe uma expansão por vez, anima transição entre elas
Se planoSelecionado === 2: pula jornada e ceu (já incluídos) e vai direto ao momento_final
```

#### `/components/wizard/StepPlano.tsx`
```
Props: data, update, onNext, onBack
2 cards grandes, sem tabela
Mostra subtotal com add-ons selecionados
Lógica: se Ori+ selecionado E addon_jornada ou addon_ceu_estelar marcados → remover do total (incluídos)
```

#### `/components/wizard/PreviewVivo.tsx`
```
Props: data: WizardData, presenteId: string | null
Renderiza card mockup com:
  - Header: nome_destinatario + apelido + universo (cor temática)
  - Grid 3x3 fotos (thumbs das fotos carregadas)
  - Ícone playlist + contador de músicas
  - Primeiras 2 linhas da carta_abertura_texto
  - Countdown se data_entrega preenchida
  - Badges: módulos incluídos (sempre todos no novo fluxo)
Modo: 'lateral' (desktop) | 'modal' (mobile, abre ao clicar botão flutuante)
```

#### `/components/wizard/StepConstrucao.tsx`
```
Wrapper que gerencia sub-etapas 4.1, 4.2, 4.3
Mantém PreviewVivo visível o tempo inteiro
Sub-etapa atual gerenciada por estado local (não avança o step principal até completar 4.3)
```

#### `/hooks/useProfile.ts`
```typescript
// Busca full_name, nasc_dia_mes e telefone do perfil autenticado
// GET /api/auth/profile
// Retorna: { fullName: string | null, nascDiaMes: string | null, telefone: string | null, email: string }
// Usado no StepHistoria para pré-preencher campos do criador
// Também usado no AccountSettings para exibir/editar perfil
```

### 7.2 Componentes MODIFICADOS

#### `/components/wizard/Step2Universo.tsx`
- Renomear para `StepUniverso.tsx`
- Remover seção "Como vocês são juntos?" → não, manter personalidades (útil para Ori)
- Atualizar step number no WizardShell (agora é step 3, não 4)

#### `/components/wizard/WizardShell.tsx`
- Atualizar `totalSteps` para 10
- Ajustar barra de progresso para fases (0: abertura não conta, 1-2: história, 3: universo, 4: construção, 5: expansões, 6: plano, 7: checkout)
- Considerar mostrar nome da fase em vez de "Etapa X de Y"

#### `/components/wizard/Step6Checkout.tsx`
- Renomear para `StepCheckout.tsx`
- Reescrever completamente: novos planos, novos add-ons, novo visual emocional
- Calcular total: `PLANO_PRECOS[plano_tipo] + addons_selecionados - addons_incluidos_no_plano`
- Manter lógica de PIX e cartão (PagBank)

### 7.3 Componentes ELIMINADOS

| Arquivo | Substituído por |
|---------|----------------|
| `Step1Criador.tsx` | `StepHistoria.tsx` (criador pré-preenchido) |
| `Step2Destinatario.tsx` | `StepHistoria.tsx` |
| `Step4Carta.tsx` | `StepConstrucao.tsx` sub-etapa 4.3 |
| `Step5Revisao.tsx` | Eliminado — módulos não são mais configuráveis |
| `Step7Conquistas.tsx` | Eliminado — auto-gerado + dashboard |
| `Step8Revisao.tsx` | Eliminado — módulos não são mais configuráveis |
| `Step1Casal.tsx` | Já era legado, confirmar remoção |

---

## 8. BACKEND — API ROUTES AFETADAS

### 8.1 Nova rota: `GET /api/auth/profile`

```typescript
// Retorna full_name, nasc_dia_mes, telefone e email do usuário autenticado
// Usado pelo StepHistoria para pré-preencher criador
// Usado pelo AccountSettings para exibir dados do perfil

// Response:
{
  fullName: string | null,
  nascDiaMes: string | null,   // formato MM-DD
  telefone: string | null,      // somente dígitos, 10-11 chars
  email: string
}
```

### 8.2 Nova rota: `PATCH /api/auth/profile`

```typescript
// Atualiza full_name, nasc_dia_mes e telefone no profiles do usuário
// Chamado quando criador edita nome/data/telefone na Etapa 2 ou no AccountSettings
// Body: { full_name?: string, nasc_dia_mes?: string, telefone?: string }
// Validação Zod:
//   full_name: string.min(1).max(100).optional()
//   nasc_dia_mes: regex /^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/.optional()
//   telefone: regex /^[0-9]{10,11}$/.optional()  ← recebe só dígitos, sem máscara
// Rate limit: 10 req/min por usuário
```

### 8.3 Modificar: `POST /api/presentes`

Adicionar campos novos ao body aceito:
```typescript
{
  // Novos campos
  momento_tipo: string
  momento_subtipo: string
  momento_outro_texto?: string
  apelido_destinatario?: string
  cidade_encontro?: string
  como_conheceram?: string
  data_entrega?: string  // YYYY-MM-DD
  carta_final_texto?: string
  carta_final_assinatura?: string
  addon_ceu_estelar?: boolean
  addon_momento_final?: boolean
  momento_final_pergunta?: string
  momento_final_label_sim?: string
  momento_final_label_nao?: string
  // plano_tipo: agora aceita 1 ou 2 (e 3 para legado)
}
```

### 8.4 Modificar: `PATCH /api/presentes/[id]`

Aceitar todos os novos campos da migration 009.
Validação Zod atualizada.

### 8.5 Nova rota: `POST /api/wizard/gerar-linha-do-tempo`

```typescript
// Gera automaticamente marcos da linha do tempo com dados disponíveis
// Chamado pós-pagamento confirmado (webhook PagBank trigger)
// Ou: chamado quando usuário acessa dashboard pela primeira vez

// Lógica de geração automática:
// 1. marco_zero_data → "O início de tudo" (ícone: ❤️)
// 2. Se momento_tipo === 'pedido_especial' → dependendo do subtipo:
//    - namoro → "Quando nos tornamos um casal" (ícone: 💑)
//    - casamento → "Nosso casamento" (ícone: 💍)
// 3. Data de nasc destinatário (ano corrente) → "Mais um ano de {nome}" (ícone: 🎂)
// Máximo 3 marcos auto-gerados. Restante: usuário adiciona no dashboard.
```

### 8.6 Nova rota: `POST /api/wizard/gerar-conquistas`

```typescript
// Gera conquistas automáticas com base nos dados do presente
// Chamado pós-pagamento confirmado

// Conquistas auto-geradas (is_personalizada=false):
// 1. "O início de tudo" — sempre
// 2. Se tipo namoro/casamento → "Nosso amor oficial"
// 3. Se como_conheceram preenchido → "Como tudo começou"
// Máximo 3 automáticas. Usuário adiciona mais no dashboard.
```

### 8.7 Modificar: `/api/wizard/sugestao-carta`

Atualizar prompt para usar novos campos:
- `momento_tipo` + `momento_subtipo` → tom da sugestão
- `como_conheceram` (agora campo próprio, não JSON)
- `apelido_destinatario` em vez de `metadados_casal.apelido`

### 8.8 Modificar: `/api/pagbank/checkout`

Atualizar lógica de preços:
```typescript
// Cálculo do total
const precoBase = PLANO_PRECOS[planoTipo]
const addons = [
  addJornada && !PLANO_INCLUI_ADDONS[planoTipo].includes('jornada') ? ADDON_PRECOS.jornada : 0,
  addCeuEstelar && !PLANO_INCLUI_ADDONS[planoTipo].includes('ceu_estelar') ? ADDON_PRECOS.ceu_estelar : 0,
  addMomentoFinal ? ADDON_PRECOS.momento_final : 0,
]
const total = precoBase + addons.reduce((a, b) => a + b, 0)
```

### 8.9 Modificar: `/api/pagbank/webhook`

Após pagamento confirmado (`PAID`):
1. Ativar o presente (status_ativo = true, expira_em calculado)
2. Chamar `gerar-linha-do-tempo` automaticamente
3. Chamar `gerar-conquistas` automaticamente
4. Enviar email de confirmação ao criador

---

## 9. EXPERIÊNCIA DO DESTINATÁRIO — O QUE MUDA EM `/p/[hash]`

### Módulos sempre ativos (não mais toggleáveis)

A `ExperienciaAmOri` deve ignorar os toggles de `modulos_ativos` para presentes novos (v2).
Todos os módulos são renderizados para qualquer plano:
- Carta de abertura ✅
- Contador ✅
- Galeria ✅ (se fotos presentes)
- Playlist ✅ (se playlist presente)
- Flip Cards ✅
- Curiosidades da data ✅
- Modo Destino ✅
- Linha do Tempo ✅ (se tem marcos)
- Conquistas ✅ (se tem conquistas)
- Jornada Jogável ✅ (se addon_jornada = true)
- Céu Estelar ✅ (se addon_ceu_estelar = true)
- Momento Final ✅ (se addon_momento_final = true)
- Carta Final ✅ (sempre)

**Estratégia de compatibilidade:** checar se `momento_tipo` está preenchido para identificar presente v2 vs. v1. Se v1, usar lógica atual de `modulos_ativos`. Se v2, todos ativos.

---

## 10. DASHBOARD — EDIÇÃO PÓS-PAGAMENTO

### Nova seção no PresenteCard: "Personalizar"

Ao clicar em "Personalizar" no dashboard:

**Abre drawer/modal com:**

**Aba 1 — Linha do Tempo**
- Lista de marcos gerados automaticamente (editáveis)
- Botão "+ Adicionar marco"
- Campos: data (date picker) + evento (text) + ícone (emoji picker simples)
- Salva via `PATCH /api/wizard/etapa-1-5/linha-do-tempo` (já existe)

**Aba 2 — Conquistas**
- Lista de conquistas auto-geradas (editáveis)
- Botão "+ Adicionar conquista" (até 8 total)
- Campo: título + ícone emoji
- Salva via `PATCH /api/wizard/etapa-1-5/conquistas` (já existe)

**Aba 3 — Cartas** (edição das cartas após publicação)
- Textarea carta abertura (editável enquanto não foi aberta pelo destinatário)
- Textarea carta final (sempre editável)
- Salva via `PATCH /api/presentes/[id]`

---

## 11. SISTEMA ORI — REAÇÕES PRÉ-PROGRAMADAS

### Estrutura

```typescript
// lib/oriReacoes.ts

export const ORI_REACOES = {
  // Etapa 1 — por tipo
  momento_pedido_especial: "Entendi… então isso aqui precisa ser inesquecível.",
  momento_comemorar_data:  "Agora quero entender qual capítulo da história de vocês estamos celebrando.",
  momento_outro:           "Me conta rapidamente o que torna esse momento tão importante.",

  // Etapa 2 — campo como_conheceram preenchido (rotação por index)
  como_conheceram: [
    "As melhores histórias quase sempre começam sem aviso…",
    "Então foi aí que tudo começou.",
    "Que início bonito de se imaginar.",
    "Parece que o universo sabia o que estava fazendo.",
    "Cada detalhe importa mais do que parece.",
  ],

  // Etapa 2 — data_entrega preenchida
  data_entrega_proximo:  "Então está chegando… vamos deixar tudo pronto.",  // < 7 dias
  data_entrega_breve:    "Ainda dá tempo de caprichar em cada detalhe.",    // 8-30 dias
  data_entrega_futuro:   "Temos espaço para construir algo incrível.",       // > 30 dias
  data_entrega_countdown: (days: number) => `faltam ${days} dias para esse momento.`,

  // Etapa 3 — universo escolhido (dinâmico por universo)
  universo_escolhido: (nome: string) => `${nome}. Faz todo sentido.`,

  // Etapa 4 — transições entre sub-etapas
  construcao_fotos:    "Cada imagem vai contar um pedaço dessa história.",
  construcao_playlist: "Qual é a trilha sonora de vocês?",
  construcao_carta_abertura: "Chegou a hora da primeira mensagem que essa pessoa vai ler.",
  construcao_carta_final:    "E agora… a mensagem que ficará depois de toda a jornada.",

  // Etapa 5 — expansões
  expansao_jornada:       "Também posso transformar essa história em uma jornada jogável… onde cada fase desbloqueia pedaços da sua mensagem.",
  expansao_ceu:           "Posso mostrar exatamente como estava o céu na noite em que tudo começou.",
  expansao_momento_final: "E se essa experiência terminasse com uma pergunta impossível de esquecer?",

  // Etapa 7 — checkout
  checkout_encerramento: "Acho que alguém vai lembrar desse momento para sempre.",
} as const
```

---

## 12. FASES DE IMPLEMENTAÇÃO

### FASE 1 — Fundação (estimativa: 3-4 dias)
**Objetivo:** sem quebrar o que funciona hoje, preparar a base para o novo fluxo. Inclui coleta de perfil completo desde o cadastro.

#### 1.1 — Banco de dados
- [ ] Escrever `009_redesign_wizard.sql` e aplicar no Supabase
  - Novos campos em `presentes` (momento_tipo, data_entrega, etc.)
  - `ALTER TABLE profiles ADD COLUMN telefone varchar(11)` (com check constraint)

#### 1.2 — Config e hooks base
- [ ] Atualizar `lib/presenteConfig.ts` (novos planos e preços)
- [ ] Reescrever `hooks/useWizard.ts` (nova WizardData)
  - Manter `DEFAULT_WIZARD` compatível
  - `TOTAL_STEPS = 10`
- [ ] Criar `lib/oriReacoes.ts`
- [ ] Criar `hooks/useProfile.ts`
  - Retorna: `{ fullName, nascDiaMes, telefone, email }`
  - GET `/api/auth/profile`

#### 1.3 — API de perfil
- [ ] Criar `GET /api/auth/profile`
  - `requireUser()` + busca `profiles` por `user.id`
  - Retorna: `fullName`, `nascDiaMes`, `telefone`, `email`
- [ ] Criar `PATCH /api/auth/profile`
  - Zod: `full_name`, `nasc_dia_mes`, `telefone` (todos opcionais)
  - `telefone`: valida `/^[0-9]{10,11}$/` — recebe só dígitos, sem máscara
  - Rate limit: 10 req/min por usuário
  - `requireUser()` obrigatório

#### 1.4 — Tela de cadastro `/auth`
- [ ] Adicionar campo **Nome** (obrigatório no cadastro) — `full_name` salvo em `profiles` via `ensureUserProfile`
- [ ] Adicionar campo **Telefone** (obrigatório no cadastro) — com máscara visual `(xx) xxxxx-xxxx`, armazena só dígitos
- [ ] Validação: nome mín. 2 chars, telefone 10-11 dígitos (celular com 9 ou fixo)
- [ ] Salvar `full_name` e `telefone` em `profiles` no `POST /api/auth/register` (expandir `ensureUserProfile`)
- [ ] Corrigir `/auth/redefinir-senha/page.tsx`: migrar do tema dark (`glass`) para o tema light romantic (`wizard-theme`) — visual inconsistente com resto do app

#### 1.5 — AccountSettings (dashboard)
- [ ] Adicionar seção "Meu Perfil" acima de "Minha Conta" no `AccountSettings.tsx`
  - Campo: **Nome completo** (input text, max 100)
  - Campo: **Aniversário** — mês e dia via dois selects (mês: Jan–Dez, dia: 1–31) ou input `MM-DD`
  - Campo: **Telefone** — com máscara visual, armazena só dígitos
  - Botão "Salvar perfil" → PATCH `/api/auth/profile`
  - Feedback inline: "Salvo!" por 3s
- [ ] Usar `useProfile()` para pré-preencher os campos ao abrir

#### 1.6 — Validação Zod e build
- [ ] Atualizar validação Zod em `POST /api/presentes` e `PATCH /api/presentes/[id]`
- [ ] Build passando sem erros

**Critério de saída:** build verde, banco com `telefone` em profiles, cadastro coleta nome e telefone, AccountSettings exibe e salva os três campos, `/auth/redefinir-senha` com tema correto.

---

### FASE 2 — Etapas 0, 1 e 2 (estimativa: 2-3 dias)
**Objetivo:** novo início do wizard funcionando end-to-end.

- [ ] Criar `StepAbertura.tsx` (tela de impacto)
- [ ] Criar `StepMomento.tsx` (tipo + subtipo condicional)
- [ ] Criar `StepHistoria.tsx`
  - Pré-preenchimento do perfil via `useProfile()`
  - Countdown de data_entrega
  - Reações do Ori ao como_conheceram
  - Salva no `profiles` se nome/data foram editados
- [ ] Atualizar `app/criar/page.tsx` para novos steps 0, 1, 2
- [ ] Testar fluxo completo (abertura → momento → história → draft criado)

**Critério de saída:** usuário consegue completar etapas 0-2, draft salvo no banco com campos corretos.

---

### FASE 3 — Etapa 3: Universo (estimativa: 1 dia)
**Objetivo:** reposicionar e atualizar o step de universo.

- [ ] Renomear/adaptar `Step2Universo.tsx` → `StepUniverso.tsx`
- [ ] Atualizar step number e mensagens do Ori
- [ ] Wiring no `app/criar/page.tsx`

**Critério de saída:** universo salvo, avança para construção.

---

### FASE 4 — Etapa 4: Construção + Preview Vivo (estimativa: 3-4 dias)
**Objetivo:** sub-etapas de construção com preview mockup.

- [ ] Criar `PreviewVivo.tsx` (mockup card)
  - Responsivo: lateral desktop, modal mobile
  - Atualiza em tempo real com `data` do wizard
- [ ] Criar `StepConstrucao.tsx` (wrapper das sub-etapas)
- [ ] Sub-etapa 4.1: Fotos (adaptar Step3Memorias removendo perguntas e layout)
- [ ] Sub-etapa 4.2: Playlist (adaptar Step6Playlist, reposicionar)
- [ ] Sub-etapa 4.3: Cartas (adaptar Step4Carta para carta abertura + Step5Revisao para carta final)
- [ ] Remover `Step3Memorias`, `Step4Carta`, `Step5Revisao`, `Step7Conquistas`, `Step8Revisao`
- [ ] Atualizar `/api/wizard/sugestao-carta` para usar novos campos

**Critério de saída:** usuário completa construção completa, preview mostrando fotos/carta em tempo real.

---

### FASE 5 — Etapas 5, 6 e 7: Expansões, Plano e Checkout ✅
**Objetivo:** fluxo de monetização completamente redesenhado.

- [x] Criar `StepExpansoes.tsx`
  - Lógica de cidade_encontro ausente → pedir na Expansão 2
  - Card com preview mockup por expansão
  - Animação de transição entre expansões
- [x] Criar `StepPlano.tsx` (2 cards emocionais)
  - Lógica de desconto de add-ons já incluídos no Ori+
  - Subtotal dinâmico
- [x] Reescrever `StepCheckout.tsx` (era Step6Checkout)
  - Novo cálculo de total com add-ons
  - Tela emocional de encerramento
  - Manter lógica PIX/cartão PagBank
- [x] Atualizar `/api/pagbank/checkout` com nova lógica de preços
- [x] Atualizar webhook para disparar geração automática de linha_do_tempo e conquistas

**Critério de saída:** pagamento completo funciona do início ao fim, presente ativado, linha do tempo e conquistas geradas automaticamente.

---

### FASE 6 — Dashboard: edição pós-pagamento (estimativa: 2 dias)
**Objetivo:** permitir que criador personalize linha do tempo e conquistas após pagar.

- [x] Novo componente `PersonalizarDrawer.tsx` no dashboard
- [x] Aba Linha do Tempo (editor de marcos)
- [x] Aba Conquistas (editor de badges)
- [x] Aba Cartas (edição pós-publicação)
- [x] Atualizar `PresenteCard` com botão "Personalizar"

**Critério de saída:** criador consegue editar e ver as mudanças refletidas na experiência.

---

### FASE 7 — Sistema de Templates + Compatibilidade + Polimento (estimativa: 3-4 dias)
**Objetivo:** migrar `ExperienciaAmOri` para arquitetura de templates, garantir compatibilidade v1 e dar liberdade total para criação de novos temas.

#### 7.1 — Contrato de dados (`PresenteContext`)
- [x] Criar `components/experiencia/templates/context.ts`
  - Interface `PresenteContext` completa (ver `REGRAS-templates-presentes.md`)
  - Interface `TemplateCallbacks` (`onAcceitar`, `onRecusar`, `onResponderPergunta`)
  - Função `normalizarParaContexto(presente: PresenteWithRelations): PresenteContext`
    - Detecta `meta.versao`: `v2` se `schema_version >= 2`, senão `v1`
    - Mapeia todos os campos do banco para o `PresenteContext`
    - Defaults seguros: arrays vazios, strings null — nunca undefined
  - Função helper `fotoUrl(url: string, width: number, quality?: number): string`
    - Converte URL `/object/public/` para `/render/image/public/` com params

#### 7.2 — Roteador de templates
- [x] Criar `components/experiencia/templateRouter.tsx`
  - `TEMPLATES` map com `next/dynamic` (não `React.lazy`)
  - Fallback para `romantico` se universo não tiver template registrado

#### 7.3 — Template base (referência)
- [x] Criar `components/experiencia/templates/_base/index.tsx`
  - Template funcional e anotado — mostra como usar cada campo do `ctx`
  - Demonstra como chamar cada `callback`

#### 7.4 — Template romantico (migração)
- [x] Criar `components/experiencia/templates/romantico/index.tsx`
  - Migrar lógica atual de `ExperienciaAmOri` para usar `PresenteContext`
  - Reaproveitar componentes `Tela*` existentes via adapter `buildExperienciaData`
  - Wrappers para proposta/pergunta usando callbacks do template

#### 7.5 — Compatibilidade v1
- [x] Lógica de detecção em `normalizarParaContexto()`:
  - `v1`: `schema_version < 2` → usa `modulos_ativos` para ativar extras
  - `v2`: `schema_version >= 2` → todos módulos ativos, novos campos preenchidos
- [x] `TemplateRomantico` lida com ambas as versões via `ctx.meta.versao`
- [ ] Testar 3 presentes v1 existentes: nenhuma regressão visual (requer deploy + teste manual)

#### 7.6 — Limpeza
- [x] Remover `ExperienciaAmOri.tsx` (substituído pelo `templateRouter`)
- [x] Remover componentes de wizard eliminados (Step1Criador, Step2Destinatario, etc.)
- [x] Atualizar admin pages se necessário (SimularPreviewClient integrado com TemplateRouter)
- [x] Build verde, sem imports quebrados

**Critério de saída:**
- Presente v1 existente: visual idêntico ao atual
- Presente v2: abre com template correto
- Novo template pode ser criado adicionando 1 pasta + 1 linha no router
- `REGRAS-templates-presentes.md` é o único documento que um dev precisa ler para criar um template novo

---

## 13. ESTIMATIVA TOTAL

| Fase | Descrição | Dias |
|------|-----------|------|
| 1 | Fundação (banco + hooks + cadastro + perfil + AccountSettings) | 3-4 |
| 2 | Etapas 0-2 (abertura + momento + história) | 2-3 |
| 3 | Etapa 3 (universo) | 1 |
| 4 | Etapa 4 (construção + preview vivo) | 3-4 |
| 5 | Etapas 5-7 (expansões + plano + checkout) | 3-4 |
| 6 | Dashboard edição pós-pagamento | 2 |
| 7 | Sistema de templates + compatibilidade v1 + polimento | 3-4 |
| **Total** | | **17-22 dias** |

---

## 14. DECISÕES TÉCNICAS FIXADAS

| Decisão | Escolha |
|---------|---------|
| Preview vivo | Opção A — mockup visual (cards simplificados, não iframe) |
| Ori reage | Opção A — respostas pré-programadas em `lib/oriReacoes.ts` |
| Linha do Tempo | Opção B — auto-gerada pós-pagamento + editável no dashboard |
| Conquistas | Opção B — auto-gerada pós-pagamento + editável no dashboard |
| Email destinatário | Removido do wizard |
| Layout de galeria | Removido |
| Módulos opcionais | Eliminados — todos incluídos em qualquer plano |
| Planos | 2 (Ori R$79 / Ori+ R$109) — legado plano 3 mantido em BD |
| Add-ons | Jornada R$19, Céu R$19, Momento Final R$27 |
| data_entrega | Campo date no BD, countdown client-side |

---

## 15. ARQUIVOS AFETADOS — LISTA COMPLETA

### Criar
```
supabase/migrations/009_redesign_wizard.sql
lib/presenteConfig.ts                      (reescrever)
lib/oriReacoes.ts                          (novo)
hooks/useWizard.ts                         (reescrever)
hooks/useProfile.ts                        (novo)
app/api/auth/profile/route.ts              (novo)
components/wizard/StepAbertura.tsx         (novo)
components/wizard/StepMomento.tsx          (novo)
components/wizard/StepHistoria.tsx         (novo)
components/wizard/StepUniverso.tsx         (renomear de Step2Universo)
components/wizard/StepConstrucao.tsx       (novo — wrapper)
components/wizard/StepExpansoes.tsx        (novo)
components/wizard/StepPlano.tsx            (novo)
components/wizard/StepCheckout.tsx         (reescrever Step6Checkout)
components/wizard/PreviewVivo.tsx          (novo)
components/dashboard/PersonalizarDrawer.tsx (novo)
app/api/wizard/gerar-linha-do-tempo/route.ts (novo)
app/api/wizard/gerar-conquistas/route.ts     (novo)
```

### Modificar
```
app/criar/page.tsx                          (reescrever fluxo)
components/wizard/WizardShell.tsx           (total steps, fases)
app/api/presentes/route.ts                  (novos campos)
app/api/presentes/[id]/route.ts             (novos campos)
app/api/pagbank/checkout/route.ts           (nova lógica de preços)
app/api/pagbank/webhook/route.ts            (gerar linha_tempo + conquistas)
app/api/wizard/sugestao-carta/route.ts      (novos campos no prompt)
components/dashboard/PresenteCard.tsx       (botão Personalizar)
components/experiencia/ExperienciaAmOri.tsx (lógica v1/v2)
```

### Remover (após Fase 7 confirmada)
```
components/wizard/Step1Criador.tsx
components/wizard/Step1Casal.tsx
components/wizard/Step2Destinatario.tsx
components/wizard/Step4Carta.tsx
components/wizard/Step5Revisao.tsx
components/wizard/Step7Conquistas.tsx
components/wizard/Step8Revisao.tsx
```

---

*Documento gerado em 2026-05-23. Atualizar status de cada fase à medida que implementar.*
