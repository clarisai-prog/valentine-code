# Auditoria — Rotas de Sugestão de Carta

> Data: 2026-05-27

---

## 1. Estrutura

### `app/api/sugestao-carta/route.ts` (raiz, singular)

| Aspecto | Valor |
|---------|-------|
| Provider | Anthropic (Claude Haiku 4.5) |
| Auth | `requireUser()` |
| Rate limit | 3 reqs/min por usuário |
| Env obrigatória | `ANTHROPIC_API_KEY` |
| Body | `nomeDestinatario`, `apelido`, `momentoTipo`, `comoConheceram`, `marcaZero` |
| Resposta | `{ sugestao: string }` |
| **Consumidor frontend** | **NENHUM** — rota órfã |

### `app/api/wizard/sugestao-carta/route.ts` (wizard, aninhada)

| Aspecto | Valor |
|---------|-------|
| Provider | Ollama Cloud (`OLLAMA_BASE_URL`, `OLLAMA_MODEL`) |
| Auth | `requireUser()` |
| Rate limit | Nenhum (apenas validação de ownership do presente) |
| Env obrigatória | `OLLAMA_API_KEY` (opcional — tem fallback textual se ausente) |
| Body | `presente_id` (UUID), `tipo` (`'abertura'` \| `'final'`) |
| Resposta | `{ sugestao: string }` |
| **Consumidor frontend** | `StepConstrucaoCartas.tsx:29` — chamada ao clicar "Sugerir carta" |

---

## 2. Diferenças de implementação

| Aspecto | `api/sugestao-carta` (órfã) | `api/wizard/sugestao-carta` (ativa) |
|---------|-----------------------------|-------------------------------------|
| **IA** | Anthropic Claude | Ollama Cloud |
| **Prompt** | Construído via `lib/prompts/carta.ts` (`buildCartaPrompt`) | Hardcoded no arquivo da rota |
| **Contexto** | Campos do body (nome, apelido, momento, como conheceram) | Busca presente no banco (nome criador, destinatário, universo, marco zero, textos abertos) |
| **Fallback** | Erro fatal se `ANTHROPIC_API_KEY` ausente | Texto padrão se `OLLAMA_API_KEY` ausente ou request falha |
| **Timeout** | Nenhum (padrão do SDK Anthropic) | 15s (`AbortSignal.timeout`) |
| **Persistência** | Não — apenas gera texto | Não — apenas gera texto |
| **Rate limit** | `enforceRateLimit` (3/min) | Nenhum |

---

## 3. Consumidor no frontend

`StepConstrucaoCartas.tsx:29` chama `POST /api/wizard/sugestao-carta`:

```tsx
const res = await fetch('/api/wizard/sugestao-carta', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ presente_id: presenteId, tipo }),
})
```

Quando a sugestão volta:
- Se `tipo === 'abertura'`: atualiza `carta_abertura_texto` **E** `carta_texto` no wizard
- Se `tipo === 'final'`: atualiza apenas `carta_final_texto`

---

## 4. Inconsistências

### 4.1 Duplicação funcional
Ambas as rotas fazem a mesma coisa: geram sugestão de carta por IA. Usam providers diferentes, mas o propósito é idêntico.

### 4.2 `carta_texto` vs `carta_abertura_texto`
O wizard mantém dois campos para a mesma carta de abertura:
- `carta_abertura_texto` — campo novo (v2)
- `carta_texto` — campo legado (v1)

Quando a IA gera a carta de abertura, ambos são preenchidos com o mesmo valor (`StepConstrucaoCartas.tsx:38`):
```tsx
update({ carta_abertura_texto: json.sugestao, carta_texto: json.sugestao })
```

Isso indica que `carta_texto` ainda é necessário para compatibilidade com a experiência pública (`/p/[slug]`), que lê `ctx.carta.texto` (derivado de `carta_texto` no banco).

### 4.3 Rota órfã
`api/sugestao-carta` (raiz, Anthropic) não é chamada por nenhum componente. Foi substituída pela versão Ollama dentro do wizard.

---

## 5. Resumo executivo

| Métrica | Valor |
|---------|-------|
| Total de rotas de sugestão | 2 |
| Rotas ativas (com consumidor) | 1 (`api/wizard/sugestao-carta`) |
| Rotas órfãs | 1 (`api/sugestao-carta`) |
| Providers distintos | 2 (Anthropic Claude vs Ollama Cloud) |
| Duplicação de dados no wizard | `carta_texto` + `carta_abertura_texto` para mesma carta |

---

*Auditoria gerada em 2026-05-27.*
