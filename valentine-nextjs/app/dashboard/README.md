# /dashboard — Painel do Criador

## O que é
Área autenticada onde o criador gerencia seus presentes, acompanha visualizações,
compartilha o link e acessa configurações de conta.

## Status
🟢 Funcional.

## Arquivos desta pasta

| Arquivo | O que faz | Status |
|---|---|---|
| `page.tsx` | Client Component — verifica auth via `useAuth`, lista presentes, renderiza tabs Projetos/Conta | 🟢 |
| `_components/DashboardSidebarV2.tsx` | Navegação lateral (desktop) + bottom bar (mobile) | 🟢 |
| `_components/PresenteAtelierCard.tsx` | Card principal de um presente com ações (compartilhar, editar, pagamento) | 🟢 |
| `_components/JornadaCard.tsx` | Card de onboarding exibido quando não há presentes criados | 🟢 |
| `_components/AccountSettings.tsx` | Configurações de conta do usuário | 🟢 |
| `_components/ShareSheet.tsx` | Sheet de compartilhamento do link (usado por PresenteAtelierCard) | 🟢 |
| `_components/PersonalizarDrawer.tsx` | Drawer de edição pós-publicação (usado por PresenteAtelierCard) | 🟢 |
| `_components/PagamentoDrawer.tsx` | Drawer de detalhes de pagamento (usado por PresenteAtelierCard) | 🟢 |
| `_components/DashboardHeader.tsx` | Cabeçalho com nome e avatar | 🟡 Existe, não usado |
| `_components/PresenteCard.tsx` | Card simplificado de presente (versão anterior) | 🟡 Existe, não usado |
| `_components/StatCard.tsx` | Card de métrica (views, cliques) | 🟡 Existe, não usado |
| `_components/EmptyState.tsx` | Estado vazio genérico | 🟡 Existe, não usado |
| `_components/PreviewEntregavelModal.tsx` | Modal de preview antes de enviar | 🟡 Existe, não usado |
| `_hooks/usePresentes.ts` | Busca e atualiza lista de presentes do usuário via API | 🟢 |
| `_hooks/usePresenteEdit.ts` | Edição de presente já publicado | 🟢 |

> ⚠ **Notas sobre a tabela acima:**
> - `page.tsx` foi descrito no conteúdo original como "Server Component" — está **errado**.
>   É `'use client'`: usa `useAuth`, `useRouter`, `useState`, `useEffect`. A autenticação
>   é verificada no lado cliente com redirect via `router.replace('/auth?next=/dashboard')`.
> - `_hooks/useProfile.ts` foi listado no conteúdo original como hook local do dashboard —
>   **não existe** em `app/dashboard/_hooks/`. O `useProfile` fica em `hooks/useProfile.ts`
>   (global) e é importado diretamente por `AccountSettings.tsx` via `@/hooks/useProfile`.
> - `DashboardHeader`, `PresenteCard`, `StatCard`, `EmptyState` e `PreviewEntregavelModal`
>   existem como arquivos mas **não são importados** pelo `page.tsx` atual nem por
>   `PresenteAtelierCard`. Podem ser legados ou reservados para uso futuro.
> - O estado vazio quando `presentes.length === 0` é exibido por `JornadaCard`, não por `EmptyState`.

## Depende de
- `lib/presente/presenteRepository.ts` — CRUD de presentes
- `lib/presente/presenteConfig.ts` — limites por plano
- `lib/apiClient.ts` — wrapper de fetch autenticado usado pelos drawers
- `hooks/useAuth.ts` — verificação de autenticação no lado cliente
- `hooks/useProfile.ts` — dados do perfil (consumido por `AccountSettings`)
- `app/api/presentes/` — rotas de leitura e atualização
- `app/api/pagbank/` — status de pagamento

> ⚠ **Nota:** O conteúdo original listava `lib/auth/auth.ts — requireUser()` como dependência.
> O dashboard não usa `requireUser()` — a proteção de rota é client-side via `useAuth` + redirect.
> `lib/auth/auth.ts` existe mas é usado por rotas de API e middleware, não pelo dashboard diretamente.

## Fluxo interno
1. `page.tsx` monta e chama `useAuth()` — se não autenticado, redireciona para `/auth`
2. `usePresentes()` faz fetch em `/api/presentes` e retorna lista com polling a cada 60s
3. Se `presentes.length === 0` → exibe `JornadaCard` (onboarding)
4. Se há presentes → exibe um `PresenteAtelierCard` por presente
5. `PresenteAtelierCard` abre `ShareSheet`, `PersonalizarDrawer` ou `PagamentoDrawer` conforme ação
6. Tab "Minha Conta" → exibe `AccountSettings` com dados do `useProfile`
7. `DashboardSidebarV2` controla qual tab está ativa via props `activeTab / setActiveTab`

## O que falta
- [ ] Notificação em tempo real quando destinatário abre o presente
- [ ] Analytics de telas visualizadas dentro da experiência
- [ ] Ativar / integrar `StatCard` com métricas reais de visualização
- [ ] Definir uso de `DashboardHeader`, `EmptyState` e `PreviewEntregavelModal` ou remover
