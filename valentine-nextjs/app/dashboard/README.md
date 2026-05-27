# /dashboard — Painel do Criador

## O que é
Área autenticada onde o criador gerencia seus presentes, acompanha status de pagamento,
compartilha o link, baixa comprovantes e acessa configurações de conta.

## Status
🟢 Funcional.

## Arquivos desta pasta

| Arquivo | O que faz | Status |
|---|---|---|
| `page.tsx` | Client Component — verifica auth via `useAuth`, lista presentes, renderiza tabs Projetos/Conta | 🟢 |
| `_components/DashboardSidebarV2.tsx` | Navegação lateral (desktop) + bottom bar (mobile) | 🟢 |
| `_components/PresenteAtelierCard.tsx` | Card principal de um presente com ações (compartilhar, editar, pagamento, comprovante) | 🟢 |
| `_components/JornadaCard.tsx` | Card de onboarding exibido quando não há presentes criados | 🟢 |
| `_components/AccountSettings.tsx` | Configurações de conta do usuário | 🟢 |
| `_components/ShareSheet.tsx` | Sheet de compartilhamento do link | 🟢 |
| `_components/PersonalizarDrawer.tsx` | Drawer de edição pós-publicação | 🟢 |
| `_components/PagamentoDrawer.tsx` | Drawer de pagamento com PIX + validação de cupom | 🟢 |
| `_components/DashboardHeader.tsx` | Cabeçalho com nome e avatar | 🟡 Existe, não usado |
| `_components/PresenteCard.tsx` | Card simplificado de presente (versão anterior) | 🟡 Existe, não usado |
| `_components/StatCard.tsx` | Card de métrica (views, cliques) | 🟡 Existe, não usado |
| `_components/EmptyState.tsx` | Estado vazio genérico | 🟡 Existe, não usado |
| `_components/PreviewEntregavelModal.tsx` | Modal de preview antes de enviar | 🟡 Existe, não usado |
| `_hooks/usePresentes.ts` | Busca e atualiza lista de presentes do usuário via API | 🟢 |
| `_hooks/usePresenteEdit.ts` | Edição de presente já publicado | 🟢 |

## Depende de
- `lib/presente/presenteRepository.ts` — CRUD de presentes
- `lib/presente/presenteConfig.ts` — limites por plano
- `lib/pagamento/cupomService.ts` — cupons de desconto
- `lib/apiClient.ts` — wrapper de fetch autenticado usado pelos drawers
- `hooks/useAuth.ts` — verificação de autenticação no lado cliente
- `hooks/useProfile.ts` — dados do perfil (consumido por `AccountSettings`)
- `app/api/presentes/` — rotas de leitura e atualização
- `app/api/pagbank/` — status de pagamento e comprovante
- `app/comprovante/[id]/` — página de comprovante de pagamento

## Fluxo interno
1. `page.tsx` monta e chama `useAuth()` — se não autenticado, redireciona para `/auth`
2. `usePresentes()` faz fetch em `/api/presentes` e retorna lista com polling a cada 60s
3. Se `presentes.length === 0` → exibe `JornadaCard` (onboarding)
4. Se há presentes → exibe um `PresenteAtelierCard` por presente
5. `PresenteAtelierCard` abre `ShareSheet`, `PersonalizarDrawer`, `PagamentoDrawer` ou link de comprovante conforme ação
6. `PagamentoDrawer` permite pagar com PIX e aplicar cupom de desconto
7. Tab "Minha Conta" → exibe `AccountSettings` com dados do `useProfile`
8. `DashboardSidebarV2` controla qual tab está ativa via props `activeTab / setActiveTab`

## O que falta
- [ ] Notificação em tempo real quando destinatário abre o presente
- [ ] Analytics de telas visualizadas dentro da experiência
- [ ] Ativar / integrar `StatCard` com métricas reais de visualização
- [ ] Definir uso de `DashboardHeader`, `EmptyState` e `PreviewEntregavelModal` ou remover
