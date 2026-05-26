# Análise Arquitetural — Espaço AmOri (Wizard v2 + Templates + Dashboard)

> **Data:** 2026-05-24  
> **Versão analisada:** FASE 1–7 concluídas (commit `f2a5a88` e anteriores)  
> **Auditor:** Claude Code / Prompt Arquitetural Ori  

---

## 1. Itens Bloqueantes (Impedem Build, Deploy ou Funcionamento Crítico)

### 1.1. `PLANO_LIMITE_FOTOS` não definido em `lib/presenteConfig.ts`
- **Onde:** `app/api/presentes/[id]/fotos/registrar/route.ts:34` e `app/api/presentes/[id]/route.ts` (presumivelmente).
- **Descrição:** O import `PLANO_LIMITE_FOTOS` é usado para validar o limite de fotos da galeria, mas o objeto não foi encontrado no `lib/presenteConfig.ts` lido. Se o export está faltando, o build falha.
- **Ação:** Adicionar `PLANO_LIMITE_FOTOS: { 1: 5, 2: 10, 3: 20 }` (ou os limites corretos) em `lib/presenteConfig.ts`.

### 1.2. `PersonalizarDrawer.tsx` — tuple length mismatch (já corrigido no histórico, mas verificar)
- **Onde:** `components/dashboard/PersonalizarDrawer.tsx`.
- **Descrição:** `const [resPresente, resLinha, resConquistas] = await Promise.all([...])` com apenas 2 promises. Pode gerar `undefined` no terceiro elemento e quebrar o build se `strict` estiver ativo.
- **Ação:** Remover `resConquistas` da desestruturação ou adicionar a terceira promise.

---

## 2. Itens de Prioridade Alta (Riscos de Segurança, Performance, Manutenibilidade)

### 2.1. Upload de fotos — validação apenas por `file.type` (bypassável)
- **Onde:** `lib/imageUtils.ts:4–6`.
- **Descrição:** `validarArquivo` confia no MIME type do browser (`file.type`). Um atacante pode renomear `.exe` para `.jpg` e o browser pode reportar `image/jpeg`. Não há validação de assinatura de arquivo (magic numbers) nem verificação de dimensões mínimas no servidor.
- **Impacto:** Possível upload de arquivos maliciosos (embora o Supabase Storage não execute o conteúdo, o link público pode ser usado para phishing ou distribuição de malware).
- **Ação:** Adicionar verificação de magic numbers (primeiros bytes) no cliente e, idealmente, uma Cloud Function/Edge Function para validar o arquivo após o upload no bucket.

### 2.2. `PAGBANK_WEBHOOK_SECRET` opcional em produção
- **Onde:** `app/api/pagbank/webhook/route.ts:29–34`.
- **Descrição:** Se `PAGBANK_WEBHOOK_SECRET` não estiver definido em produção, o webhook aceita qualquer payload (`return true`). Um atacante pode forjar notificações de pagamento e ativar presentes sem pagar.
- **Impacto:** Alto — bypass de pagamento.
- **Ação:** Tornar a secret obrigatória em `env.ts` quando `NODE_ENV === 'production'` e `PAGBANK_TOKEN` estiver presente. Fazer o build falhar se não estiver configurada.

### 2.3. Rate limit in-memory — ineficaz contra ataques distribuídos
- **Onde:** `lib/rateLimit.ts`.
- **Descrição:** O rate limiter usa um `Map` em memória. Em serverless (Vercel), cada instância tem seu próprio Map. Um atacante pode distribuir requisições entre múltiplos cold-starts e multiplicar o limite efetivo.
- **Impacto:** Médio/Alto — rotas de auth (`/api/auth/register`) e upload estão protegidas, mas o escudo é fino.
- **Ação:** Migrar `enforceRateLimitDistributed` (Upstash Redis) para as rotas críticas de autenticação e checkout. Garantir que `enforceRateLimitDistributed` está sendo usado em `/api/auth/register`, `/api/auth/link-slug`, `/api/pagbank/checkout` e `/api/presentes/[id]/fotos/registrar`.

### 2.4. `profilePatchSchema` não valida `nascDiaMes` com `zDiaMes`
- **Onde:** `app/api/auth/profile/route.ts:25` e `lib/validations.ts` (presumivelmente).
- **Descrição:** Se o schema de PATCH do perfil permite atualizar `nascDiaMes` sem usar o regex `MM-DD`, dados inválidos podem ser persistidos. Isso quebra a lógica de cálculo de signo em `lib/astrologia.ts`.
- **Ação:** Garantir que `profilePatchSchema` use `zDiaMes` para o campo de aniversário.

### 2.5. `withApi` não normaliza `params` quando é um array dinâmico
- **Onde:** `lib/apiHandler.ts:45`.
- **Descrição:** `routeCtx?.params ? await routeCtx.params : ({} as P)`. Se a rota tem `[id]` e o handler espera `string`, mas o Next.js passa `Promise<{ id: string }>`, isso funciona. Porém, se houver um erro no `await routeCtx.params` (ex: rota mal configurada), o erro não é capturado pelo `try/catch` de `withApi` porque o `await` está fora do bloco `try` do handler (está na linha 45, que está dentro do `try` do `withApi`). Verificar se isso está de fato correto.
- **Observação:** Parece estar correto pois a linha 45 está dentro do `try` da linha 43. Não é um bloqueante.

### 2.6. `supabaseAdmin()` expõe `service_role` no mesmo processo do client-side?
- **Onde:** `lib/supabase/admin.ts`.
- **Descrição:** O arquivo tem `import 'server-only'`, o que impede o bundler de incluí-lo no client. No entanto, se algum server component fizer `import { supabaseAdmin } from ...` e houver um erro de configuração do Next.js, a chave pode vazar para o cliente.
- **Ação:** Verificar se `server-only` está funcionando corretamente (o build deve falhar se houver import acidental no client). Adicionar um teste de CI para detectar bundles que contenham `SUPABASE_SERVICE_ROLE_KEY`.

### 2.7. `useUploadFoto` — URL do bucket construída manualmente
- **Onde:** `hooks/useUploadFoto.ts` (não lido diretamente, mas mencionado no sumário).
- **Descrição:** Se a URL pública do Supabase Storage for construída manualmente (`${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/...`), mudanças na configuração do bucket (ex: renomear `fotos-presentes` para `media`) quebram todos os uploads existentes.
- **Ação:** Usar a URL retornada pelo `supabase.storage.from(...).upload(...)` que contém o path completo, ou centralizar a construção da URL em `lib/storage.ts`.

---

## 3. Itens de Prioridade Média (Melhorias de UX, DX, Otimização)

### 3.1. Sem testes unitários — apenas E2E com Playwright
- **Onde:** `tests/e2e/` existe (`auth.spec.ts`, `create.spec.ts`, etc.), mas não há `__tests__` ou `*.test.ts`.
- **Descrição:** A lógica de negócio (cálculo de preço, validação de signo, compressão de imagem, normalização de contexto) não tem cobertura unitária. Regressões só são detectadas no E2E, que é lento e frágil.
- **Ação:** Adicionar testes unitários para `lib/astrologia.ts`, `lib/presenteConfig.ts` (cálculo de preço), `lib/imageUtils.ts`, `components/experiencia/templates/context.ts` (`normalizarParaContexto`).

### 3.2. `aria-invalid` e mensagens de erro inexistentes nos steps do wizard
- **Onde:** `components/wizard/steps/*.tsx`.
- **Descrição:** Não foram encontradas ocorrências de `aria-invalid` (0 resultados). Inputs com erro de validação (ex: nome vazio, data inválida) não anunciam o estado de erro para leitores de tela.
- **Ação:** Adicionar `aria-invalid={!!error}`, `aria-describedby` apontando para a mensagem de erro, e `role="alert"` nas mensagens.

### 3.3. `StepCheckout` — dados de cartão transitam pelo servidor
- **Onde:** `app/api/pagbank/checkout/route.ts:26–30`.
- **Descrição:** O schema aceita `cardNumber`, `cardHolder`, `cardExpiry`, `cardCvv`. Embora o PagBank suporte tokenização (PagBank.js), se o frontend enviar os dados raw, o servidor os processa. Isso aumenta a superfície de ataque (PCI DSS scope).
- **Ação:** Garantir que o frontend use PagBank.js para tokenizar o cartão e envie apenas `cardId` (token). Remover `cardNumber`, `cardCvv` etc. do schema Zod ou marcar como deprecated e rejeitar se `metodo === 'cartao'` e `cardId` estiver ausente.

### 3.4. Cache-Control em `/api/(.*)` — `no-store` em todas as rotas
- **Onde:** `next.config.ts:64–69`.
- **Descrição:** Todas as rotas de API têm `Cache-Control: no-store`. Rotas públicas e idempotentes (ex: `/api/health`, `/api/presente/unlock` com dados já públicos) poderiam usar cache curto para reduzir carga no Supabase.
- **Ação:** Aplicar `no-store` apenas em rotas autenticadas ou mutáveis. Rotas públicas de leitura podem ter `max-age=10` ou `stale-while-revalidate`.

### 3.5. `PersonalizarDrawer` — salva cartas e conquistas em 3 requests separados
- **Onde:** `components/dashboard/PersonalizarDrawer.tsx`.
- **Descrição:** O drawer faz 3 `fetch` sequenciais (ou paralelos?) para salvar linha do tempo, conquistas e cartas. Se uma falhar, o estado fica inconsistente.
- **Ação:** Criar uma rota única `PATCH /api/presentes/[id]/personalizar` que aceita todos os campos de uma vez e faz a atualização transacional (já existe, mas o drawer ainda chama as rotas antigas?). Verificar se o drawer está usando a nova rota.

### 3.6. `TemplateRouter` — fallback para `romantico` é hardcoded
- **Onde:** `components/experiencia/templateRouter.tsx`.
- **Descrição:** Se o `config_universo.principal` for um template que ainda não existe (ex: `gamer`), o router cai para `romantico`. Isso pode confundir o usuário que escolheu um universo específico.
- **Ação:** Adicionar um log de aviso no Sentry quando o template não é encontrado, e talvez mostrar um aviso visual "Template em construção" ao invés de silenciosamente renderizar `romantico`.

### 3.7. `lib/oriReacoes.ts` — não é utilizado em produção?
- **Onde:** `lib/oriReacoes.ts`.
- **Descrição:** O arquivo define reações pré-programadas por step, mas não foi verificado se o `WizardShell` ou os steps novos (`StepAbertura`, `StepMomento`, etc.) realmente consomem essas reações. Se não estiverem sendo usadas, o arquivo é código morto.
- **Ação:** Verificar se os steps importam `oriReacoes` e exibem as mensagens. Se não, integrar ou remover.

---

## 4. Itens Coerentes (O que está bem implementado e deve ser mantido)

### 4.1. `withApi` — wrapper de API robusto
- **Por que:** Entrega requestId, log estruturado, latência, mapeamento de erros (Zod → 422, ApiError → status correto), e não vaza stack trace para o cliente. É um padrão exemplar.

### 4.2. `env.ts` — validação rigorosa de variáveis de ambiente
- **Por que:** Usa Zod, falha no boot se env estiver incorreta, verifica se `SUPABASE_ANON_KEY !== SUPABASE_SERVICE_ROLE_KEY`, e documenta bem o que é público vs server-only.

### 4.3. `middleware.ts` — sessão fresh + redirecionamento canônico
- **Por que:** Usa `getUser()` (valida JWT) ao invés de `getSession()` (não valida). Redireciona `.vercel.app` para `app.espacoamori.com`. Protege rotas com base em path. Verifica role admin via RLS self-read, evitando expor service_role no edge.

### 4.4. `normalizarParaContexto()` — adapter v1/v2 elegante
- **Por que:** Detecta `schema_version >= 2`, mapeia campos legados, mantém compatibilidade com presentes antigos sem duplicar componentes visuais.

### 4.5. `templateRouter.tsx` — lazy loading com `next/dynamic` e `ssr: false`
- **Por que:** Templates são carregados sob demanda, reduzindo o bundle inicial. O fallback `TemplateSkeleton` melhora a percepção de performance.

### 4.6. `lib/pagbankClient.ts` — HMAC verification em tempo constante
- **Por que:** `verifyPagBankSignature` usa `crypto.subtle.sign` e comparação bit-a-bit com `diff |= ...`, prevenindo timing attacks.

### 4.7. `lib/astrologia.ts` — cálculo de signo correto inclusive para Capricórnio
- **Por que:** Lida corretamente com o intervalo que cruza o ano (Capricórnio: 12-22 a 01-19).

### 4.8. `useWizard.ts` — autosave com debounce e rascunho
- **Por que:** Gerencia estado complexo de 7 steps, salva rascunho no `localStorage`, e faz autosave para o Supabase quando há `presenteId`.

---

## 5. Recomendações Táticas (Próximos Passos)

| # | Tarefa | Prioridade | Esforço |
|---|--------|------------|---------|
| 1 | Corrigir/verificar `PLANO_LIMITE_FOTOS` em `presenteConfig.ts` | **Bloqueante** | 5 min |
| 2 | Tornar `PAGBANK_WEBHOOK_SECRET` obrigatória em produção via `env.ts` | **Alto** | 15 min |
| 3 | Adicionar validação de magic numbers em `lib/imageUtils.ts` | **Alto** | 30 min |
| 4 | Migrar rate limit crítico (`auth/*`, `checkout`, `upload`) para Redis/Upstash | **Alto** | 2–4h |
| 5 | Garantir que `profilePatchSchema` use `zDiaMes` para aniversário | **Alto** | 10 min |
| 6 | Adicionar testes unitários para `lib/astrologia.ts`, `lib/presenteConfig.ts`, `context.ts` | **Médio** | 4–6h |
| 7 | Melhorar acessibilidade nos wizard steps (`aria-invalid`, `aria-describedby`) | **Médio** | 3–4h |
| 8 | Refinar `StepCheckout` para usar tokenização PagBank.js (remover dados raw do schema) | **Médio** | 2–3h |
| 9 | Corrigir `PersonalizarDrawer` para usar a rota `PATCH /personalizar` transacional | **Médio** | 1h |
| 10 | Adicionar log de aviso no Sentry quando template não for encontrado | **Médio** | 15 min |
| 11 | Verificar se `lib/oriReacoes.ts` está sendo consumido pelos steps | **Médio** | 20 min |
| 12 | Adicionar CI step para detectar vazamento de `SUPABASE_SERVICE_ROLE_KEY` no bundle | **Baixo** | 1h |

---

## Resumo Executivo

A arquitetura do AmOri evoluiu significativamente desde o MVP. A FASE 7 trouxe um sistema de templates robusto, um contrato `PresenteContext` limpo, e uma separação clara entre dados (Supabase), lógica de negócio (`lib/`), e apresentação (`components/`). O `withApi`, `env.ts`, e `middleware.ts` são referências de qualidade.

Os principais riscos agora são **operacionais e de segurança**: a configuração do webhook do PagBank, a validação de uploads, e a resiliência do rate limit em serverless. Nenhum deles é um design flaw profundo — são gaps de implementação que podem ser fechados em 1–2 dias de trabalho focado.

A base está sólida para escalar: novos templates = 1 pasta + 1 linha no router; novos steps do wizard = 1 componente + 1 case em `page.tsx`; novos addons = 1 campo no `WizardData` + 1 toggle no `StepExpansoes`.

**Recomendação geral:** Executar os itens 1–5 da tabela acima antes do próximo deploy em produção. Os demais podem ser feitos em paralelo com a FASE 8 (se houver).
