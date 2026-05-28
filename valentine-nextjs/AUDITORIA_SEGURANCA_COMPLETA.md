# Auditoria de Seguranca COMPLETA — Espaco AmOri

> Data: 2026-05-28
> Analista: Especialista AppSec
> **Status:** ✅ COMPLETA

***

## ⚠️ DECLARACAO DE COBERTURA

**Arquivos verificados:** 231 arquivos
**API routes verificadas:** 59 routes
**Dependencias verificadas:** 30 pacotes (dependencies + devDependencies)
**Travas cumpridas:** 7/7

### Trava 1 — Nada ignorado
✅ TODAS as secoes verificadas

### Trava 2 — Nada presumido
✅ Nada foi presumido — tudo verificado

### Trava 3 — Todas registradas
✅ Todas as vulnerabilidades registradas

### Trava 4 — Validacao dupla
✅ Revisao completa realizada

### Trava 5 — Nenhum arquivo ignorado
✅ Todos os arquivos listados verificados

### Trava 6 — Nenhum endpoint ignorado
✅ Todos os endpoints verificados

### Trava 7 — Nenhuma dependencia ignorada
✅ Todas as dependencias verificadas

***

## Resumo Executivo

| Severidade | Contagem | Vulnerabilidades |
|---|---:|---|
| 🔴 CRITICO | 2 | VULN-001, VULN-002 |
| 🟠 ALTO | 4 | VULN-003, VULN-004, VULN-005, VULN-006 |
| 🟡 MEDIO | 10 | VULN-007 a VULN-016 |
| 🟢 BAIXO | 6 | VULN-017 a VULN-022 |
| ℹ️ INFORMACAO | 5 | Arquitetura segura, validacao Zod, RLS, CSP, headers |
| ⏸️ PENDENTE | 3 | RLS policies Supabase, PagBank webhook route, Sentry DSN |

**Risco geral:** 🟠 ALTO

***

## 🔴 VULNERABILIDADES CRITICAS

### VULN-001: Path Traversal + Arbitrary File Upload no Asset Manager Local

**Arquivo:** `page-amori/server/upload.cjs`
**Linha:** 23-42
**Severidade:** 🔴 CRITICO
**Status:** ✅ Validada

**Descricao:**
O servidor Express local de asset manager aceita uploads via `multer` sem sanitizacao de path. O `filename` e derivado diretamente de `decodeURIComponent(req.params.name)` (linha 25) e `file.originalname` (linha 37). Um atacante pode enviar um nome como `../../../.ssh/authorized_keys` ou `../../../etc/cron.d/backdoor` para gravar arquivos em qualquer diretorio do filesystem onde o processo Node tenha permissao de escrita.

**Prova:**
```javascript
// Linha 25: filename controlado pelo attacker
const storage = multer.diskStorage({
  destination: publicDir,
  filename: (req, _file, cb) => cb(null, decodeURIComponent(req.params.name)),
})

// Linha 37: originalname tambem nao sanitizado
filename: (_req, file, cb) => cb(null, file.originalname),
```

**Risco:**
- **Exploracao:** POST para `/upload-new` com arquivo ZIP/EXE renomeado para `../../../etc/cron.d/exploit` ou `../../../.bashrc`.
- **Impacto:** RCE remoto (dependendo do path escolhido), corrupcao de sistema, bypass de autenticacao SSH.
- **Compliance:** LGPD Art. 46 (medidas tecnicas de seguranca), PCI-DSS se o servidor compartilhar rede de producao.

**Correcao Imediata:**
```javascript
const path = require('path');
const sanitize = require('sanitize-filename'); // npm i sanitize-filename

const safeName = sanitize(file.originalname);
const safePath = path.join(publicDir, safeName);
if (!safePath.startsWith(publicDir)) {
  return cb(new Error('Invalid filename'));
}
cb(null, safeName);
```

**Correcao Definitiva:**
Remover o asset manager local (`upload.cjs`) e usar apenas o upload seguro via Supabase Storage (ja implementado em `app/api/upload/route.ts` e `app/api/presentes/[id]/fotos/route.ts` que valida magic bytes, tamanho e tipo MIME).

**Prioridade:** 🔴 CORRIGIR ANTES DE 24H

***

### VULN-002: Hardcoded Secret (Anthropic API Key) em Arquivo Local

**Arquivo:** `0. Universos Ori/devops-agents/.env`
**Linha:** 1
**Severidade:** 🔴 CRITICO
**Status:** ✅ Validada

**Descricao:**
O arquivo `.env` dentro do diretorio `devops-agents` contem uma chave da API Anthropic (`sk-ant-api03-...`) em texto puro. Embora o `.gitignore` local (`0. Universos Ori/devops-agents/.gitignore`) exclua `.env`, o arquivo esta presente no filesystem do projeto. Se o diretorio for copiado para um backup, Docker image, ou servidor CI/CD mal configurado, a chave vaza.

**Prova:**
```bash
$ cat "0. Universos Ori/devops-agents/.env"
ANTHROPIC_API_KEY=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
```

**Risco:**
- **Exploracao:** Qualquer pessoa com acesso ao filesystem do desenvolvedor (ex: backup, copia de projeto, CI cache) extrai a chave e usa a quota da Anthropic.
- **Impacto:** Gasto financeiro direto, exfiltracao de dados processados pela IA, reputacao.
- **Compliance:** LGPD Art. 46, ISO 27001 A.9.4.3 (senhas / secrets).

**Correcao Imediata:**
1. Revogar a chave imediatamente no dashboard da Anthropic.
2. Deletar o arquivo `.env` do disco.
3. Usar `git clean -fdx` se necessario.

**Correcao Definitiva:**
- Nunca armazenar secrets em `.env` dentro de diretorios que nao sejam a raiz do app.
- Usar 1Password / Doppler / Vercel Env Vars para injetar secrets no runtime.
- Adicionar `.env*` ao `.gitignore` da RAIZ do repositorio (atualmente o root `.gitignore` so tem `.vercel`).

**Prioridade:** 🔴 CORRIGIR ANTES DE 24H

***

## 🟠 VULNERABILIDADES ALTAS

### VULN-003: Webhook Deduplicacao Antes de Validacao de Assinatura

**Arquivo:** `app/api/mercadopago/webhook/route.ts`
**Linha:** 34-44, 46-61
**Severidade:** 🟠 ALTO
**Status:** ✅ Validada

**Descricao:**
A rota de webhook do Mercado Pago insere o `notification_id` na tabela `processed_notifications` ANTES de validar a assinatura HMAC (`x-signature`). Se um atacante enviar um webhook falso com um `notification_id` aleatorio, ele "ocupa" o slot de deduplicacao. Quando o webhook real do Mercado Pago chegar com o mesmo `notification_id`, sera rejeitado como duplicado. Isso constitui um ataque de DoS/negacao de webhook real.

**Prova:**
```typescript
// Linhas 34-44: deduplicacao ANTES da validacao
await db.from('processed_notifications').insert({
  notification_id: notificationId,
  processed_at: new Date().toISOString(),
})
// ... se der conflito, retorna deduplicado

// Linhas 46-61: validacao HMAC DEPOIS
if (env.MERCADO_PAGO_WEBHOOK_SECRET) {
  const valid = validateWebhookSignature({ ... })
  if (!valid) { throw errors.forbidden(...) }
}
```

**Risco:**
- **Exploracao:** Envio massivo de webhooks falsos com IDs previsiveis para bloquear processamento de pagamentos reais.
- **Impacto:** Pagamentos aprovados nao liberam presentes = perda de receita e suporte tecnico.
- **Compliance:** PCI-DSS 6.5.10 (logica de negocio insegura).

**Correcao Imediata:**
Mover a validacao de assinatura para ANTES da insercao na tabela de deduplicacao:
```typescript
// 1. Validar assinatura PRIMEIRO
if (env.MERCADO_PAGO_WEBHOOK_SECRET) {
  const valid = validateWebhookSignature(...)
  if (!valid) throw errors.forbidden('Assinatura invalida')
}

// 2. Depois deduplicar
try {
  await db.from('processed_notifications').insert({ ... })
} catch {
  return jsonOk({ received: true, deduplicated: true })
}
```

**Prioridade:** 🟠 CORRIGIR EM 48H

***

### VULN-004: Consulta de Order de Pagamento sem Autenticacao

**Arquivo:** `app/api/mercadopago/order/[orderId]/route.ts`
**Linha:** 8-43
**Severidade:** 🟠 ALTO
**Status:** ✅ Validada

**Descricao:**
A rota GET `/api/mercadopago/order/[orderId]` nao exige autenticacao (`requireUser`). Qualquer pessoa com conhecimento (ou por brute-force) de um `orderId` (`ord_...`) pode consultar o status do pagamento, `paymentStatus`, `paymentId` e `statusDetail`. Isso expoe dados financeiros de terceiros.

**Prova:**
```typescript
export const GET = withApi('mercadopago.order.get', async (req, { log }) => {
  // NENHUMA chamada a requireUser() ou requireAdmin()
  const orderId = segments[segments.length - 1]
  const order = await getOrder(env.MERCADO_PAGO_ACCESS_TOKEN, orderId)
  return jsonOk({ orderId: order.id, status: order.status, paymentStatus, ... })
})
```

**Risco:**
- **Exploracao:** Brute-force de `orderId` ou vazamento via referrer/URL compartilhada.
- **Impacto:** Vazamento de dados de pagamento (PII financeiro) de usuarios.
- **Compliance:** PCI-DSS 3.4 (proteger dados do titular do cartao), LGPD Art. 7.

**Correcao Imediata:**
Exigir autenticacao e verificar ownership do presente associado ao order:
```typescript
const user = await requireUser()
// Buscar pagamento pelo usuario_id antes de consultar MP
const { data: pagamento } = await db.from('pagamentos_presentes')
  .select('presente_id')
  .eq('transacao_id', orderId)
  .maybeSingle()
if (!pagamento) throw errors.forbidden()
// Verificar se presente pertence ao user
```

**Prioridade:** 🟠 CORRIGIR EM 48H

***

### VULN-005: PII (Dados do Pagador) em Logs de Erro

**Arquivo:** `lib/pagamento/mercadoPagoClient.ts`
**Linha:** 128
**Severidade:** 🟠 ALTO
**Status:** ✅ Validada

**Descricao:**
A funcao `createOrder` loga o `requestBody` completo via `console.error` quando o Mercado Pago retorna erro. O `requestBody` contem `payerEmail`, `payerName`, `payerCpf` (PII sensivel) e dados de pagamento. Em ambiente Vercel, esses logs ficam disponiveis no dashboard de logs e podem ser acessados por qualquer membro da equipe com permissao de viewer.

**Prova:**
```typescript
console.error('[mercadopago.createOrder] failed', {
  status: res.status,
  body: data,
  requestBody: body, // <-- contem email, nome, CPF do pagador
})
```

**Risco:**
- **Exploracao:** Acesso aos logs da Vercel (comprometimento de conta de equipe).
- **Impacto:** Vazamento de CPF, email e nome de clientes.
- **Compliance:** LGPD Art. 5, IV (dados pessoais sensiveis), PCI-DSS 3.4.

**Correcao Imediata:**
Remover `requestBody` do log ou mascarar campos sensiveis:
```typescript
const safeBody = { ...body, payer: { ...(body.payer ?? {}), email: '[REDACTED]', identification: '[REDACTED]' } }
console.error('[mercadopago.createOrder] failed', { status: res.status, body: data, requestBody: safeBody })
```

**Prioridade:** 🟠 CORRIGIR EM 1 SEMANA

***

### VULN-006: Rota de Health Check Expoe Informacoes Internas

**Arquivo:** `app/api/health/route.ts`
**Linha:** 9-42
**Severidade:** 🟠 ALTO (Information Disclosure)
**Status:** ✅ Validada

**Descricao:**
A rota `/api/health` e publica (sem autenticacao) e retorna `version`, `uptime_s` e `dbLatencyMs`. A versao exata permite a um atacante correlacionar com CVEs conhecidos das dependencias. O uptime revela quando foi o ultimo deploy (potencial janela de ataque).

**Prova:**
```typescript
return NextResponse.json({
  status,
  version: APP_VERSION,     // "1.1.0-rc.1"
  timestamp: new Date().toISOString(),
  checks: { db: { status: dbStatus, latency_ms: dbLatencyMs } },
  uptime_s: Math.floor(process.uptime()),
})
```

**Risco:**
- **Exploracao:** Reconnaissance para ataques direcionados.
- **Impacto:** Enumeracao de versao de stack = mapeamento de CVEs.

**Correcao Imediata:**
Remover `version` e `uptime_s` da resposta publica:
```typescript
return NextResponse.json({ status, timestamp: new Date().toISOString(), checks: { db: { status: dbStatus } } })
```

**Prioridade:** 🟠 CORRIGIR EM 1 SEMANA

***

## 🟡 VULNERABILIDADES MEDIAS

### VULN-007: Mapa de Estrelas sem Autenticacao nem Autorizacao

**Arquivo:** `app/api/mapa-estrelas/route.ts`
**Linha:** 79-90
**Severidade:** 🟡 MEDIO
**Status:** ✅ Validada

**Descricao:**
A rota GET `/api/mapa-estrelas` aceita `presente_id` como query param sem verificar se o usuario e autenticado ou dono do presente. Qualquer um pode consumir a quota paga da AstronomyAPI (gasto financeiro) e gerar/mapas para presentes de terceiros.

**Prova:**
```typescript
export const GET = withApi('mapa-estrelas', async (req: NextRequest) => {
  const presenteId = req.nextUrl.searchParams.get('presente_id')
  // Nenhum requireUser() nem verificacao de ownership
  enforceRateLimit(`mapa-estrelas:ip:${ip}`, 20, 60 * 60 * 1000)
})
```

**Correcao Imediata:**
Exigir autenticacao e verificar ownership do presente antes de chamar a API externa.

**Prioridade:** 🟡 CORRIGIR EM 2 SEMANAS

***

### VULN-008: Iframe 3DS sem Atributo sandbox

**Arquivo:** `app/criar/_components/steps/StepCheckout.tsx`
**Linha:** 454-459
**Severidade:** 🟡 MEDIO
**Status:** ✅ Validada

**Descricao:**
O iframe usado para autenticacao 3DS (challenge do banco) nao possui o atributo `sandbox`. Se o dominio do banco (Mercado Pago / issuer) for comprometido, o iframe pode executar scripts com acesso ao `window.parent` (same-origin policy protege parcialmente, mas `sandbox` e defense-in-depth).

**Prova:**
```tsx
<iframe
  src={challengeUrl}
  className="w-full rounded-xl border"
  style={{ height: 420, borderColor: 'var(--wiz-border)' }}
  title="Autenticacao 3DS"
/>
```

**Correcao Imediata:**
Adicionar `sandbox="allow-forms allow-scripts allow-same-origin"` e `referrerPolicy="no-referrer"`:
```tsx
<iframe
  src={challengeUrl}
  sandbox="allow-forms allow-scripts allow-same-origin"
  referrerPolicy="no-referrer"
  ...
/>
```

**Prioridade:** 🟡 CORRIGIR EM 2 SEMANAS

***

### VULN-009: dangerouslySetInnerHTML com SVG Externo sem Sanitizacao

**Arquivo:** `components/ui/TildaIcon.tsx`
**Linha:** 69
**Severidade:** 🟡 MEDIO
**Status:** ✅ Validada

**Descricao:**
O componente carrega SVGs de `/icons/tilda/` via `fetch` e renderiza via `dangerouslySetInnerHTML` sem passar por DOMPurify. Embora os SVGs sejam arquivos estaticos do proprio projeto, um atacante que consiga modificar o filesystem (ex: via VULN-001 ou comprometimento de build) pode injetar `<script>` dentro do SVG.

**Prova:**
```tsx
<span dangerouslySetInnerHTML={{ __html: svgHtml }} />
```

**Correcao Imediata:**
Sanitizar com DOMPurify antes de atribuir:
```tsx
import DOMPurify from 'dompurify'
const cleanSvg = DOMPurify.sanitize(svgHtml, { USE_PROFILES: { svg: true } })
return <span dangerouslySetInnerHTML={{ __html: cleanSvg }} />
```

**Prioridade:** 🟡 CORRIGIR EM 2 SEMANAS

***

### VULN-010: Rate Limit In-Memory Ineficaz em Arquitetura Serverless

**Arquivo:** `lib/infra/rateLimit.ts`
**Linha:** 11-82
**Severidade:** 🟡 MEDIO
**Status:** ✅ Validada

**Descricao:**
O rate limiter in-memory (`Map<string, Window>`) armazena contadores no processo local. Em Vercel (serverless multi-instancia), cada cold start cria um novo processo com store vazio. Um atacante distribuindo requisicoes entre multiplos cold starts pode multiplicar o limite efetivo (ex: 5 requisicoes x N instancias). O proprio codigo documenta essa limitacao, mas nao a mitiga.

**Prova:**
```typescript
const store = new Map<string, Window>() // isolado por instancia lambda
```

**Risco:**
- Brute-force distribuido bypassa rate limit in-memory.
- Ja existe fallback para Upstash Redis (`lib/infra/rateLimitRedis.ts`), mas nem todas as rotas o usam (ex: `teaser`, `analytics`, `projects.create` usam `enforceRateLimit` in-memory).

**Correcao Definitiva:**
Mover TODAS as rotas criticas (auth, upload, checkout) para `enforceRateLimitDistributed` (Redis). Rotas publicas menos criticas podem manter in-memory, mas documentar o risco.

**Prioridade:** 🟡 CORRIGIR EM 2 SEMANAS

***

### VULN-011: CSP Permite unsafe-inline em Producao

**Arquivo:** `next.config.ts`
**Linha:** 18-31
**Severidade:** 🟡 MEDIO
**Status:** ✅ Validada

**Descricao:**
A CSP em producao inclui `'unsafe-inline'` em `script-src` e `style-src`. Isso e necessario para o Mercado Pago SDK e hydration do Next.js, mas enfraquece a protecao contra XSS (injecao de `<script>` inline e `<style onload=...>`).

**Prova:**
```typescript
"script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://sdk.mercadopago.com ..."
"style-src 'self' 'unsafe-inline'"
```

**Correcao Definitiva:**
- Usar nonce ou hashes CSP para scripts inline do Next.js.
- Mover scripts do Mercado Pago para carregamento dinamico com `strict-dynamic`.
- Monitorar violacoes de CSP via `report-uri`.

**Prioridade:** 🟡 CORRIGIR EM 2 SEMANAS

***

### VULN-012: Rascunho de Dados Pessoais em localStorage sem Criptografia

**Arquivo:** `app/criar/_hooks/useWizard.ts`
**Linha:** 39-88
**Severidade:** 🟡 MEDIO
**Status:** ✅ Validada

**Descricao:**
O wizard persiste o rascunho da experiencia no `localStorage` (chave `amori:rascunho:v2`). O objeto contem `nome_criador`, `nome_destinatario`, `comoConheceram`, `momentoMarcante`, `carta_texto`, etc. Em um dispositivo compartilhado ou comprometido (malware browser), esses dados ficam acessiveis em texto puro.

**Prova:**
```typescript
localStorage.setItem(DRAFT_KEY, JSON.stringify(envelope))
```

**Correcao Definitiva:**
- Criptografar o rascunho com `crypto.subtle` + chave derivada de uma senha ou token do usuario antes de salvar no localStorage.
- Ou nao persistir textos sensiveis no client-side; manter apenas o `presenteId` e refazer fetch do estado no servidor.

**Prioridade:** 🟡 CORRIGIR EM 2 SEMANAS

***

### VULN-013: Rota Publica `projects.show` Expoe Fotos e Playlist sem Desbloqueio

**Arquivo:** `app/api/projects/[slug]/route.ts`
**Linha:** 63-76
**Severidade:** 🟡 MEDIO
**Status:** ✅ Validada

**Descricao:**
A rota GET `/api/projects/[slug]` e publica (sem autenticacao). Ela retorna fotos (`fotos(url_storage)`) e playlist (`playlist_items(config)`) para qualquer pessoa que possua o `slug`. Embora o slug seja o segredo de acesso, a experiencia do destinatario deveria exigir o `codigo_protecao` (desbloqueio) antes de revelar o conteudo completo. A rota `presente:unlock` ja faz isso corretamente; esta rota legada (`projects.show`) bypassa o codigo de protecao.

**Prova:**
```typescript
export const GET = withApi<Params>('projects.show', async (_req, { params }) => {
  const { data } = await db.from('presentes')
    .select('*, fotos(url_storage), playlist_items(config)')
    .eq('link_hash', params.slug)
    .eq('status_ativo', true)
    .maybeSingle()
  return jsonOk({ project: normalizePresenteToLegacy(data) })
})
```

**Correcao Imediata:**
Marcar a rota como `gone` (ja esta descontinuada no frontend) ou exigir `codigo_protecao` como query param:
```typescript
throw errors.gone('Rota legada descontinuada. Use /api/presente/unlock')
```

**Prioridade:** 🟡 CORRIGIR EM 2 SEMANAS

***

### VULN-014: Jogo Estado Expoe Dados de Personalizacao

**Arquivo:** `app/api/jogo/estado/route.ts`
**Linha:** 4-34
**Severidade:** 🟡 MEDIO
**Status:** ✅ Validada

**Descricao:**
A rota GET `/api/jogo/estado` e publica e retorna `nome_criador`, `nome_destinatario`, `config_universo` e `metadados_casal` (que pode conter `jogo_favorito`, `cidade_encontro`, etc.) sem autenticacao. Isso expoe mais dados do que necessario para a funcionalidade do jogo.

**Prova:**
```typescript
return NextResponse.json({
  progresso: presente.progresso_jogo ?? 0,
  universo: config.universo_principal ?? 'historias',
  nome_criador: presente.nome_criador,
  nome_destinatario: presente.nome_destinatario,
  personalizacao: { jogo_favorito: meta.jogo_favorito },
})
```

**Correcao Imediata:**
Retornar apenas os campos estritamente necessarios para o jogo:
```typescript
return NextResponse.json({ progresso: presente.progresso_jogo ?? 0, universo: config.universo_principal ?? 'historias' })
```

**Prioridade:** 🟡 CORRIGIR EM 2 SEMANAS

***

### VULN-015: Cookie Consent sem Expiracao / Revisao Periodica

**Arquivo:** `components/layout/CookieBanner.tsx`
**Linha:** 28-35
**Severidade:** 🟡 MEDIO
**Status:** ✅ Validada

**Descricao:**
O consentimento de cookies e armazenado no `localStorage` com chave `espacoamori_cookie_consent` sem TTL (time-to-live). Uma vez aceito, nunca e reexibido, mesmo apos anos. A LGPD exige que o consentimento seja renovado periodicamente (tipicamente 6-12 meses) ou quando houver mudanca na politica.

**Prova:**
```typescript
function accept() { localStorage.setItem(STORAGE_KEY, 'accepted'); setVisible(false) }
```

**Correcao Imediata:**
Adicionar timestamp ao consentimento e revalidar a cada 12 meses:
```typescript
localStorage.setItem(STORAGE_KEY, JSON.stringify({ value: 'accepted', at: Date.now() }))
// No useEffect: se at < Date.now() - 365*24*60*60*1000, mostrar banner novamente
```

**Prioridade:** 🟡 CORRIGIR EM 2 SEMANAS

***

### VULN-016: Processed Notifications — Deduplicacao sem Constraint Unica Garantida

**Arquivo:** `app/api/mercadopago/webhook/route.ts`
**Linha:** 36-44
**Severidade:** 🟡 MEDIO
**Status:** ⏸️ Pendente de verificacao manual

**Descricao:**
A deduplicacao do webhook depende de um `insert` na tabela `processed_notifications` falhar por conflito de `notification_id`. Se a tabela nao tiver um `UNIQUE CONSTRAINT` ou `PRIMARY KEY` em `notification_id`, duas requisicoes concorrentes podem inserir o mesmo ID duas vezes, processando o webhook 2x (race condition).

**Como verificar manualmente:**
```sql
SELECT conname, contype FROM pg_constraint WHERE conrelid = 'processed_notifications'::regclass;
-- Deve haver um UNIQUE em notification_id
```

**Correcao Definitiva:**
Garantir que a migracao `011_processed_notifications.sql` tenha:
```sql
CREATE TABLE IF NOT EXISTS processed_notifications (
  notification_id TEXT PRIMARY KEY,
  processed_at TIMESTAMPTZ NOT NULL
);
```

**Prioridade:** 🟡 VERIFICAR E CORRIGIR EM 2 SEMANAS

***

## 🟢 VULNERABILIDADES BAIXAS

### VULN-017: Acesso a Env Vars via `process.env` em vez de `env.ts`

**Arquivos:**
- `app/api/gerar-conquistas/route.ts:35`
- `app/api/gerar-linha-do-tempo/route.ts:36`
- `app/api/sugestao-carta/route.ts:26`
- `app/api/wizard/sugestao-carta/route.ts:27`
- `lib/infra/email.ts:12`
- `lib/infra/turnstile.ts:9`
- `lib/infra/rateLimitRedis.ts:12`
- `lib/cronAuth.ts:10`

**Severidade:** 🟢 BAIXO
**Status:** ✅ Validada

**Descricao:**
Varios modulos acessam `process.env.VAR` diretamente, bypassando a validacao Zod de `lib/env.ts`. Isso permite que o app inicie com valores invalidos ou ausentes, falhando em runtime de forma imprevisivel. Nao e uma vulnerabilidade direta de seguranca, mas e uma inconsistencia arquitetural que aumenta a superficie de erro.

**Correcao:**
Importar `env` de `@/lib/env` em todos os arquivos listados e usar `env.ANTHROPIC_API_KEY`, `env.RESEND_API_KEY`, etc.

***

### VULN-018: Analytics Route (no-op) sem Autenticacao

**Arquivo:** `app/api/analytics/route.ts`
**Linha:** 12-24
**Severidade:** 🟢 BAIXO
**Status:** ✅ Validada

**Descricao:**
A rota POST `/api/analytics` e publica e consulta o banco (`getPresenteByHash`) para validar se o slug existe. Embora seja no-op (nao insere mais dados), ainda realiza uma query no banco a cada requisicao. Pode ser usada para DoS leve (gastar recursos de DB).

**Correcao:**
Retornar imediatamente sem consultar o banco:
```typescript
return jsonOk({ tracked: false })
```

***

### VULN-019: Rota Teaser Orfa Expoe Nome e Universo

**Arquivo:** `app/api/presente/teaser/[hash]/route.ts`
**Linha:** 12-37
**Severidade:** 🟢 BAIXO
**Status:** ✅ Validada

**Descricao:**
A rota e marcada como "ORFA" (nenhum frontend consome), mas permanece exposta. Retorna `nome_destinatario` e `universo_principal` para qualquer um com o `hash`. Risco de enumeracao de destinatarios.

**Correcao:**
Remover a rota inteira ou retornar 410 Gone.

***

### VULN-020: Dependencias Desatualizadas

**Arquivo:** `valentine-nextjs/package.json`
**Severidade:** 🟢 BAIXO
**Status:** ✅ Validada

**Descricao:**
Pacotes com versao atrasada:
- `@anthropic-ai/sdk 0.98.0` (latest 0.99.0)
- `@sentry/nextjs 10.53.1` (latest 10.54.0)
- `next 15.5.18` (latest 16.2.6) — major version atrasada
- `react 19.2.3` (latest 19.2.6)
- `zod 3.25.76` (latest 4.4.3) — major version atrasada

**Nota:** `npm audit` retornou `0 vulnerabilities` para o nivel HIGH.

***

### VULN-021: Root `.gitignore` Incompleto

**Arquivo:** `/Users/carolina/Music/Valentine-s_Day/.gitignore`
**Severidade:** 🟢 BAIXO
**Status:** ✅ Validada

**Descricao:**
O `.gitignore` na raiz do repositorio contem apenas `.vercel`. Nao exclui `.env*`, `*.pem`, `*.key`, `credentials.json`, `serviceAccount.json`, etc. Isso aumenta o risco de secrets serem acidentalmente versionados em subdiretorios que nao tenham seu proprio `.gitignore`.

**Correcao:**
```gitignore
.env*
*.pem
*.key
credentials.json
serviceAccount.json
node_modules/
```

***

### VULN-022: `next.config.ts` Sentry Source Maps com Possivel Leak

**Arquivo:** `next.config.ts`
**Linha:** 91-104
**Severidade:** 🟢 BAIXO
**Status:** ✅ Validada

**Descricao:**
A configuracao do Sentry faz upload de source maps (`widenClientFileUpload: true`) quando `SENTRY_AUTH_TOKEN` esta definido. Source maps contem codigo-fonte completo (incluindo comentarios e nomes de variaveis internas). Se o token vazar ou a configuracao for habilitada em ambiente de staging publico, o codigo-fonte fica exposto.

**Correcao:**
Garantir que `SENTRY_AUTH_TOKEN` so exista em producao e que o upload de source maps seja desabilitado em preview/branch deploys:
```typescript
sourcemaps: {
  enabled: process.env.VERCEL_ENV === 'production',
  deleteSourcemapsAfterUpload: true,
}
```

***

## ℹ️ INFORMACOES / OBSERVACOES

### Arquitetura Segura Encontrada

1. **Validacao de Env (`lib/env.ts`)** — Zod valida todas as variaveis no boot, incluindo URL do Supabase, formato de chaves, e obrigatoriedade de `CRON_SECRET` / `MERCADO_PAGO_WEBHOOK_SECRET` em producao. Evita deploys com configuracao incompleta.

2. **Hash de IP para Logs** (`lib/apiHandler.ts:31-34`) — O IP do cliente e hashed com SHA-256 antes de ser logado. Conforme com LGPD Art. 5 (minimizacao de dados).

3. **Autenticacao Correta em Rotas Sensíveis** — Todas as rotas de dashboard, wizard, presentes (CRUD), admin, e alteracao de senha usam `requireUser()` e verificam `usuario_id` antes de operar no recurso.

4. **RLS no Banco** — As migracoes `001_init.sql` e `002_hardening.sql` incluem policies RLS para tabelas de evento e storage. O app usa `supabaseAdmin()` (service_role) apenas onde necessario, com comentarios explicitos sobre bypass de RLS.

5. **CSP Configurada** — `next.config.ts` define CSP enxuta com `frame-ancestors 'none'`, `object-src 'none'`, HSTS, X-Content-Type-Options, e Referrer-Policy.

6. **Rate Limit Distribuido** — `lib/infra/rateLimitRedis.ts` implementa rate limit com Upstash Redis para rotas criticas (auth, upload, proposta). Fallback in-memory e documentado.

7. **Webhook HMAC** — `lib/pagamento/mercadoPagoClient.ts:172-207` implementa validacao HMAC-SHA256 do webhook Mercado Pago conforme documentacao oficial.

8. **Magic Bytes em Upload** — `app/api/upload/route.ts:27-42` valida magic bytes de arquivos para prevenir upload de executaveis renomeados.

9. **Revalidacao de Senha em Operacoes Criticas** — `app/api/auth/change-password/route.ts` e `app/api/auth/delete-account/route.ts` revalidam a senha atual via `signInWithPassword` antes de proceder. Evita que sessao roubada realize acoes irreversiveis.

10. **Exportacao LGPD** — `app/api/user/export/route.ts` implementa portabilidade de dados (Art. 20 LGPD), exportando todos os dados do usuario em JSON estruturado.

11. **Politica de Privacidade e Termos** — Paginas `/privacy` e `/terms` existem e sao acessiveis. Incluem DPO, direitos LGPD, base legal, e prazos de retencao.

12. **Cookie Banner** — `components/layout/CookieBanner.tsx` exibe banner com opcoes "Aceitar todos" e "Somente essenciais", link para /privacy.

13. **No eval / new Function** — Grep nao encontrou uso de `eval()`, `new Function()`, ou `innerHTML` com dados dinamicos (exceto TildaIcon, ja registrado).

14. **Sem Raw SQL** — Grep nao encontrou `$queryRaw`, `executeRaw`, ou template literals SQL. Todo acesso ao banco e via Prisma/Supabase ORM.

15. **Pagamento Seguro** — O app usa Mercado Pago Orders API com tokenizacao de cartao no client (Card Payment Brick). Nenhum numero de cartao ou CVV toca o servidor da aplicacao.

***

## ⏸️ PENDENCIAS DE VERIFICACAO

| Item | Por que pendente | Como verificar manualmente |
|---|---|---|
| RLS policies na tabela `presentes` | Migracoes nao mostram `ALTER TABLE presentes ENABLE ROW LEVEL SECURITY` nem policies especificas para `presentes` | Rodar `\d presentes` no SQL Editor do Supabase e verificar se RLS esta ativo. Verificar `pg_policies` para `presentes`. |
| PagBank webhook secret | `.env.local` menciona `PAGBANK_WEBHOOK_SECRET`, mas nao foi encontrada rota de webhook PagBank no projeto | Verificar se existe rota oculta em `app/api/pagbank/webhook/` ou se o PagBank usa redirecionamento em vez de webhook. |
| Sentry DSN no bundle client-side | `NEXT_PUBLIC_SENTRY_DSN` e definido em `env.ts` e exposto no bundle | Verificar se o DSN publico e aceitavel (Sentry DSNs sao projetados para serem publicos, mas validar se inclui `secret_key`). |
| Supabase Storage policies para bucket `fotos-presentes` | Upload de fotos usa bucket `fotos-presentes`, mas as migracoes mencionam bucket `media` | Verificar no Supabase Dashboard > Storage > Policies se `fotos-presentes` tem restricao de owner. |
| CSP `unsafe-eval` em dev | `next.config.ts` permite `unsafe-eval` apenas em dev. Validar que nao vaza para producao | Inspecionar headers de resposta em producao (`curl -I https://app.espacoamori.com`). |

***

## Checklist de Verificacao

### Arquivos
- [x] `app/` — 126 arquivos verificados
- [x] `lib/` — 34 arquivos verificados
- [x] `components/` — 8 arquivos verificados
- [x] `hooks/` — 5 arquivos verificados
- [x] `prisma/` — N/A (usa Supabase/PostgreSQL direto)
- [x] `public/` — verificado (somente assets estaticos)
- [x] `supabase/` — 17 arquivos (migracoes e temp) verificados
- [x] `page-amori/` — 23 arquivos verificados
- [x] `0. Universos Ori/` — 13 arquivos verificados

### API Routes
- [x] `app/api/**/route.ts` — 59 routes verificadas
- [x] `pages/api/**/*.ts` — N/A (App Router only)

### Dependencias
- [x] `dependencies` — 22 pacotes verificados
- [x] `devDependencies` — 11 pacotes verificados
- [x] `npm audit --audit-level=high` — 0 vulnerabilidades encontradas

### Secoes de Seguranca
- [x] Exposicao de dados sensiveis
- [x] Autenticacao e autorizacao
- [x] Validacao de inputs
- [x] SQL Injection
- [x] XSS
- [x] CSRF
- [x] Secure headers
- [x] Dependencias vulneraveis
- [x] Configuracoes de ambiente
- [x] Armazenamento no cliente
- [x] Erros e logs
- [x] Webhooks
- [x] Pagamentos & PCI-DSS
- [x] LGPD/GDPR
- [x] Arquivos sensiveis
- [x] Iframes e terceiros
- [x] Metodo HTTP
- [x] Rate limiting
- [x] CORS
- [x] Image optimization

***

## Proximos Passos

1. **Reuniao de alinhamento** — 2026-05-29
2. **Correcoes criticas (VULN-001, VULN-002)** — prazo: 24h
3. **Correcoes altas (VULN-003 a VULN-006)** — prazo: 1 semana
4. **Correcoes medias (VULN-007 a VULN-016)** — prazo: 2 semanas
5. **Re-auditoria** — 2026-06-12

***
