# Admin — Painel Administrativo

## O que é
Área interna para gestão operacional da plataforma: visualizar todos os presentes, usuários, pagamentos e simular experiências antes de entregar.

## Status
🟢 Funcional — dashboard, projetos e usuários operacionais. Simulador em uso interno.

## Arquivos desta pasta
| Arquivo | O que faz | Status |
|---------|-----------|--------|
| `layout.tsx` | Layout com `AdminNav` e proteção de rota admin | 🟢 |
| `page.tsx` | KPIs globais: presentes criados, usuários, receita dos últimos 7 dias | 🟢 |
| `projetos/page.tsx` | Lista todos os presentes com filtros e ações de suporte | 🟢 |
| `projetos/[id]/page.tsx` | Detalhe de um presente: dados completos, histórico, ações manuais | 🟢 |
| `pagamentos/page.tsx` | Lista de transações PagBank com status de pagamento | 🟢 |
| `usuarios/page.tsx` | Lista de usuários com busca | 🟢 |
| `usuarios/[id]/page.tsx` | Perfil detalhado de usuário com seus presentes | 🟢 |
| `configuracoes/page.tsx` | Configurações globais da plataforma | 🟡 Em construção |
| `simular/page.tsx` | Formulário para simular uma experiência com dados customizados | 🟢 |
| `simular/_mockData.ts` | Dados mock para o simulador | 🟢 |
| `simular/preview/page.tsx` | Rota da preview simulada | 🟢 |
| `simular/preview/SimularPreviewClient.tsx` | Client component do simulador: renderiza o template com dados do form | 🟢 |

## Depende de
- `lib/supabase/admin` — acesso privilegiado ao banco (service_role)
- `components/admin/AdminNav.tsx` — navegação lateral do admin
- `components/admin/AdminProjectActions.tsx` — ações de suporte em presentes
- `app/p/[slug]/_components/templateRouter.tsx` — renderização do template no simulador
- `app/p/[slug]/_components/templates/context.tsx` — normalização para o simulador
- `app/api/admin/` — endpoints administrativos (projetos, usuários, pagamentos)

## Fluxo
1. Acesso protegido: middleware verifica `role = 'admin'` no JWT do Supabase
2. Dashboard (`/admin`): KPIs em tempo real via Supabase direto (Server Component)
3. Projetos: listagem com filtro por status, universo, plano
4. Simulador (`/admin/simular`): preenche formulário → preview ao vivo do template escolhido

## O que falta
- [ ] Configurações globais (preços, limites por plano)
- [ ] Exportação de dados para CSV
- [ ] Ações manuais: reenviar e-mail, estender expiração, gerar link alternativo
- [ ] Audit log de ações administrativas
