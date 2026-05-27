# /p/[slug] — Experiência do Destinatário

## O que é
Página pública acessada pelo destinatário via link único. Exibe a tela de desbloqueio (proteção por código) e depois renderiza a experiência de 12 telas personalizada.

## Status
🟢 Funcional — desbloqueio e experiência romantico template funcionando. Outros universos usam fallback romantico.

## Arquivos desta pasta
| Arquivo | O que faz | Status |
|---------|-----------|--------|
| `page.tsx` | Server Component: busca dados do presente pelo hash, passa teaser para client | 🟢 |
| `_components/TelaDesbloqueioPage.tsx` | Client: gerencia estado unlock → template; chama callbacks de resposta | 🟢 |
| `_components/templateRouter.tsx` | Seleciona o template correto pelo universo; fallback para romantico | 🟢 |
| `_components/templates/context.tsx` | Normaliza dados brutos do Supabase para `PresenteContext` tipado | 🟢 |

## Depende de
- `lib/supabase/admin` — busca server-side dos dados do presente
- `app/api/presente/teaser/[hash]` — dados públicos pré-desbloqueio
- `app/api/presente/unlock` — desbloqueio com código de proteção
- `app/api/acceptance` — resposta à proposta do criador
- `app/api/respostas` — resposta à pergunta personalizada
- `components/experiencia/` — Tela01–12, OriFloating, templates por universo

## Fluxo
1. `page.tsx` (Server) busca o presente pelo `slug` (link_hash) no Supabase
2. Se não encontrado → `notFound()`
3. Passa dados do teaser (nome, universo, status) para `TelaDesbloqueioPage`
4. Destinatário vê tela de desbloqueio → digita código (se houver) → POST `/api/presente/unlock`
5. Unlock retorna dados completos → `normalizarParaContexto` transforma em `PresenteContext`
6. `templateRouter` seleciona o template pelo `universo.principal`
7. Usuário navega pelas 12 telas com transições cinematográficas
8. Ao responder proposta/pergunta → callbacks fazem POST nas APIs correspondentes

## O que falta
- [ ] Templates individuais por universo (viagem, gamer, etc.) — hoje todos usam romantico
- [ ] OG image dinâmica por presente para compartilhamento social
- [ ] Proteção contra bots (rate limiting no unlock)
- [ ] Analytics de tempo por tela
