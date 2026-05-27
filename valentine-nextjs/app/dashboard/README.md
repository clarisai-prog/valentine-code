# Dashboard — Painel do Criador

## O que é
Área autenticada onde o criador gerencia seus presentes: acompanha status, personaliza conteúdo, acessa métricas e configura a conta.

## Status
🟢 Funcional — visualização de projetos e conta funcionando. Drawer de personalização em refinamento.

## Arquivos desta pasta
| Arquivo | O que faz | Status |
|---------|-----------|--------|
| `page.tsx` | Entry point do dashboard; controla abas (Projetos / Conta) e polling de status | 🟢 |
| `_components/DashboardHeader.tsx` | Cabeçalho com logo e botão de logout | 🟢 |
| `_components/DashboardSidebarV2.tsx` | Sidebar de navegação entre seções | 🟢 |
| `_components/PresenteCard.tsx` | Card de presente na lista: status, link, ações | 🟢 |
| `_components/PresenteAtelierCard.tsx` | Card expandido estilo ateliê com timeline stepper | 🟢 |
| `_components/JornadaCard.tsx` | Card de "próximo passo" da jornada do criador | 🟢 |
| `_components/StatCard.tsx` | Card de métrica individual (views, acessos, etc.) | 🟢 |
| `_components/EmptyState.tsx` | Estado vazio quando não há presentes criados | 🟢 |
| `_components/PagamentoDrawer.tsx` | Drawer de detalhes e reembolso de pagamento | 🟡 |
| `_components/PersonalizarDrawer.tsx` | Drawer para editar um presente após criação | 🟡 |
| `_components/PreviewEntregavelModal.tsx` | Modal de preview do link entregável ao destinatário | 🟢 |
| `_components/ShareSheet.tsx` | Bottom sheet de compartilhamento do link | 🟢 |
| `_components/AccountSettings.tsx` | Configurações de conta: senha, e-mail, exclusão | 🟢 |
| `_hooks/usePresentes.ts` | Busca e refresh da lista de presentes do usuário | 🟢 |
| `_hooks/usePresenteEdit.ts` | Estado de edição de um presente existente | 🟡 Usado parcialmente |

## Depende de
- `hooks/useAuth.ts` — autenticação e logout (global, usado em NavBar também)
- `hooks/useProfile.ts` — dados do perfil do criador (global, usado no wizard também)
- `lib/apiClient.ts` — cliente HTTP autenticado
- `app/api/dashboard/` — endpoint de dados consolidados do dashboard
- `app/api/presentes/` — CRUD de presentes
- `app/api/auth/` — troca de senha, exclusão de conta

## Fluxo
1. Usuário acessa `/dashboard` (requer autenticação — redirect para `/auth` se não logado)
2. `usePresentes` busca lista de presentes do usuário via `/api/dashboard`
3. Polling a cada 60s para atualizar status de pagamento
4. Aba "Projetos": lista de presentes com ações (compartilhar, personalizar, preview)
5. Aba "Conta": configurações de perfil e segurança via `AccountSettings`

## O que falta
- [ ] PersonalizarDrawer: edição de carta e fotos em produção
- [ ] PagamentoDrawer: reembolso via PagBank ainda não implementado
- [ ] Notificações em tempo real quando destinatário abrir o presente
- [ ] Métricas detalhadas por presente (views, tempo de leitura)
