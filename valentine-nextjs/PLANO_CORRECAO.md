# Plano de Correção — Auditoria Operacional e Segurança

> Data: 2026-05-27
> Base: RELATORIO_BANCA.md + inspeção real de código
> Foco: correções de segurança e infra de menor risco e maior impacto imediato

---

## 1. Consenso da Banca — Itens Urgentes

Itens em que pelo menos 2 especialistas concordam que são urgentes, ordenados por impacto × esforço:

| # | Item | Severidade | Especialistas | Esforço Estimado | Impacto |
|---|---|---|---|---|---|
| 1 | **Corrigir GET `/projects/[slug]` para filtrar `status_ativo`** | 🔴 CRÍTICO | Eng. Sênior + AppSec | 15 min | Evita exposição de rascunhos |
| 2 | **Adicionar deduplicação atômica no webhook PagBank** | 🟠 ALTO | Infra + QA | 1–2h | Elimina duplicidade de pagamento |
| 3 | **Validar CAPTCHA (Cloudflare Turnstile) no backend de auth** | 🔴 CRÍTICO | AppSec + Infra | 2–3h | Bloqueia credential stuffing |
| 4 | **Migrar rate limit crítico de in-memory para Redis** | 🟡 MÉDIO | AppSec + Infra | 30 min | Protege contra bypass distribuído |
| 5 | **Adicionar deduplicação em cron jobs** | 🟡 MÉDIO | Infra + QA | 1–2h | Evita execução duplicada |

---

## 2. Matriz de Prioridade

### Critérios
- **Impacto:** 1 (baixo) a 5 (crítico) — quanto dano a falha causa se explorada
- **Esforço:** 1 (rápido) a 5 (grande refatoração) — tempo de implementação
- **Risco de regressão:** 1 (seguro) a 5 (arriscado) — chance de quebrar funcionalidade existente
- **Score de prioridade = Impacto × 2 − Esforço − Risco** (maior = mais prioritário)

| # | Ação | Impacto | Esforço | Risco | Score |
|---|---|---|---|---|---|
| 1 | Filtro `status_ativo` em GET `/projects/[slug]` | 5 | 1 | 1 | **8** |
| 2 | Deduplicação webhook PagBank | 4 | 2 | 2 | **4** |
| 3 | CAPTCHA backend em auth | 5 | 2 | 2 | **6** |
| 4 | Rate limit crítico → Redis | 3 | 2 | 1 | **3** |
| 5 | Deduplicação cron jobs | 3 | 2 | 1 | **3** |
| 6 | CSP nonce-based | 4 | 3 | 3 | **2** |
| 7 | Implementar skins por universo | 5 | 5 | 4 | **1** |
| 8 | Cobertura de testes E2E | 4 | 5 | 2 | **1** |

---

## 3. Cronograma de Execução

### Fase A — Correções críticas (Dia 1, ~4h)

| Horário | Tarefa | Responsável | Entregável |
|---|---|---|---|
| 0:00–0:30 | Corrigir GET `/projects/[slug]` | AppSec | PR com filtro `status_ativo === true` |
| 0:30–1:00 | Migrar rate limit auth para Redis | Infra | PR trocando `enforceRateLimit` por `enforceRateLimitDistributed` em rotas de auth |
| 1:00–2:30 | Implementar deduplicação webhook PagBank | Infra | PR com tabela `processed_notifications` + `ON CONFLICT` |
| 2:30–4:00 | Validar CAPTCHA Turnstile no backend de auth | AppSec | PR com `verifyTurnstileToken()` em login/register/forgot-password |

### Fase B — Resiliência (Dia 2, ~3h)

| Horário | Tarefa | Responsável | Entregável |
|---|---|---|---|
| 0:00–1:00 | Deduplicação em cron jobs | Infra | PR com `processing_lock` em todas as rotas de cron |
| 1:00–2:00 | Configurar SENTRY_DSN em produção | Infra | Variável de ambiente configurada no Vercel |
| 2:00–3:00 | Verificar NEXT_PUBLIC_BASE_URL em produção | Infra | Confirmação de que webhook aponta para domínio correto |

### Fase C — Produto (Semana 2, ~5 dias)

| Dia | Tarefa | Responsável | Entregável |
|---|---|---|---|
| 1–2 | Implementar `TelaAbertura` skin por universo | Eng. Sênior + PM | 3 telas com paleta e fonte do universo |
| 3–4 | OG image dinâmica com nome do destinatário | Eng. Sênior | Rota `/api/og` com @vercel/og |
| 5 | Notificação push/e-mail quando destinatário desbloqueia | Eng. Sênior | E2 + integração no dashboard |

---

## 4. Custo Estimado

### Infra externa (mensal)

| Serviço | Uso | Custo mensal |
|---|---|---|
| Cloudflare Turnstile | Ilimitado (free tier) | $0 |
| Sentry | 1 projeto, ~10k eventos/mês | $0 (free tier) |
| Upstash Redis (existente) | Rate limit distribuído | $0 (incluído no plano atual) |
| Vercel Pro | 1 projeto | $20 |
| Supabase Pro | 1 projeto | $25 |
| **Total infra** | | **~$45/mês** |

### Custo de implementação (horas × taxa estimada)

| Fase | Horas | Taxa estimada | Custo total |
|---|---|---|---|
| Fase A (críticas) | 4h | — | — |
| Fase B (resiliência) | 3h | — | — |
| Fase C (produto) | 5 dias (~40h) | — | — |

> Nota: custos de implementação são trabalho interno; não há custo de terceiros além da infraestrutura listada.

---

## 5. KPIs de Sucesso

### Segurança

| KPI | Medição | Meta | Ferramenta |
|---|---|---|---|
| Taxa de credential stuffing bloqueada | % de tentativas de login com CAPTCHA inválido | >95% | Logs do backend |
| Rascunhos expostos publicamente | Número de GET `/projects/[slug]` sem `status_ativo` | 0 | Teste automatizado |
| Webhooks duplicados processados | Número de notificações PagBank com mesmo ID processadas 2× | 0 | Tabela `processed_notifications` |
| Rate limit bypass por cold start | Número de requests de auth que passam após cold start | 0 | Teste de carga |

### Infra

| KPI | Medição | Meta | Ferramenta |
|---|---|---|---|
| Uptime de crons | % de execuções sem erro nos últimos 7 dias | >99% | Vercel Cron Jobs dashboard |
| Erros silenciosos em produção | Número de exceções não reportadas (sem Sentry) | 0 | Sentry dashboard |
| Webhooks com localhost | Número de webhooks PagBank apontando para localhost | 0 | Logs do PagBank |

### Produto

| KPI | Medição | Meta | Ferramenta |
|---|---|---|---|
| Conversão do wizard | % de usuários que completam os 8 steps | >30% | Analytics |
| CTR no WhatsApp | % de cliques em links compartilhados | >15% | OG image + analytics |
| Retenção de criadores | % de criadores que fazem segundo presente em 30 dias | >20% | Dashboard metrics |
| Tempo médio na experiência | Minutos que o destinatário passa nas telas | >3min | Analytics |

### Qualidade

| KPI | Medição | Meta | Ferramenta |
|---|---|---|---|
| Cobertura de testes | % de arquivos com pelo menos 1 teste | >30% | `npm run test:unit` |
| Testes E2E passando | % de specs passando no CI | 100% | Playwright |
| Bugs de segurança em produção | Número de incidentes reportados | 0 | Sentry + logs |

---

## 6. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| CAPTCHA quebra UX em mobile | Média | Médio | Usar Turnstile (invisível), não reCAPTCHA. Testar em iOS/Android. |
| Webhook idempotência adiciona latência | Baixa | Baixo | `ON CONFLICT` é O(1) em PostgreSQL. Latência <5ms. |
| Filtro `status_ativo` quebra preview de admin | Baixa | Médio | Preview admin usa `supabaseAdmin()` diretamente, não GET público. |
| Redis indisponível → rate limit falha aberto | Baixa | Alto | Fallback para in-memory com log de alerta. |
| Skins por universo atrasam lançamento | Alta | Alto | Definir MVP de 3 telas (Abertura, Carta, Fim) como scope fixo. |

---

## 7. Checklist de Lançamento

- [ ] GET `/projects/[slug]` filtra `status_ativo === true`
- [ ] Webhook PagBank deduplica com `processed_notifications`
- [ ] Login/Register/Forgot-password validam token Turnstile
- [ ] Rate limit de auth usa Redis distribuído
- [ ] Crons têm `processing_lock`
- [ ] SENTRY_DSN configurado em produção
- [ ] NEXT_PUBLIC_BASE_URL aponta para domínio de produção
- [ ] Testes E2E de auth e checkout passando no CI
- [ ] OG image dinâmica implementada
- [ ] Notificação de abertura (E2) enviada ao criador

---

*Documento gerado pela banca de 5 especialistas. Revisão recomendada em 30 dias ou após implementação da Fase A.*
