# Admin — Painel Administrativo

## O que é
Área interna para gestão operacional da plataforma: visualizar todos os presentes, usuários, pagamentos, webhooks e cupons.

## Status
🟢 Funcional — dashboard, projetos, usuários, pagamentos e webhooks operacionais.

## Arquivos desta pasta
| Arquivo | O que faz | Status |
|---------|-----------|--------|
| `layout.tsx` | Layout com `AdminNav` e proteção de rota admin | 🟢 |
| `page.tsx` | KPIs globais: presentes criados, usuários, receita dos últimos 7 dias | 🟢 |
| `projetos/page.tsx` | Lista todos os presentes com filtros e ações de suporte | 🟢 |
| `projetos/[id]/page.tsx` | Detalhe de um presente: dados completos, histórico, ações manuais | 🟢 |
| `pagamentos/page.tsx` | Dashboard financeiro: assinaturas, pagamentos one-time, MRR | 🟢 |
| `pagamentos/one-time/page.tsx` | Lista pagamentos avulsos (PIX/cartão) com filtros | 🟢 |
| `pagamentos/webhooks/page.tsx` | Histórico de webhooks processados do PagBank | 🟢 |
| `pagamentos/transacao/[id]/page.tsx` | Detalhe de uma transação com JSON raw do PagBank | 🟢 |
| `usuarios/page.tsx` | Lista de usuários com busca | 🟢 |
| `usuarios/[id]/page.tsx` | Perfil detalhado de usuário com seus presentes | 🟢 |
| `configuracoes/page.tsx` | Configurações globais da plataforma + status de integrações | 🟡 Em construção |

## Depende de
- `lib/supabase/admin` — acesso privilegiado ao banco (service_role)
- `components/admin/AdminNav.tsx` — navegação lateral do admin
- `components/admin/AdminProjectActions.tsx` — ações de suporte em presentes
- `app/api/admin/` — endpoints administrativos (projetos, usuários, pagamentos, webhooks, export CSV)

## Fluxo
1. Acesso protegido: middleware verifica `role = 'admin'` no JWT do Supabase
2. Dashboard (`/admin`): KPIs em tempo real via Supabase direto (Server Component)
3. Projetos: listagem com filtro por status, universo, plano
4. Pagamentos: controle financeiro completo com export CSV

## O que falta
- [ ] Configurações globais (preços, limites por plano)
- [ ] Ações manuais: reenviar e-mail, estender expiração, gerar link alternativo
