# SKILL — ORI SaaS Platform
## Arquitetura, Padrões e Regras Anti-Erro
### Versão: 1.0 | Stack: Next.js 15 + Supabase + PagBank + Zod + shadcn/ui
## 0. ORIGEM DAS DECISÕES (leia antes de tudo)

Esta skill é um documento **vivo** que reflete decisões do projeto na data da versão. **Não é dogma.**

### Como esta skill foi construída

| Decisão | Origem | Quem pode alterar |
|---------|--------|-------------------|
| Fluxo emocional, etapas, narrativa do Ori, planos de preço (R$79/R$109), add-ons, universos visuais, textos do Ori, remoção de email do destinatário, módulos fixos | **Plano Técnico v2.0 do produto** — definido pelo time de produto | Você (dono do produto) |
| Draft na Etapa 0 (vs Etapa 2), schema_version como fonte única de verdade, telefone só dígitos no banco, preço calculado no backend, upload direto pro Supabase Storage, webhook idempotente, next/dynamic em vez de React.lazy, compressão client-side de imagens, migração V1→V2, idempotência de pagamento | **Análise técnica crítica** — recomendações de arquitetura para evitar bugs em produção | Pode ser revisado por dev sênior, mas alterar exige justificativa técnica |
| Stack fixo (Next.js 15, Supabase, shadcn/ui, React Hook Form, Zod, Framer Motion) | **Stack atual do projeto** — definido pelo time de engenharia | Você + dev lead |
| Estrutura de pastas, nomenclatura de arquivos, contratos de API, tipos TypeScript | **Derivação técnica** do plano de produto + stack | Dev lead |

### Regras de versionamento desta skill

- **Versão X.0** = redesign arquitetural (ex: v1.0 → v2.0 quando mudar stack)
- **Versão X.Y** = decisão de produto alterada (ex: v1.1 se mudar preço dos planos)
- **Versão X.Y.Z** = ajuste técnico (ex: v1.0.1 se corrigir rate limit)

### Como alterar uma decisão

1. **Decisão de produto** (você decide): edita o plano técnico → atualiza a skill → justifica na seção 11
2. **Decisão técnica** (dev decide): abre discussão com justificativa técnica → aprovação → atualiza a skill
3. **Nunca** altere código sem atualizar a skill. A skill é a fonte única de verdade.

### Decisões que ainda estão em aberto (não fixadas)

As seguintes decisões foram identificadas como **não definitivas** e podem mudar sem revisão arquitetural:
- Nome exato dos universos visuais (12 propostos, podem ser renomeados)
- Textos exatos das reações do Ori (podem ser ajustados por copywriter)
- Cores e gradientes específicos de cada universo
- Badge "Mais escolhido" no Ori+ (pode ser removido ou trocado)
- Limite de caracteres das cartas (5000 chars proposto, pode ajustar)

---



---

## 1. STACK FIXO (não muda sem aprovação arquitetural)

| Camada | Tecnologia | Versão Mínima |
|--------|-----------|---------------|
| Framework | Next.js (App Router) | 15.x |
| Runtime | Node.js | 20.x |
| DB / Auth / Storage | Supabase | @supabase/ssr 0.6+ |
| UI | shadcn/ui + Tailwind CSS | 3.x |
| Forms | React Hook Form + Zod | 7.x / 3.x |
| Animações | Framer Motion | 11.x |
| Pagamentos | PagBank API REST (fetch) | — |
| Fonte | Inter (Google Fonts) | — |

**Proibido adicionar sem revisão:** bibliotecas de UI pesadas (Material UI, Chakra), ORMs (Prisma — usamos Supabase Client direto), state managers (Redux, Zustand — use React Context + Hook Form).

---

## 2. ESTRUTURA DE PASTAS (obrigatório seguir)

```
app/
  (auth)/
    login/page.tsx
    register/page.tsx           # ← coleta nome + telefone + nasc_dia_mes
    redefinir-senha/page.tsx    # ← tema wizard-theme (light romantic)
  (wizard)/
    criar/page.tsx              # ← WizardShell + 10 steps
  (experiencia)/
    p/[hash]/page.tsx           # ← templateRouter + PresenteContext
  api/
    auth/
      profile/route.ts          # GET + PATCH (full_name, nasc_dia_mes, telefone)
      register/route.ts         # ← salva nome e telefone em profiles
    presentes/
      route.ts                  # POST (novos campos v2)
      [id]/
        route.ts                # PATCH (todos os campos v2)
        fotos/route.ts          # POST (valida limite de fotos por plano)
        resumo/route.ts         # GET (retorna preço total calculado pelo backend)
    wizard/
      sugestao-carta/route.ts   # POST (prompt usa momento_tipo + como_conheceram)
      gerar-linha-do-tempo/route.ts  # POST (disparado por webhook)
      gerar-conquistas/route.ts      # POST (disparado por webhook)
    pagbank/
      checkout/route.ts         # POST (calcula total com addons)
      webhook/route.ts          # POST (idempotente, verifica status_pagamento)

components/
  wizard/
    WizardShell.tsx             # ← totalSteps = 10, barra de progresso por fases
    StepAbertura.tsx            # Etapa 0 — impacto emocional
    StepMomento.tsx             # Etapa 1 — tipo + subtipo condicional
    StepHistoria.tsx            # Etapa 2 — criador (pre-filled) + destinatário
    StepUniverso.tsx            # Etapa 3 — grid de universos
    StepConstrucao.tsx          # Etapa 4 — wrapper 4.1/4.2/4.3
    StepConstrucaoFotos.tsx     # Sub-etapa 4.1
    StepConstrucaoPlaylist.tsx  # Sub-etapa 4.2
    StepConstrucaoCartas.tsx    # Sub-etapa 4.3
    StepExpansoes.tsx           # Etapa 5 — 3 expansões, uma por vez
    StepPlano.tsx               # Etapa 6 — 2 cards emocionais
    StepCheckout.tsx            # Etapa 7 — tela emocional + PIX/cartão
    PreviewVivo.tsx             # Mockup lateral (desktop) / modal (mobile)
  experiencia/
    templateRouter.tsx          # ← next/dynamic, ssr: false
    context.ts                  # PresenteContext + normalizarParaContexto()
    templates/
      _base/index.tsx           # Template funcional documentado
      romantico/index.tsx       # Template principal (migração de ExperienciaAmOri)
  dashboard/
    PresenteCard.tsx            # ← botão "Personalizar"
    PersonalizarDrawer.tsx      # Abas: Linha do Tempo / Conquistas / Cartas

lib/
  presenteConfig.ts           # PLANO_PRECOS, PLANO_LIMITE_FOTOS, ADDON_PRECOS
  oriReacoes.ts               # Todas as frases pré-programadas do Ori
  wizardData.ts               # Tipos WizardData v2 + função migrarV1paraV2()
  pagbankClient.ts            # Client fetch tipado com Zod para PagBank API
  astrologia.ts               # calcularSigno(mmdd: string): string
  supabaseClient.ts           # Singleton client (server + browser)

hooks/
  useWizard.ts                # Estado global do wizard + persistência
  useProfile.ts               # Busca full_name, nasc_dia_mes, telefone do perfil

supabase/
  migrations/
    009_redesign_wizard.sql   # ← INCREMENTAL. Nunca DROP de dados legados.
```

---

## 3. BANCO DE DADOS — REGRAS DE OURO

### 3.1 Migrations são INCREMENTAIS e IRREVERSÍVEIS

- **NUNCA** faça `DROP TABLE`, `DROP COLUMN`, `DROP CONSTRAINT` sem primeiro migrar dados.
- **NUNCA** altere uma migration já aplicada em produção. Crie uma nova (`010_fix_...sql`).
- Sempre adicione `IF NOT EXISTS` e `IF EXISTS`.

### 3.2 Schema Versioning (obrigatório)

```sql
-- Toda tabela que sofre redesign deve ter:
ALTER TABLE presentes ADD COLUMN schema_version INT DEFAULT 1;
-- Novos registros: schema_version = 2
```

**Fonte única de verdade para v1 vs. v2:**
```typescript
// NUNCA inferir versão por conteúdo de campo.
// SEMPRE usar schema_version.
const isV2 = presente.schema_version === 2;
const isV1 = presente.schema_version === 1;
```

### 3.3 Constraints de CHECK em enums — EVITAR

**NÃO faça:**
```sql
ALTER TABLE presentes ADD CONSTRAINT check_tipo ...;
```

**Faça:**
```sql
-- Deixe o campo como TEXT livre
-- Valide o enum no Zod da API (server-side)
-- Valide no frontend (client-side)
```

Motivo: enums de negócio mudam a cada redesign. Banco não é lugar para business rules voláteis.

### 3.4 Novos campos sempre com DEFAULT

```sql
ALTER TABLE presentes
  ADD COLUMN IF NOT EXISTS addon_ceu_estelar BOOLEAN NOT NULL DEFAULT false;
```

Isso garante que registros antigos não quebrem.

---

## 4. WIZARDDATA V2 — CONTRATO DE ESTADO

### 4.1 Estrutura Typescript (fonte única)

```typescript
export interface WizardData {
  // ETAPA 1 — O Momento
  momento_tipo: 'pedido_especial' | 'comemorar_data' | 'outro' | '';
  momento_subtipo: string;
  momento_outro_texto: string;

  // ETAPA 2 — A História
  nome_criador: string;
  nasc_criador: string;          // MM-DD
  signo_criador: string;
  nome_destinatario: string;
  apelido_destinatario: string;
  nasc_destinatario: string;     // MM-DD
  signo_destinatario: string;
  marco_zero_data: string;       // YYYY-MM-DD
  data_entrega: string;           // YYYY-MM-DD
  cidade_encontro: string;
  como_conheceram: string;        // max 300 chars

  // ETAPA 3 — Universo
  config_universo: {
    universo_principal: string;
    universos_secundarios: string[];
  };
  metadados_casal: {
    personalidades: string[];
    hobbies: string[];
    estilo_ambiente?: string;
    time_futebol?: string;
    nome_pet?: string;
    jogo_favorito?: string;
    anime_favorito?: string;
    veiculo?: string;
    artista_musical?: string;
    lugar_viagem?: string;
  };

  // ETAPA 4 — Construção
  fotos_ids: string[];
  playlist: { url: string; tipo: 'spotify' | 'manual' | 'link'; musicas?: string[] } | null;
  carta_abertura_texto: string;
  carta_abertura_assinatura: string;
  carta_final_texto: string;
  carta_final_assinatura: string;

  // ETAPA 5 — Expansões
  addon_jornada: boolean;
  addon_ceu_estelar: boolean;
  addon_momento_final: boolean;
  momento_final_pergunta: string;
  momento_final_label_sim: string;
  momento_final_label_nao: string;

  // ETAPA 6 — Plano
  plano_tipo: 1 | 2;
}
```

### 4.2 Migração de estado V1 → V2 (obrigatória no useWizard)

```typescript
export function migrarWizardDataV1paraV2(data: any): WizardData {
  const v2: WizardData = {
    // Defaults seguros para TODOS os campos novos
    momento_tipo: data.tipo_presente ? mapearTipoV1paraV2(data.tipo_presente) : '',
    momento_subtipo: '',
    momento_outro_texto: '',
    nome_criador: data.nome_criador || '',
    nasc_criador: data.nasc_criador || '',
    signo_criador: data.signo_criador || '',
    nome_destinatario: data.nome_destinatario || '',
    apelido_destinatario: data.metadados_casal?.apelido || '',
    nasc_destinatario: data.nasc_destinatario || '',
    signo_destinatario: data.signo_destinatario || '',
    marco_zero_data: data.marco_zero_data || '',
    data_entrega: data.data_entrega || '',
    cidade_encontro: data.cidade_encontro || '',
    como_conheceram: data.textos_abertos?.como_conheceram || '',
    config_universo: data.config_universo || { universo_principal: '', universos_secundarios: [] },
    metadados_casal: data.metadados_casal || { personalidades: [], hobbies: [] },
    fotos_ids: data.fotos_ids || [],
    playlist: data.playlist || null,
    carta_abertura_texto: data.carta_texto || '',
    carta_abertura_assinatura: data.carta_assinatura || '',
    carta_final_texto: data.carta_final_texto || '',
    carta_final_assinatura: data.carta_final_assinatura || '',
    addon_jornada: data.addon_jogo || false,
    addon_ceu_estelar: false,
    addon_momento_final: data.proposta?.ativa || false,
    momento_final_pergunta: data.proposta?.texto || '',
    momento_final_label_sim: 'Sim',
    momento_final_label_nao: 'Não',
    plano_tipo: data.plano_tipo === 3 ? 2 : (data.plano_tipo || 1),
  };
  return v2;
}
```

**Regra:** Todo `useWizard` deve chamar `migrarWizardDataV1paraV2()` no `useEffect` de inicialização, antes de renderizar qualquer step.

### 4.3 Draft é criado na ETAPA 0 (não na 2)

```typescript
// useWizard.ts
const criarDraft = async () => {
  const res = await fetch('/api/presentes', {
    method: 'POST',
    body: JSON.stringify({
      status: 'rascunho',
      schema_version: 2,
      // campos vazios, preenchidos depois via PATCH
    })
  });
  const { id } = await res.json();
  setPresenteId(id);
};
```

**Motivo:** Upload de fotos (Etapa 4) precisa de `presenteId`. Se o draft só existe na Etapa 2, o upload quebra.

---

## 5. API ROUTES — REGRAS DE OURO

### 5.1 Toda API valida com Zod (sem exceção)

```typescript
import { z } from 'zod';

const patchProfileSchema = z.object({
  full_name: z.string().min(1).max(100).optional(),
  nasc_dia_mes: z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/).optional(),
  telefone: z.string().regex(/^[0-9]{10,11}$/).optional(),
});
```

### 5.2 Telefone — sanitização obrigatória

**Todos os endpoints que recebem telefone devem fazer:**
```typescript
const telefoneLimpo = telefoneRaw.replace(/\D/g, '');
// Só então validar e salvar
```

Isso vale para: `POST /api/auth/register`, `PATCH /api/auth/profile`, `POST /api/presentes`.

### 5.3 Rate Limiting mínimo

```typescript
// PATCH /api/auth/profile
import { Ratelimit } from '@upstash/ratelimit';
const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 m'),
});
```

### 5.4 Upload de fotos — validação server-side de limite

```typescript
// POST /api/presentes/[id]/fotos
const { plano_tipo } = await getPresente(id);
const limite = PLANO_LIMITE_FOTOS[plano_tipo];
const atual = await countFotos(id);

if (atual >= limite) {
  return Response.json({ error: 'Limite de fotos atingido' }, { status: 400 });
}
```

### 5.5 Preço — calculado SEMPRE no backend

**O frontend NUNCA calcula preço.**

```typescript
// GET /api/presentes/[id]/resumo
export async function GET(req, { params }) {
  const presente = await getPresente(params.id);
  const precoBase = PLANO_PRECOS[presente.plano_tipo];
  const addons = [
    presente.addon_jornada && !PLANO_INCLUI_ADDONS[presente.plano_tipo].includes('jornada') ? ADDON_PRECOS.jornada : 0,
    presente.addon_ceu_estelar && !PLANO_INCLUI_ADDONS[presente.plano_tipo].includes('ceu_estelar') ? ADDON_PRECOS.ceu_estelar : 0,
    presente.addon_momento_final ? ADDON_PRECOS.momento_final : 0,
  ];
  const total = precoBase + addons.reduce((a, b) => a + b, 0);
  return Response.json({ precoBase, addons, total });
}
```

O `StepPlano.tsx` consome esse endpoint e só exibe.

### 5.6 Webhook PagBank — IDEMPOTÊNCIA obrigatória

```typescript
// POST /api/pagbank/webhook
export async function POST(req) {
  const body = await req.json();
  const { presente_id, status } = pagbankWebhookSchema.parse(body);

  const presente = await getPresente(presente_id);

  // 1. Idempotência: já foi pago?
  if (presente.status_pagamento === 'PAID') {
    return Response.json({ ok: true, alreadyProcessed: true });
  }

  // 2. Só processa se status é PAID
  if (status !== 'PAID') {
    return Response.json({ ok: true, ignored: true });
  }

  // 3. Ativa presente
  await updatePresente(presente_id, {
    status_pagamento: 'PAID',
    status_ativo: true,
    expira_em: presente.plano_tipo === 2 ? null : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  });

  // 4. Gera conteúdo automático (idempotente)
  await gerarLinhaDoTempo(presente_id);   // verifica se já existe antes de criar
  await gerarConquistas(presente_id);     // verifica se já existe antes de criar

  // 5. Email (não bloqueante)
  sendEmailConfirmacao(presente.email_criador).catch(console.error);

  return Response.json({ ok: true });
}
```

**Regra:** Toda ação no webhook deve ser verificável como "já feita?" antes de executar.

---

## 6. SUPABASE STORAGE — FOTOS

### 6.1 Upload direto do client (não passa pela API)

```typescript
// Client-side
const { data, error } = await supabase.storage
  .from('fotos-presentes')
  .upload(`${presenteId}/${fileName}`, file, {
    upsert: false,
    contentType: file.type,
  });
```

**Motivo:** Evita bug de arquivo corrompido (15 bytes) ao passar por API routes. RLS policy garante segurança.

### 6.2 RLS Policy para fotos

```sql
CREATE POLICY "Usuário só uploada no próprio presente"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'fotos-presentes' AND
  (storage.foldername(name))[1] IN (
    SELECT id::text FROM presentes WHERE user_id = auth.uid()
  )
);
```

### 6.3 Transformação de imagem (thumbs)

```typescript
// Para preview de thumbs (não processa no frontend)
const { data } = supabase.storage
  .from('fotos-presentes')
  .getPublicUrl(path, {
    transform: { width: 200, height: 200, resize: 'cover', format: 'webp' }
  });
```

### 6.4 Compressão client-side antes do upload

```typescript
async function compressImage(file: File, maxWidth = 1200, quality = 0.8): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => blob ? resolve(blob) : reject('Falha na compressão'), 'image/webp', quality);
    };
    img.src = URL.createObjectURL(file);
  });
}
```

**Regra:** Toda foto passa por `compressImage()` antes do `supabase.storage.upload()`. Limite de 5MB por arquivo no input.

---

## 7. TEMPLATES / EXPERIÊNCIA DO DESTINATÁRIO

### 7.1 Router com next/dynamic (nunca React.lazy)

```typescript
// components/experiencia/templateRouter.tsx
import dynamic from 'next/dynamic';
import { TemplateSkeleton } from './TemplateSkeleton';

const TEMPLATES: Record<string, any> = {
  romantico: dynamic(() => import('./templates/romantico'), {
    ssr: false,
    loading: () => <TemplateSkeleton />,
  }),
  // novo template = 1 linha aqui
};

export function TemplateRouter({ ctx }: { ctx: PresenteContext }) {
  const Template = TEMPLATES[ctx.universo] || TEMPLATES.romantico;
  return <Template ctx={ctx} />;
}
```

### 7.2 PresenteContext — contrato de dados

```typescript
// components/experiencia/context.ts
export interface PresenteContext {
  meta: {
    schema_version: number;
    universo: string;
    plano_tipo: number;
  };
  destinatario: {
    nome: string;
    apelido: string;
    signo: string;
  };
  criador: {
    nome: string;
  };
  marco_zero_data: string;
  data_entrega: string | null;
  cidade_encontro: string;
  como_conheceram: string;
  fotos: { url: string; thumb: string }[];
  playlist: { url: string; musicas?: string[] } | null;
  carta_abertura: { texto: string; assinatura: string };
  carta_final: { texto: string; assinatura: string };
  addons: {
    jornada: boolean;
    ceu_estelar: boolean;
    momento_final: boolean;
  };
  momento_final?: {
    pergunta: string;
    label_sim: string;
    label_nao: string;
  };
  // Módulos sempre ativos em v2
  modulos: {
    flip_cards: true;
    curiosidades_data: true;
    modo_destino: true;
    linha_tempo: boolean;      // true se tem marcos
    conquistas: boolean;         // true se tem conquistas
  };
}
```

### 7.3 Normalização v1/v2

```typescript
export function normalizarParaContexto(presente: any): PresenteContext {
  const isV2 = presente.schema_version === 2;

  return {
    meta: {
      schema_version: presente.schema_version || 1,
      universo: presente.config_universo?.universo_principal || 'romantico',
      plano_tipo: presente.plano_tipo || 1,
    },
    // ... campos mapeados de v1 ou v2 conforme schema_version
    modulos: isV2 ? {
      flip_cards: true,
      curiosidades_data: true,
      modo_destino: true,
      linha_tempo: (presente.linha_tempo?.length || 0) > 0,
      conquistas: (presente.conquistas?.length || 0) > 0,
    } : {
      // v1: respeita modulos_ativos
      flip_cards: presente.modulos_ativos?.flip_cards || false,
      curiosidades_data: presente.modulos_ativos?.curiosidades_data || false,
      modo_destino: presente.modulos_ativos?.modo_destino || false,
      linha_tempo: presente.modulos_ativos?.linha_tempo || false,
      conquistas: presente.modulos_ativos?.conquistas || false,
    },
  };
}
```

---

## 8. PAGBANK — INTEGRAÇÃO

### 8.1 Client HTTP tipado

```typescript
// lib/pagbankClient.ts
import { z } from 'zod';

const PAGBANK_BASE = 'https://api.pagbank.com';
const PAGBANK_TOKEN = process.env.PAGBANK_TOKEN!;

const checkoutResponseSchema = z.object({
  id: z.string(),
  links: z.array(z.object({
    rel: z.string(),
    href: z.string(),
  })),
});

export async function criarCheckout(payload: CheckoutPayload) {
  const res = await fetch(`${PAGBANK_BASE}/checkouts`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${PAGBANK_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`PagBank checkout failed: ${error}`);
  }

  const data = await res.json();
  return checkoutResponseSchema.parse(data);
}
```

### 8.2 Payload de checkout

```typescript
interface CheckoutPayload {
  reference_id: string;        // presente_id
  customer: {
    name: string;
    email: string;
    tax_id: string;            // CPF
  };
  items: [{
    name: string;
    quantity: 1;
    unit_amount: number;       // em CENTAVOS (R$ 79,00 = 7900)
  }];
  notification_urls: string[]; // webhook URL
  redirect_url?: string;         // pós-pagamento
}
```

**Regra:** `unit_amount` é sempre em **centavos**. Nunca envie float.

---

## 9. UX / UI — REGRAS FIXAS

### 9.1 Etapa 0 (Abertura) — fundo escuro, exceção visual

```css
/* Única tela que não usa wizard-theme creme */
.step-abertura {
  background: linear-gradient(180deg, #0a0a0f 0%, #1a1a2e 100%);
  color: #f5f5f5;
}
```

### 9.2 Preview Vivo — usa template real, não mockup paralelo

**NÃO construa um componente de mockup separado.**
**Use o próprio `TemplateRomantico` com `ctx` preenchido parcialmente.**

```typescript
<PreviewVivo>
  <TemplateRomantico ctx={ctxParcial} modo="preview" />
</PreviewVivo>
```

### 9.3 Ori reage — frases pré-programadas (não IA)

```typescript
// lib/oriReacoes.ts
export const ORI_REACOES = {
  momento_pedido_especial: "Entendi… então isso aqui precisa ser inesquecível.",
  momento_comemorar_data: "Agora quero entender qual capítulo da história de vocês estamos celebrando.",
  momento_outro: "Me conta rapidamente o que torna esse momento tão importante.",
  // ... todas as frases do plano
} as const;
```

### 9.4 Expansões — comportamento de seleção

```typescript
// StepExpansoes.tsx
// Estado por expansão: 'pendente' | 'selecionado' | 'pulado'
type ExpansaoStatus = 'pendente' | 'selecionado' | 'pulado';

const [expansoes, setExpansoes] = useState<Record<string, ExpansaoStatus>>({
  jornada: 'pendente',
  ceu_estelar: 'pendente',
  momento_final: 'pendente',
});

// Usuário pode desmarcar clicando novamente no "Adicionar"
// Botão alterna entre "Adicionar" (pendente) e "Remover" (selecionado)
```

---

## 10. CHECKLIST ANTI-ERRO — ANTES DE CADA DEPLOY

- [ ] Migration testada localmente com `supabase db push --dry-run`
- [ ] Dados legados verificados (nenhum valor fora do novo enum)
- [ ] `schema_version` preenchido em todos os registros de teste
- [ ] Upload de foto testado com 8 fotos (limite Ori) e 15 fotos (limite Ori+)
- [ ] Compressão de imagem ativa (nenhuma foto > 2MB no storage)
- [ ] Webhook testado com evento `PAID` duplicado (deve ser idempotente)
- [ ] Webhook testado com evento `CANCELLED` (deve ignorar)
- [ ] Preço calculado no backend = preço exibido no frontend (sem diferença de centavo)
- [ ] Presente v1 aberto em `/p/[hash]` sem regressão visual
- [ ] Presente v2 aberto em `/p/[hash]` com todos os módulos ativos
- [ ] F5 em cada etapa do wizard não perde dados
- [ ] Countdown de `data_entrega` mostra dias corretos em timezone São Paulo
- [ ] Telefone salvo no banco tem apenas dígitos (regex `^[0-9]{10,11}$`)
- [ ] `next/dynamic` usado para templates (não `React.lazy`)
- [ ] Build passa sem erros (`next build`)
- [ ] Lighthouse performance > 70 em mobile

---

## 11. DECISÕES DO PROJETO (classificadas por origem)

### 11.1 Decisões de Produto (você decide, eu documento)

| Decisão | Valor | Origem |
|---------|-------|--------|
| Fluxo do wizard | 10 steps técnicos, 7 etapas emocionais | Plano Técnico v2.0 |
| Etapa 0 (Abertura) | Impacto emocional, fundo escuro, partículas CSS | Plano Técnico v2.0 |
| Etapas emocionais | O Momento → A História → Universo → Construção → Expansões → Plano → Checkout | Plano Técnico v2.0 |
| Ori reage | Frases pré-programadas em `lib/oriReacoes.ts` (não IA em tempo real) | Plano Técnico v2.0 |
| Linha do Tempo | Auto-gerada pós-pagamento + editável no dashboard | Plano Técnico v2.0 |
| Conquistas | Auto-gerada pós-pagamento + editável no dashboard | Plano Técnico v2.0 |
| Email destinatário | Removido do wizard (não coletado) | Plano Técnico v2.0 |
| Layout de galeria | Removido (sem seleção de layout) | Plano Técnico v2.0 |
| Módulos opcionais | Eliminados — todos incluídos em qualquer plano v2 | Plano Técnico v2.0 |
| Planos | 2 (Ori R$79 / Ori+ R$109) — legado plano 3 mantido em BD | Plano Técnico v2.0 |
| Add-ons | Jornada R$19, Céu R$19, Momento Final R$27 | Plano Técnico v2.0 |
| Preview vivo | Mockup visual lateral (desktop) / modal (mobile) | Plano Técnico v2.0 |
| Universos | 12 temas visuais | Plano Técnico v2.0 |
| Cartas | Abertura (lacrada) + Final (encerramento) | Plano Técnico v2.0 |
| Expansões | Uma por vez, card grande, preview visual, preço discreto | Plano Técnico v2.0 |

> **Nota:** Estas decisões podem ser alteradas por você a qualquer momento. Alterar exige atualizar o plano técnico e esta skill.

### 11.2 Decisões Técnicas (recomendações de arquitetura para evitar bugs)

| Decisão | Valor | Por quê |
|---------|-------|---------|
| Draft criado | Etapa 0 (assim que clica "Começar experiência") | Upload de fotos na Etapa 4 precisa de `presenteId`. Se draft só existe na Etapa 2, upload quebra. |
| schema_version | Campo INT em `presentes`, fonte única para v1/v2 | Inferir versão por conteúdo de campo (ex: `momento_tipo !== null`) é frágil. Campo explícito elimina ambiguidade. |
| Cálculo de preço | Sempre no backend, frontend só exibe | Se preço é calculado em 3 lugares (frontend config, frontend componente, backend), mudança de preço gera cobrança errada. |
| Upload de fotos | Direto para Supabase Storage (não passa por API) | Bug documentado: upload via API route corrompe arquivo (15 bytes). RLS policy garante segurança. |
| Compressão de imagem | Client-side canvas → WebP antes do upload | 15 fotos de 10MB = 150MB. Sem compressão, trava navegador e explode custo de storage. |
| Templates | `next/dynamic` com `ssr: false` | `React.lazy` não funciona no App Router do Next.js. Gera erro de hidratação. |
| Webhook | Idempotente (verifica `status_pagamento` antes de processar) | PagBank pode enviar webhook duplicado. Sem idempotência, presente é ativado 2x, email enviado 2x, linha do tempo duplicada. |
| Telefone | Só dígitos no banco, máscara só no frontend | Se armazena com máscara, busca por telefone falha. Regex `^[0-9]{10,11}$` no banco. |
| data_entrega | String `YYYY-MM-DD` em todo o pipeline | Postgres `date` com timezone pode gerar off-by-one day. Padronizar como string evita bug de countdown. |
| Migração de estado | `migrarWizardDataV1paraV2()` obrigatória no `useWizard` | Usuário com presente em andamento (v1) dá F5 → estado legado → crash se não migrar. |
| Preview vivo | Template real com ctx parcial (não mockup separado) | Mockup paralelo é código duplicado. Toda mudança no template real precisa ser replicada no mockup. |

> **Nota:** Estas decisões são recomendações técnicas para evitar bugs em produção. Podem ser revisadas por dev sênior, mas alterar exige justificativa técnica e testes de regressão.

---

*Skill gerada em 2026-05-24. Atualizar quando houver redesign arquitetural.*
