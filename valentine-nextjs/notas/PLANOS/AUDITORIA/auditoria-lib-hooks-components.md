# Auditoria — `lib/`, `hooks/`, `components/`

**Data:** 2026-06-02 · **Contexto:** mesmo processo de auditoria+reorg aplicado a `app/api` e `app/`, agora nas pastas de **módulos** (não-rotas). Aqui **não há URL nem route group** — reorganizar é só mover arquivo para subpasta, e o único risco seria **quebra de import** (`@/lib/…`, `@/hooks/…`, `@/components/…`). **Nada foi movido nem removido nesta rodada** — só mapeamento.

**Método:** resolvedor de imports em Python (entende alias `@/*`→raiz, caminhos relativos, resolução de `index` e extensões) varrendo `app/ components/ lib/ hooks/`; verificação cruzada com `tests/` e `__tests__/`; confirmação manual de cada candidato (bytes, `diff`, git-tracked).

---

## 0. Estado atual da estrutura

Conclusão geral: **`lib/` e `components/` já estão bem setorizados; `hooks/` é minúsculo.** O ganho de "reorganizar por setor" aqui é **baixo** — o valor real desta auditoria são os **arquivos mortos** (seção A).

| Pasta | Arquivos | Organização |
|---|---|---|
| `lib/` | 56 | **15 subpastas de domínio** (`admin`, `astrologia`, `auth`, `email`, `helpers`, `infra`, `ori`, `pagamento`, `presente`, `prompts`, `repositories`, `security`, `supabase`, `universos`, `youtube`) + **11 arquivos de infra transversal na raiz** |
| `hooks/` | 5 | tudo na raiz (`useAstrologia`, `useAuth`, `useConversationFlow`, `useOriReacoes`, `useProfile`) |
| `components/` | 37 | já segmentado: `admin/` (30, dominante) · `checkout/` · `layout/` · `shared/` · `ui/` |

Os **11 arquivos soltos em `lib/`** (`apiClient`, `apiHandler`, `cacheTags`, `cronAuth`, `db-types`, `env`, `errors`, `http`, `logger`, `safeRedirect`, `validations`) são **infra transversal** usada por todos os setores — estão razoavelmente no lugar (raiz = "core"). Movê-los para um `lib/core/` exigiria reescrever **muitos** imports (`env`/`logger`/`errors`/`http` são onipresentes) para ganho só cosmético.

---

## A. Arquivos mortos confirmados (0 importadores, inclusive testes)

### A1. `lib/email/` — 6 stubs **vazios (0 bytes)** 🔴
- `client.ts`, `escape.ts`, `index.ts`, `template.ts`, `templates/base.ts`, `types.ts` — **todos 0 bytes**, rastreados pelo git (commitados vazios por engano).
- A implementação **viva** é `lib/email/email.ts` (8 importadores: crons E6/E7/E9, reset-password, email admin, unlock E2, link destinatário E8, mensagens E5). Ela só importa `'server-only'`, `resend` e `../env` — **não usa** nenhum desses 6 stubs.
- **Recomendação:** remover os 6 (e a pasta `templates/`, que fica vazia). Risco zero — são arquivos vazios sem nenhum import.

### A2. `lib/ori/prompts/carta.ts` — **duplicata idêntica** 🔴
- `diff` com `lib/prompts/carta.ts` = **idênticos** (cópia exata, 56 linhas).
- O **vivo** é `lib/prompts/carta.ts` (importado por `app/api/(criador)/sugestao-carta/route.ts:8`). A cópia em `lib/ori/prompts/` tem **0 importadores**.
- **Recomendação:** remover `lib/ori/prompts/carta.ts` (a pasta `lib/ori/` mantém `oriReacoes.ts`).

### A3. `lib/infra/fotos-presentes.ts` — superseicionado 🔴
- 41 linhas, **0 importadores**. O **vivo** é `lib/infra/fotoUrl.ts` (`fotoUrl`/`thumbUrl`/`heroUrl`, usado em `PresenteAtelierCard`). As ocorrências de `"fotos-presentes"` no código são o **nome do bucket** Supabase (string), não imports deste módulo.
- **Recomendação:** remover após confirmar que toda geração de URL de foto passa por `fotoUrl.ts`.

### A4. `components/admin/AdminPagamentoStatusBadge.tsx` — morto 🔴
- 39 linhas, **0 referências** em qualquer lugar (nem testes). Papel: admin. Provável resíduo de iteração da tela de pagamentos.
- **Recomendação:** remover após conferir que o badge de status usado hoje vem de outro componente.

### A5. `components/ui/Card.tsx` — morto 🔴
- 34 linhas, **0 referências**. Primitivo de UI nunca adotado.
- **Recomendação:** remover.

> `hooks/` — **nenhum arquivo morto** (os 5 hooks têm importadores).

---

## B. Reorg por setor — veredito: **não recomendado** (já setorizado)

Diferente de `app/api` (ganho alto, `git mv` sem custo de import), aqui:
- `lib/` e `components/` **já estão organizados por domínio**. Não há bagunça a resolver.
- Qualquer movimentação de módulo **reescreve imports** em cascata (sem o "de graça" do route group). Ex.: mover os 11 infra de `lib/` para `lib/core/` tocaria dezenas de arquivos por ganho cosmético.
- `hooks/` tem só 5 arquivos — setorizar não compensa.

**Sugestão (opcional, baixa prioridade):** se quiser padronizar no futuro, sub-agrupar `components/admin/` (30 arquivos) por tela (`admin/usuarios`, `admin/pagamentos`, mantendo `admin/ui`) — mas é tidy interno, não urgente.

---

## Resumo executivo

| Arquivo | Pasta | Linhas | Status | Ação |
|---|---|---|---|---|
| `email/{client,escape,index,template,templates/base,types}.ts` | lib | 0×6 | **vazios** | remover (6 arquivos) |
| `ori/prompts/carta.ts` | lib | 56 | duplicata idêntica | remover (usar `lib/prompts/carta.ts`) |
| `infra/fotos-presentes.ts` | lib | 41 | morto | remover (usar `fotoUrl.ts`) |
| `admin/AdminPagamentoStatusBadge.tsx` | components | 39 | morto | remover |
| `ui/Card.tsx` | components | 34 | morto | remover |

- **Total removível: 10 arquivos / ~170 linhas + 6 stubs vazios.**
- **Risco de remoção: mínimo** — por definição têm 0 importadores, então remover não quebra build/import. Ainda assim, é mudança de código (deleções) → fazer em commit próprio com `next build` + testes verdes.
- **Reorg estrutural:** não recomendado (pastas já setorizadas). Hooks sem mortos.
