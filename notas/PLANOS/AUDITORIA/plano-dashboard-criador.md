# PLANO TÉCNICO — DASHBOARD DO CRIADOR v2
## Espaço AmOri | Versão 1.0 | Data: 2026-05-23 | Status: AGUARDANDO IMPLEMENTAÇÃO (pós Fase 5 do wizard v2)

---

## 1. VISÃO ESTRATÉGICA

### Problema atual
O dashboard é funcional mas informacionalmente pobre. O criador sabe que criou um presente, mas:
- Não vê se está ativo ou rascunho (`status_ativo` existe no banco, não é exibido)
- Não sabe qual plano contratou nem quando expira
- Não tem acesso ao código de proteção sem abrir a própria experiência
- Não consegue editar conteúdo após pagar (carta, flip cards, linha do tempo, conquistas)
- Não consegue visualizar o que o destinatário vai ver antes de compartilhar
- Não vê a data de entrega que configurou (campo v2+)
- Os cards são planos: nenhuma foto de capa, nenhum dado de mídia exibido

### Solução
Transformar o dashboard de "lista de projetos" em **centro de controle emocional** — onde o criador acompanha, edita e entende tudo que acontece com a experiência que criou.

### Impacto esperado
- Redução de abandono pós-pagamento (criador sente controle sobre o que entregou)
- Redução de suporte ("qual é o link do meu presente?", "posso mudar a carta?")
- Aumento de compartilhamento (informações de entrega visíveis = urgência emocional)
- Aumento de upgrade (plano e expiração visíveis = momento natural para renovar)

---

## 2. MAPA DE DEPENDÊNCIAS

### Pode implementar AGORA (sem migration 009, sem wizard v2)

| Melhoria | Campos necessários | Disponível? |
|---|---|---|
| Status badge (Rascunho / Ativo / Expirado) | `status_ativo`, `expira_em` | ✅ banco |
| Plano exibido (Ori / Ori+ / Legado) | `plano_tipo` | ✅ banco |
| Data de expiração | `expira_em` | ✅ banco |
| Código de proteção (expandível) | `codigo_protecao` | ✅ banco |
| Foto de capa no card | `fotos[]` (join) | ✅ banco |
| Quantidade de músicas | `playlist_items[]` (join) | ✅ banco |
| Stats ampliadas (ativos, expirando) | derivado dos novos campos | ✅ |
| PersonalizarDrawer — carta de abertura | `carta_texto` | ✅ banco |
| PersonalizarDrawer — flip cards | `flip_cards_gerados` | ✅ banco |
| PreviewEntregavelModal — estrutura base | dados já carregados | ✅ |

### Deve aguardar wizard v2 concluído (migration 009)

| Melhoria | Campos necessários | Status |
|---|---|---|
| Countdown de data de entrega | `data_entrega` | ❌ migration 009 |
| Editar carta final | `carta_final_texto`, `carta_final_assinatura` | ❌ migration 009 |
| Editar Conquistas geradas | `conquistas` auto-geradas pós-pagamento v2 | ❌ wizard v2 |
| Editar Linha do Tempo gerada | `linha_tempo` auto-gerada pós-pagamento v2 | ❌ wizard v2 |
| Preview v2 — sequência de telas correta | depende de `momento_tipo` para detectar v2 | ❌ wizard v2 |

**Regra:** implementar dashboard em 2 ondas. Onda A (agora ou entre fases do wizard). Onda B (Fase 6 do plano wizard v2).

---

## 3. ARQUITETURA ATUAL — MAPA DE LACUNAS

### Fluxo de dados atual
```
DashboardPage
  └── usePresentes()                → GET /api/dashboard
        └── PresenteSummary[]
              ├── hash              ✅ exibido
              ├── nomeCriador       ✅ exibido
              ├── nomeDestinatario  ✅ exibido
              ├── universoPrincipal ✅ exibido (emoji)
              ├── createdAt         ✅ exibido
              ├── media.photos[]    ❌ sempre vazio — API não retorna fotos
              ├── media.songs[]     ❌ sempre vazio — API não retorna músicas
              └── accepted          ✅ exibido
              — status_ativo        ❌ não no hook
              — plano_tipo          ❌ não no hook
              — expira_em           ❌ não no hook
              — codigo_protecao     ❌ não no hook
```

### Campos no banco usados vs. expostos
| Campo | Banco | Hook | Card |
|---|---|---|---|
| link_hash | ✅ | ✅ | ✅ |
| nome_criador | ✅ | ✅ | ✅ |
| nome_destinatario | ✅ | ✅ | ✅ |
| config_universo | ✅ | ✅ (parcial) | ✅ (emoji) |
| created_at | ✅ | ✅ | ✅ |
| accepted (via propostas) | ✅ | ✅ | ✅ |
| status_ativo | ✅ | ❌ | ❌ |
| plano_tipo | ✅ | ❌ | ❌ |
| expira_em | ✅ | ❌ | ❌ |
| codigo_protecao | ✅ | ❌ | ❌ |
| carta_texto | ✅ | ❌ | ❌ |
| flip_cards_gerados | ✅ | ❌ | ❌ |
| marco_zero_data | ✅ | ❌ | ❌ |
| fotos (join) | ✅ | ❌ (vazio) | ❌ |
| playlist_items (join) | ✅ | ❌ (vazio) | ❌ |
| linha_tempo (join) | ✅ | ❌ | ❌ |
| conquistas (join) | ✅ | ❌ | ❌ |

---

## 4. NOVOS TIPOS DE DADOS

### `PresenteSummary` expandido (hook)
```typescript
// hooks/usePresentes.ts

export interface PresenteSummary {
  hash: string
  nomeCriador: string
  nomeDestinatario: string
  universoPrincipal: string
  createdAt: string
  accepted: boolean

  // Novos campos Onda A
  statusAtivo: boolean
  planoTipo: 1 | 2 | 3 | null
  expiraEm: string | null
  codigoProtecao: string | null       // sensível: exibir mascarado até expandir
  fotoCapa: string | null              // primeira foto (url_storage)
  totalMusicas: number
  totalFotos: number
  marcaZeroData: string | null         // para preview do contador

  // Novos campos Onda B (v2+, null até migration 009)
  dataEntrega: string | null
}
```

---

## 5. MUDANÇAS NA API

### 5.1 GET `/api/dashboard` — expandir payload

**Arquivo:** `app/api/dashboard/route.ts`

**Query expandida:**
```typescript
const presentes = await db
  .from('presentes')
  .select(`
    id,
    link_hash,
    nome_criador,
    nome_destinatario,
    config_universo,
    status_ativo,
    plano_tipo,
    expira_em,
    codigo_protecao,
    marco_zero_data,
    created_at,
    fotos(url_storage),
    playlist_items(id)
  `)
  .eq('usuario_id', user.id)
  .order('created_at', { ascending: false })
```

**Payload por entrada:**
```typescript
entries[hash] = {
  project: {
    id: p.id,
    slug: hash,
    sender_name: p.nome_criador,
    recipient_name: p.nome_destinatario,
    theme: (config.principal as string) ?? 'romantico',
    created_at: p.created_at,
  },
  // ─── NOVOS CAMPOS ───
  status_ativo: p.status_ativo ?? false,
  plano_tipo: p.plano_tipo ?? null,
  expira_em: p.expira_em ?? null,
  codigo_protecao: p.codigo_protecao ?? null,
  marco_zero_data: p.marco_zero_data ?? null,
  foto_capa: (p.fotos?.[0] as { url_storage: string } | undefined)?.url_storage ?? null,
  total_fotos: (p.fotos as unknown[])?.length ?? 0,
  total_musicas: (p.playlist_items as unknown[])?.length ?? 0,
  // ─── v2+ ───────────
  data_entrega: null,   // preencher após migration 009
  // ─── COMPAT ─────────
  analytics: null,
  accepted: acceptedSet.has(p.id),
  lovedSongsCount: 0,
  quizResponsesCount: 0,
}
```

### 5.2 PATCH `/api/presentes/[hash]/personalizar` — NOVA ROTA

**Arquivo:** `app/api/presentes/[hash]/personalizar/route.ts`

**Objetivo:** edição pós-pagamento dos campos de conteúdo pelo próprio criador.

**Campos permitidos (Onda A):**
- `carta_texto` — carta de abertura
- `flip_cards_gerados` — JSONB de flip cards customizados

**Campos permitidos (Onda B — pós migration 009):**
- `carta_final_texto`
- `carta_final_assinatura`
- `data_entrega`

**Schema Zod:**
```typescript
import { z } from 'zod'

const PersonalizarSchema = z.object({
  carta_texto: z.string().min(1).max(2000).optional(),
  flip_cards_gerados: z.array(
    z.object({
      frente: z.string().max(120),
      verso: z.string().max(300),
    })
  ).max(6).optional(),
  // v2+ (ignorados silenciosamente se enviados antes da migration):
  carta_final_texto: z.string().max(2000).optional(),
  carta_final_assinatura: z.string().max(120).optional(),
  data_entrega: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Nenhum campo para atualizar' }
)
```

**Segurança:**
- `requireUser()` — deve estar autenticado
- Query por `link_hash + usuario_id` — garante que só o dono edita
- Rate limit: 30 req/h por usuário
- `status_ativo = true` obrigatório — rascunhos não editam conteúdo (ainda não pagaram)
- `revalidateTag(cacheTags.project(hash))` após update

**Resposta:** `{ ok: true }`

### 5.3 GET `/api/presentes/[hash]/preview` — NOVA ROTA

**Arquivo:** `app/api/presentes/[hash]/preview/route.ts`

**Objetivo:** retornar dados suficientes para o PreviewEntregavelModal construir o mockup de telas.

**Retorna:**
```typescript
{
  telas: Array<{
    id: string          // 'abertura' | 'carta' | 'contador' | 'playlist' | 'galeria' | 'flipcards' | 'linhaTempo' | 'modoDestino' | 'mapaEstrelas' | 'jogo' | 'proposta' | 'final'
    label: string       // nome para exibir no mockup
    ativa: boolean      // se aparece na experiência
    preview: string | null  // texto curto ou thumbnail URL para o mockup
  }>
  versao: 'v1' | 'v2'  // detectado via momento_tipo !== null
}
```

**Segurança:** `requireUser()` + dono do presente.

---

## 6. HOOK — `usePresentes` (modificações)

**Arquivo:** `hooks/usePresentes.ts`

### Adições ao `PresenteSummary`
```typescript
export interface PresenteSummary {
  hash: string
  nomeCriador: string
  nomeDestinatario: string
  universoPrincipal: string
  createdAt: string
  accepted: boolean
  // Novos:
  statusAtivo: boolean
  planoTipo: 1 | 2 | 3 | null
  expiraEm: string | null
  codigoProtecao: string | null
  fotoCapa: string | null
  totalMusicas: number
  totalFotos: number
  marcaZeroData: string | null
  dataEntrega: string | null
}
```

### Mapeamento no `fetchPresentes`:
```typescript
const list: PresenteSummary[] = Object.values(res.data).map((entry) => ({
  hash: entry.project.slug,
  nomeCriador: entry.project.sender_name,
  nomeDestinatario: entry.project.recipient_name,
  universoPrincipal: entry.project.theme,
  createdAt: entry.project.created_at,
  accepted: entry.accepted,
  statusAtivo: entry.status_ativo ?? false,
  planoTipo: entry.plano_tipo ?? null,
  expiraEm: entry.expira_em ?? null,
  codigoProtecao: entry.codigo_protecao ?? null,
  fotoCapa: entry.foto_capa ?? null,
  totalMusicas: entry.total_musicas ?? 0,
  totalFotos: entry.total_fotos ?? 0,
  marcaZeroData: entry.marco_zero_data ?? null,
  dataEntrega: entry.data_entrega ?? null,
}))
```

---

## 7. NOVO HOOK — `usePresenteEdit`

**Arquivo:** `hooks/usePresenteEdit.ts`

```typescript
'use client'

import { useState, useCallback } from 'react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

type EditableFields = {
  carta_texto?: string
  flip_cards_gerados?: Array<{ frente: string; verso: string }>
  carta_final_texto?: string
  carta_final_assinatura?: string
  data_entrega?: string
}

export function usePresenteEdit(hash: string) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const save = useCallback(async (fields: EditableFields) => {
    setSaving(true)
    setError(null)
    setSuccess(false)
    try {
      await apiFetch(`/api/presentes/${encodeURIComponent(hash)}/personalizar`, {
        method: 'PATCH',
        body: fields,
      })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError((err as ApiClientError).message ?? 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }, [hash])

  return { save, saving, error, success }
}
```

---

## 8. COMPONENTES — MODIFICAÇÕES E NOVOS

### 8.1 `PresenteCard.tsx` — modificações (Onda A)

**Novos dados recebidos via props:**
```typescript
interface PresenteCardData {
  hash: string
  nomeCriador: string
  nomeDestinatario: string
  universoPrincipal: string
  createdAt: string
  accepted: boolean
  // Novos:
  statusAtivo: boolean
  planoTipo: 1 | 2 | 3 | null
  expiraEm: string | null
  codigoProtecao: string | null
  fotoCapa: string | null
  totalMusicas: number
  totalFotos: number
}
```

**Novos elementos visuais no card:**

#### Status badge (topo direito do header, ao lado do ×)
```
[Ativo]     → wiz-rose background, texto branco
[Rascunho]  → wiz-border background, texto muted
[Expirado]  → vermelho suave (#FEE2E2), texto vermelho
```

Lógica:
```typescript
function getStatus(statusAtivo: boolean, expiraEm: string | null) {
  if (!statusAtivo) return 'rascunho'
  if (expiraEm && new Date(expiraEm) < new Date()) return 'expirado'
  return 'ativo'
}
```

#### Linha de plano + expiração (abaixo do nome, ao lado da data)
```
Plano: Ori · Expira em 6 meses
Plano: Ori+ · Permanente
Plano: Legado · Expira 15/08/2026
```

Mapeamento de plano_tipo:
```typescript
const PLANO_LABEL: Record<number, string> = {
  1: 'Ori',
  2: 'Ori+',
  3: 'Legado',
}
```

#### Foto de capa (thumbnail) — se `fotoCapa` não for null
- Imagem 56×56 px, `rounded-xl`, `object-cover`
- Exibir ao lado esquerdo do título (substitui o emoji do universo quando há foto)
- Usar `next/image` com `unoptimized` para URLs do Supabase Storage que já têm transforms

#### Contador de mídia — linha abaixo dos stats existentes
```
📷 3 fotos  ·  🎵 5 músicas
```
Só exibir se totalFotos > 0 ou totalMusicas > 0.

#### Código de proteção — expandível
Botão discreto: `"🔑 Ver código"` → expande inline mostrando `AMOR2024` em fonte mono.
Razão: é dado sensível, não exibir sem ação explícita.

```typescript
const [showCodigo, setShowCodigo] = useState(false)

// No JSX:
{codigoProtecao && (
  <div>
    <button onClick={() => setShowCodigo(v => !v)} ...>
      🔑 {showCodigo ? 'Ocultar' : 'Ver código de proteção'}
    </button>
    {showCodigo && (
      <div className="font-mono text-sm mt-1 px-3 py-2 rounded-xl ...">{codigoProtecao}</div>
    )}
  </div>
)}
```

#### Botões de ação — adicionar "Personalizar"
Linha de 3 botões:
```
[Ver]   [Personalizar]   [Compartilhar]
```

- "Personalizar" → abre `PersonalizarDrawer`
- Só habilitado se `statusAtivo = true`
- Se `statusAtivo = false`: botão "Finalizar pagamento" → redirect para `/criar?draft=<hash>` (ou outro fluxo a definir)

---

### 8.2 `PersonalizarDrawer.tsx` — NOVO COMPONENTE

**Arquivo:** `components/dashboard/PersonalizarDrawer.tsx`

**Tipo:** Drawer lateral (ou modal bottom-sheet no mobile), animado com Framer Motion.

**Campos Onda A (implementar agora):**

#### Carta de abertura (`carta_texto`)
- Textarea multilinha, max 2000 chars
- Contador de caracteres
- Label: "Carta de abertura" / helper: "Esta é a primeira mensagem que a pessoa vai ler."
- Placeholder: texto atual (se existir) ou "Escreva algo do coração..."

#### Flip Cards customizados (`flip_cards_gerados`)
- Lista de até 6 cards, cada um com "Frente" (120 chars) e "Verso" (300 chars)
- Botão "Adicionar card" (desabilitado ao atingir 6)
- Botão "×" para remover cada card
- Se vazio: helper "Os flip cards padrão foram gerados pelo Ori. Customize-os aqui."

**Campos Onda B (pós wizard v2 — migration 009):**

#### Data de entrega (`data_entrega`)
- Input tipo `date`, mínimo = hoje
- Helper: "O presente vai exibir um countdown para esta data."

#### Carta final (`carta_final_texto` + `carta_final_assinatura`)
- Textarea + input de assinatura
- Só exibir se o add-on "Momento Final" estiver ativo

**UX do drawer:**
- Header fixo: "Personalizar — [NomeDestinatario]"
- Botão salvar no footer fixo: "Salvar alterações"
- Feedback inline após salvar: check verde + "Salvo!" por 3s
- Sem fechar automático ao salvar — criador pode continuar editando
- Fechar pelo X ou clique no overlay

**Estrutura:**
```tsx
<AnimatePresence>
  {open && (
    <motion.div className="fixed inset-0 z-50 flex">
      {/* overlay */}
      <motion.div className="flex-1 bg-black/60" onClick={onClose} />
      {/* drawer */}
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        className="w-full max-w-md bg-[var(--wiz-card)] flex flex-col h-full"
      >
        <header>...</header>
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {/* Seções de edição */}
        </div>
        <footer className="p-4 border-t">
          <button onClick={handleSave}>Salvar alterações</button>
        </footer>
      </motion.aside>
    </motion.div>
  )}
</AnimatePresence>
```

---

### 8.3 `PreviewEntregavelModal.tsx` — NOVO COMPONENTE

**Arquivo:** `components/dashboard/PreviewEntregavelModal.tsx`

**Objetivo:** mostrar ao criador a sequência de telas que o destinatário vai ver — sem renderizar os componentes reais (mockup visual).

**Trigger:** botão "Preview" no PresenteCard (adicionar na linha de botões ou dentro do PersonalizarDrawer).

**Estrutura visual:**
```
[ Modal fullscreen / bottom-sheet ]

Título: "O que [NomeDestinatario] vai ver"

┌─────────────────────┐
│ 1. Abertura         │  ← tela de desbloqueio
│    ✅ Sempre presente│
└─────────────────────┘
┌─────────────────────┐
│ 2. Carta de abertura│
│    ✅ "Meu amor..."  │  ← preview do início do texto (50 chars)
└─────────────────────┘
┌─────────────────────┐
│ 3. Contador         │
│    ✅ Desde 14/02/23 │
└─────────────────────┘
┌─────────────────────┐
│ 4. Playlist         │
│    ✅ 5 músicas      │
└─────────────────────┘
...
┌─────────────────────┐
│ 5. Galeria          │
│    ❌ Sem fotos      │  ← cinza, dashed border
└─────────────────────┘
```

Cada linha tem:
- Número da tela
- Nome da tela
- Badge: ✅ ativo / ❌ inativo (não aparecerá)
- Breve preview do conteúdo (texto truncado, contagem, ou "—")

**Dados:** chamada a `/api/presentes/[hash]/preview` ao abrir.

**Alternativa sem nova rota (mais simples):** calcular localmente com os dados já no `PresenteSummary`. Reduz complexidade — decidir na hora da implementação.

**Mobile:** bottom-sheet com scroll interno, header fixo com botão fechar.

---

### 8.4 `StatCard.tsx` — modificações (Onda A)

**Dashboard page — novos stats:**
```typescript
const totalAtivos = presentes.filter((p) => p.statusAtivo).length
const expirando = presentes.filter((p) => {
  if (!p.expiraEm || !p.statusAtivo) return false
  const dias = Math.ceil((new Date(p.expiraEm).getTime() - Date.now()) / 86_400_000)
  return dias > 0 && dias <= 30
}).length
```

Grid de stats (de 2 para 3 colunas, ou expandir os 2 existentes com `sub`):
```
[❤️ Aceitaram: N]  [✨ Experiências: N]  [⚡ Ativos: N]
```

Ou, se `expirando > 0`, substituir o terceiro por:
```
[⚠️ Expirando: N]  ← highlight amarelo
```

**`StatCard` — adicionar prop `sub`:**
Já existe no componente (`sub?: string`) mas não é passada no dashboard. Usar para exibir:
- "❤️ Aceitaram": sub = "de N experiências" se accepted < total
- "✨ Experiências": sub = "N rascunhos" se statusAtivo falso em algum

---

### 8.5 `DashboardHeader.tsx` — modificações menores (Onda A)

**Adicionar:** contador de "expirando em breve" como notificação discreta.

```tsx
{expirando > 0 && (
  <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}>
    ⚠️ {expirando} expira{expirando > 1 ? 'm' : ''}
  </span>
)}
```

Posição: entre logo e actions.

**Sem mudanças estruturais** — header já está correto.

---

### 8.6 `EmptyDashboard.tsx` — melhoria visual (Onda A)

Adicionar Ori (PNG estático) acima do emoji de carta:
```tsx
<img src="/ori-welcome.png" alt="Ori" className="w-24 h-24 object-contain" />
```

(Condicional: só se o PNG existir — manter fallback atual se assets ainda não foram adicionados)

Melhoria do texto CTA para orientar melhor:
- "Criar minha primeira experiência" → mais descritivo

---

## 9. INTEGRAÇÃO NO `DashboardPage`

### Props expandidas para `PresenteCard`

```tsx
{presentes.map((presente) => (
  <PresenteCard
    key={presente.hash}
    data={{
      hash: presente.hash,
      nomeCriador: presente.nomeCriador,
      nomeDestinatario: presente.nomeDestinatario,
      universoPrincipal: presente.universoPrincipal,
      createdAt: presente.createdAt,
      accepted: presente.accepted,
      // Novos:
      statusAtivo: presente.statusAtivo,
      planoTipo: presente.planoTipo,
      expiraEm: presente.expiraEm,
      codigoProtecao: presente.codigoProtecao,
      fotoCapa: presente.fotoCapa,
      totalMusicas: presente.totalMusicas,
      totalFotos: presente.totalFotos,
    }}
    onRefresh={() => refresh()}
  />
))}
```

### Novos stats calculados

```typescript
const totalAccepted = presentes.filter((p) => p.accepted).length
const totalAtivos = presentes.filter((p) => p.statusAtivo).length
const expirando = presentes.filter((p) => {
  if (!p.expiraEm || !p.statusAtivo) return false
  const dias = Math.ceil((new Date(p.expiraEm).getTime() - Date.now()) / 86_400_000)
  return dias > 0 && dias <= 30
}).length
```

---

## 10. ONDA B — Edição pós-pagamento (Fase 6 do wizard v2)

Esta seção documenta o que é implementado APÓS a migration 009 e o wizard v2 estar em produção.

### 10.1 Linha do Tempo (`linha_tempo`)

**Tabela existente:** `linha_tempo` (relacional via `presente_id`)

No wizard v2, a linha do tempo é auto-gerada pós-pagamento (a partir das datas fornecidas).
No PersonalizarDrawer (Onda B), o criador pode:
- **Editar** título e data de cada entrada existente
- **Adicionar** nova entrada (título + data + emoji opcional)
- **Remover** entrada

**API:** nova rota `PATCH /api/presentes/[hash]/linha-tempo` e `DELETE /api/presentes/[hash]/linha-tempo/[id]`.

### 10.2 Conquistas (`conquistas`)

**Tabela existente:** `conquistas` (relacional via `presente_id`)

No wizard v2, as conquistas são auto-geradas pós-pagamento.
No PersonalizarDrawer (Onda B), o criador pode editar título e descrição de cada conquista. Não pode adicionar nem remover (estrutura é fixa por plano).

**API:** `PATCH /api/presentes/[hash]/conquistas` — atualiza em lote.

### 10.3 Data de entrega (`data_entrega`)

Campo DATE na tabela `presentes` (migration 009).

No PersonalizarDrawer:
- Input de data
- Preview do countdown: "Faltam X dias"

No PresenteCard (Onda B):
- Badge visual abaixo da linha de plano:
  - Faltam > 7 dias: "Entrega em X dias" (verde suave)
  - Faltam 1-7 dias: "Entrega em X dias" (âmbar, destaque)
  - Passou: "Entrega ontem" / "Entrega há X dias" (muted)

### 10.4 Carta final (`carta_final_texto` + `carta_final_assinatura`)

Só para presentes que contrataram o add-on "Momento Final" (`addon_momento_final = true`).
Exibir seção no PersonalizarDrawer com textarea + input de assinatura.

---

## 11. FASES DE IMPLEMENTAÇÃO

### Onda A — Pode começar agora

**Duração estimada: 2-3 dias**

#### Fase A1 — Backend (1 dia)
1. Expandir `GET /api/dashboard` com novos campos no select e payload
2. Criar `PATCH /api/presentes/[hash]/personalizar`
3. Criar `GET /api/presentes/[hash]/preview` (opcional, pode ser calculado no client)
4. Atualizar interface `DashboardResponse` para tipar novos campos

**Critério de saída:** build passa, dados novos chegam no dashboard sem quebrar o existente.

#### Fase A2 — Hook (0.5 dia)
1. Expandir `PresenteSummary` com novos campos
2. Expandir mapeamento em `fetchPresentes`
3. Criar `usePresenteEdit`

**Critério de saída:** `PresenteSummary.statusAtivo` tipado e preenchido corretamente.

#### Fase A3 — PresenteCard rico (1 dia)
1. Expandir props de `PresenteCardData`
2. Adicionar: status badge, linha de plano, foto de capa, contador de mídia, código de proteção expandível
3. Adicionar botão "Personalizar" (abre drawer) + lógica de disabled para rascunhos
4. Passar novos campos do `DashboardPage`

**Critério de saída:** card exibe status, plano, expiração, foto e código. Nenhum campo quebrado para presentes v1 sem os novos dados.

#### Fase A4 — PersonalizarDrawer (1 dia)
1. Criar `PersonalizarDrawer.tsx`
2. Conectar ao `usePresenteEdit`
3. Campos: carta_texto + flip_cards_gerados
4. Testar: salvar, feedback visual, edge case de presente sem carta

**Critério de saída:** criador consegue editar carta e flip cards de um presente ativo.

#### Fase A5 — PreviewEntregavelModal (0.5 dia)
1. Criar `PreviewEntregavelModal.tsx`
2. Calcular telas localmente (sem nova rota de API)
3. Exibir sequência com ativo/inativo baseado nos dados do PresenteSummary

**Critério de saída:** modal abre com lista correta de telas para pelo menos 2 presentes de teste com dados diferentes.

#### Fase A6 — Stats e DashboardPage (0.5 dia)
1. Calcular `totalAtivos` e `expirando`
2. Atualizar grid de stats (3 cards)
3. Adicionar notificação no DashboardHeader se `expirando > 0`
4. Melhorar EmptyDashboard

**Critério de saída:** dashboard exibe 3 stats corretos, notificação aparece quando existe presente expirando em 30 dias.

---

### Onda B — Fase 6 do wizard v2 (aguarda migration 009)

**Duração estimada: 2 dias**

1. Expandir `PersonalizarDrawer` com: data_entrega, carta_final_*, linha_tempo editor, conquistas editor
2. Adicionar badge de countdown de entrega no PresenteCard
3. Criar rotas `PATCH /api/presentes/[hash]/linha-tempo` e `PATCH /api/presentes/[hash]/conquistas`
4. Conectar novos campos no hook e no payload da API

---

## 12. SEGURANÇA

| Rota | Auth | Owner check | Rate limit |
|---|---|---|---|
| GET /api/dashboard | requireUser() | eq usuario_id | 120 req / 5min |
| PATCH /api/presentes/[hash]/personalizar | requireUser() | eq usuario_id | 30 req / h |
| GET /api/presentes/[hash]/preview | requireUser() | eq usuario_id | 60 req / h |
| PATCH /api/presentes/[hash]/linha-tempo | requireUser() | eq usuario_id | 30 req / h |
| PATCH /api/presentes/[hash]/conquistas | requireUser() | eq usuario_id | 30 req / h |

**Nunca expor** `codigo_protecao` sem autenticação — é a senha do presente.

---

## 13. COMPATIBILIDADE v1

Presentes v1 (sem `momento_tipo`) continuam funcionando no dashboard sem mudanças visuais drásticas.

Defaults seguros para campos novos:
- `statusAtivo`: false se `status_ativo` null no banco → badge "Rascunho"
- `planoTipo`: null → não exibir linha de plano
- `expiraEm`: null → não exibir expiração
- `codigoProtecao`: null → não exibir seção de código
- `fotoCapa`: null → usar emoji do universo (comportamento atual)
- `totalFotos`, `totalMusicas`: 0 → não exibir linha de mídia

**Regra:** toda adição é aditiva — nada quebra para presentes existentes.

---

## 14. ARQUIVOS IMPACTADOS

### Modificados
| Arquivo | Mudança |
|---|---|
| `app/api/dashboard/route.ts` | Select expandido + payload com novos campos |
| `hooks/usePresentes.ts` | PresenteSummary expandido + mapeamento |
| `app/dashboard/page.tsx` | Props novas para PresenteCard + stats ampliadas |
| `components/dashboard/PresenteCard.tsx` | Status, plano, foto, código, botão personalizar |
| `components/dashboard/DashboardHeader.tsx` | Badge de alerta "expirando" |
| `components/dashboard/EmptyDashboard.tsx` | Texto melhorado + Ori PNG condicional |
| `components/dashboard/StatCard.tsx` | Prop `sub` já existe — só usar nos cards |

### Criados
| Arquivo | Descrição |
|---|---|
| `app/api/presentes/[hash]/personalizar/route.ts` | PATCH — edição pós-pagamento |
| `app/api/presentes/[hash]/preview/route.ts` | GET — dados para o preview modal (opcional) |
| `app/api/presentes/[hash]/linha-tempo/route.ts` | PATCH — edição linha do tempo (Onda B) |
| `app/api/presentes/[hash]/conquistas/route.ts` | PATCH — edição conquistas (Onda B) |
| `hooks/usePresenteEdit.ts` | Hook para salvar edições |
| `components/dashboard/PersonalizarDrawer.tsx` | Drawer de edição pós-pagamento |
| `components/dashboard/PreviewEntregavelModal.tsx` | Modal de preview do entregável |

---

## 15. TESTES MANUAIS (CHECKLIST)

### Onda A

- [ ] Presente ativo: badge "Ativo" aparece
- [ ] Presente rascunho: badge "Rascunho" aparece, botão "Personalizar" desabilitado
- [ ] Presente expirado: badge "Expirado" aparece (testar com `expira_em` no passado)
- [ ] Foto de capa: thumbnail aparece se houver foto; emoji aparece se não houver
- [ ] Código de proteção: oculto por padrão, expande ao clicar
- [ ] PersonalizarDrawer: abre, edita carta, salva, feedback visual "Salvo!" aparece
- [ ] PersonalizarDrawer: flip cards — adiciona, remove, edita, salva
- [ ] PersonalizarDrawer: fechar não descarta mudanças não salvas (manter estado no componente)
- [ ] PreviewEntregavelModal: abre, lista telas corretamente para presente com e sem playlist/fotos
- [ ] Stats: 3 cards exibem valores corretos
- [ ] Dashboard vazio: EmptyDashboard com texto melhorado
- [ ] Mobile (320px): drawer ocupa tela toda, botões acessíveis

### Onda B

- [ ] Data de entrega: input aceita data futura, salva, badge de countdown aparece no card
- [ ] Countdown: badge muda de cor nos últimos 7 dias
- [ ] Carta final: só aparece no drawer se addon_momento_final ativo
- [ ] Linha do tempo: editor lista entradas existentes, permite editar e adicionar
- [ ] Conquistas: editor lista conquistas existentes, permite editar título e descrição
