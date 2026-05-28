# Auditoria — `app/api/presente` vs `app/api/presentes`

> Data: 2026-05-27
> Escopo: mapeamento completo das rotas, consumidores, inconsistências e riscos.

---

## 1. Estrutura das pastas

### `app/api/presente/` (singular — 3 rotas)

| Rota | Método | O que faz | Autenticação |
|------|--------|-----------|--------------|
| `presente/unlock` | `POST` | Valida código de proteção e retorna dados completos da experiência (fotos, playlist, linha_tempo, conquistas, proposta, respostas) | Anônimo (rate limit por IP+hash) |
| `presente/teaser/[hash]` | `GET` | Retorna nome do destinatário e universo principal para OG/preview | Anônimo (rate limit por IP) |
| `presente/[id]/email-destinatario` | `PATCH` | Salva e-mail do destinatário e envia link+código por e-mail | `requireUser()` |

### `app/api/presentes/` (plural — 6 rotas)

| Rota | Método | O que faz | Autenticação |
|------|--------|-----------|--------------|
| `presentes` | `POST` | Cria presente vazio (wizard step 1) | `requireUser()` |
| `presentes` | `GET` | Lista todos os presentes do usuário logado | `requireUser()` |
| `presentes/[id]` | `GET` | Retorna presente completo do usuário | `requireUser()` |
| `presentes/[id]` | `PATCH` | Atualiza campos do presente (cartas, dados pessoais, config, etc.) | `requireUser()` |
| `presentes/[id]/fotos` | `POST` | Upload direto de foto (formData) para storage + registro em `fotos` | `requireUser()` |
| `presentes/[id]/fotos` | `GET` | Lista fotos do presente | `requireUser()` |
| `presentes/[id]/fotos` | `DELETE` | Remove foto por `fotoId` (query param) | `requireUser()` |
| `presentes/[id]/fotos/registrar` | `POST` | Registra foto já enviada por outro meio (ex: presigned URL) | `requireUser()` |
| `presentes/[id]/personalizar` | `PATCH` | Salva cartas, linha do tempo e conquistas em massa | `requireUser()` |
| `presentes/[id]/resumo` | `GET` | Retorna resumo do presente (contagens, plano, status) | `requireUser()` |

---

## 2. Inconsistências de nomenclatura

| Aspecto | `presente` (singular) | `presentes` (plural) | Problema |
|---------|---------------------|----------------------|----------|
| Semântica da pasta | Endpoints **públicos/destinatário** | Endpoints **CRUD do criador** | Nome não expressa intenção |
| ID na URL | `presente/[id]/email-destinatario` | `presentes/[id]/...` | Inconsistente: um usa singular, outro plural |
| Hash vs ID | `presente/teaser/[hash]` usa `link_hash` | `presentes/[id]/...` usa `id` (UUID) | Dois sistemas de identificação diferentes |
| Upload de fotos | Não existe em `presente/` | `presentes/[id]/fotos` (POST/GET/DELETE) | Toda manipulação de mídia está apenas no plural |

**Conclusão:** A separação singular/plural não é intrínseca à semântica REST. A divisão real é:
- `presente/` = **público/destinatário** (não autenticado ou ações para o destinatário)
- `presentes/` = **privado/criador** (CRUD, requer autenticação)

---

## 3. Rotas órfãs (sem consumidor no frontend)

| Rota | Status |
|------|--------|
| `presente/teaser/[hash]` | ⚠️ **Órfã** — nenhum componente frontend chama esse endpoint. O `page.tsx` de `/p/[slug]` busca teaser diretamente no Supabase (Server Component), não via API. |
| `presente/[id]/email-destinatario` | ⚠️ **Órfã** — nenhum componente frontend chama esse endpoint. Possivelmente usado em testes ou descontinuado. |

**Impacto:**
- `teaser` é dead code se não houver plano de expor preview público via API (hoje é feito no Server Component).
- `email-destinatario` pode ser funcionalidade descontinuada ou aguardando UI.

---

## 4. Duplicações potenciais

### 4.1 Upload de fotos — dois caminhos

| Caminho | Rota | Quando usar |
|---------|------|-------------|
| Upload direto | `POST /api/presentes/[id]/fotos` | Cliente envia `FormData` com arquivo; servidor faz upload para Supabase Storage e registra no banco. |
| Registro indireto | `POST /api/presentes/[id]/fotos/registrar` | Arquivo já foi enviado por outro meio (ex: presigned URL no cliente); servidor só registra no banco. |

**Avaliação:** Não é duplicação — são casos de uso distintos. O primeiro é o caminho principal usado pelo wizard (`StepConstrucaoFotos.tsx`).

### 4.2 Atualização de presente — dois PATCHs

| Rota | Campos aceitos | Quando usar |
|------|---------------|-------------|
| `PATCH /api/presentes/[id]` | 35+ campos (cartas, dados pessoais, config, plano, etc.) | Atualização granular de campos do presente. |
| `PATCH /api/presentes/[id]/personalizar` | `carta_texto`, `carta_final_texto`, `carta_final_assinatura`, `carta_assinatura`, `linha_tempo[]`, `conquistas[]` | Salva cartas + linha do tempo + conquistas em massa (usado pelo drawer de personalização). |

**Avaliação:** **Duplicação parcial.** Ambos atualizam `carta_texto`, `carta_final_texto`, `carta_final_assinatura`. O `personalizar` também gere `linha_tempo` e `conquistas` (truncate + insert). O `[id]` PATCH não toca em tabelas relacionadas.

**Risco:** Se um cliente chamar `[id]` PATCH para atualizar cartas e depois `personalizar` para atualizar cartas+linha_tempo, a última chamada sobrescreve as cartas da primeira.

---

## 5. Consumidores no frontend

### `api/presente/` (singular)

| Rota | Consumidor | Arquivo |
|------|-----------|---------|
| `POST /api/presente/unlock` | Tela de desbloqueio | `app/p/[slug]/_components/TelaDesbloqueioPage.tsx:31` |

### `api/presentes/` (plural)

| Rota | Consumidor | Arquivo |
|------|-----------|---------|
| `POST /api/presentes` | Criação inicial do presente | `app/criar/_hooks/useWizard.ts:130` |
| `PATCH /api/presentes/[id]` | Atualização de dados do presente | `app/criar/_hooks/useWizard.ts:158` |
| `GET /api/presentes/[id]` | Recarrega dados do presente | `app/criar/_hooks/useWizard.ts:173` |
| `GET /api/presentes/[id]` | Carrega presente no drawer | `app/dashboard/_components/PersonalizarDrawer.tsx:58` |
| `GET /api/presentes/[id]/resumo` | Carrega resumo no drawer | `app/dashboard/_components/PersonalizarDrawer.tsx:59` |
| `PATCH /api/presentes/[id]/personalizar` | Salva personalização | `app/dashboard/_components/PersonalizarDrawer.tsx:97` |
| `GET /api/presentes/[id]/fotos` | Lista fotos | `app/criar/_components/steps/StepConstrucaoFotos.tsx:27` |
| `POST /api/presentes/[id]/fotos` | Upload de foto | `app/criar/_components/steps/StepConstrucaoFotos.tsx:47` |
| `DELETE /api/presentes/[id]/fotos` | Remove foto | `app/criar/_components/steps/StepConstrucaoFotos.tsx:63` |
| `GET /api/presentes/[id]/fotos` | Preview vivo | `app/criar/_components/steps/PreviewVivo.tsx:39` |

**Nota:** `presentes/[id]/fotos/registrar` (POST) **não tem consumidor** no frontend atual.

---

## 6. Riscos identificados

### 🔴 Risco 1: `presente/teaser` é dead code
- O `page.tsx` de `/p/[slug]` busca teaser diretamente no Supabase (Server Component).
- A rota `GET /api/presente/teaser/[hash]` existe mas nunca é chamada.
- **Recomendação:** Remover se não houver plano de uso futuro.

### 🔴 Risco 2: `presente/[id]/email-destinatario` é dead code
- Nenhum componente chama essa rota.
- **Recomendação:** Verificar se é funcionalidade descontinuada.

### 🟡 Risco 3: Duplicação de PATCH (cartas)
- `PATCH /api/presentes/[id]` aceita `carta_texto`, `carta_final_texto`, `carta_final_assinatura`.
- `PATCH /api/presentes/[id]/personalizar` também aceita os mesmos campos.
- Se usados em sequência, a última chamada sobrescreve.
- **Recomendação:** Documentar que `personalizar` é a rota canônica para cartas+linha_tempo+conquistas; `[id]` PATCH deve ser usado apenas para metadados (nome, data, cidade, etc.).

### 🟡 Risco 4: `presentes/[id]/fotos/registrar` sem consumidor
- Rota criada para upload indireto (presigned URL) mas nunca usada.
- **Recomendação:** Manter se houver plano de migrar upload para presigned URL no cliente; remover se não.

### 🟡 Risco 5: Nomenclatura confusa
- `presente/` (singular) vs `presentes/` (plural) não expressa a divisão real (público vs privado).
- **Recomendação futura:** Renomear `presente/` para `public/presente/` ou `experience/` para deixar claro que são endpoints públicos.

---

## 7. Resumo executivo

| Métrica | Valor |
|---------|-------|
| Total de rotas em `presente/` | 3 |
| Total de rotas em `presentes/` | 10 |
| Rotas órfãs (sem consumidor) | 3 (`teaser`, `email-destinatario`, `fotos/registrar`) |
| Duplicações parciais | 1 (PATCH de cartas) |
| Rotas públicas (sem auth) | 2 (`unlock`, `teaser`) |
| Rotas autenticadas | 11 |
| Inconsistência de nomenclatura | Alta (singular/plural não reflete semântica real) |

---

*Auditoria gerada a partir da análise do código em 2026-05-27.*
