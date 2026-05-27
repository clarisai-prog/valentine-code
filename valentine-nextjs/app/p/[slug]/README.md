# /p/[slug] — Experiência do Destinatário

## O que é
Página pública que o destinatário abre pelo link recebido.
Exibe tela de desbloqueio e depois as 14 telas da experiência personalizada no universo escolhido pelo criador.

## Status
🟡 Parcialmente implementado — `page.tsx` funcional; `TelaDesbloqueioPage` e `templateRouter` são stubs; templates não existem.

> ⚠ **Nota:** O conteúdo original dizia "🔴 Em construção — estrutura e contratos prontos, telas não implementadas."
> O status correto é 🟡: `page.tsx` já é funcional (Server Component real com fetch, metadata OG e validação de hash).
> O que é stub são os dois Client Components e a pasta de templates.

## Arquivos desta pasta

| Arquivo | O que faz | Status |
|---|---|---|
| `page.tsx` | Server Component — valida hash, busca teaser no Supabase, gera OG metadata, renderiza `TelaDesbloqueioPage` | 🟢 |
| `_components/TelaDesbloqueioPage.tsx` | Tela de senha/nome antes de iniciar | 🔴 Stub |
| `_components/templateRouter.tsx` | Roteia para o template do universo correto | 🔴 Stub |
| `_components/templates/context.tsx` | Contrato `PresenteContext` + `experienciaDataToContext()` | 🟢 |
| `_components/templates/` | Pasta dos 14 templates de tela | 🔴 Vazia |

> ⚠ **Notas sobre a tabela acima:**
> - `page.tsx` foi marcado 🟡 Stub no conteúdo original — está **errado**. É um Server Component
>   completamente funcional: valida o formato do hash (`/^[a-z0-9]{12}$/`), busca no Supabase
>   via `supabaseAdmin`, gera `generateMetadata` com OG tags, e chama `notFound()` quando necessário.
> - `page.tsx` **não monta PresenteContext** nem **não renderiza TemplateRouter** diretamente —
>   ele renderiza `TelaDesbloqueioPage` com o teaser (dados mínimos pré-unlock). O `PresenteContext`
>   completo só é construído após o desbloqueio, dentro de `TelaDesbloqueioPage` (quando implementada).
> - `_components/templates/` tem apenas `context.tsx` — não está vazia, mas não tem templates de tela.

## As 14 telas a implementar

| # | Componente | O que exibe | Status |
|---|---|---|---|
| 1 | `TelaAbertura.tsx` | Frase de abertura + nome do destinatário + Ori | 🔴 |
| 2 | `TelaCarta.tsx` | Carta escrita pelo criador com TypewriterText | 🔴 |
| 3 | `TelaGaleria.tsx` | Fotos em grid/polaroid temático | 🔴 |
| 4 | `TelaPlaylist.tsx` | Músicas com embed e motivo de cada escolha | 🔴 |
| 5 | `TelaFlipCards.tsx` | Cards viráveis com memórias | 🔴 |
| 6 | `TelaLinhaTempo.tsx` | Linha do tempo da história | 🔴 |
| 7 | `TelaConquistas.tsx` | Conquistas do casal no estilo do universo | 🔴 |
| 8 | `TelaContador.tsx` | Contador de tempo juntos (anos/meses/dias) | 🔴 |
| 9 | `TelaModoDestino.tsx` | Compatibilidade por signos — condicional se `extras.destino.ativo` | 🔴 |
| 10 | `TelaMapaEstrelas.tsx` | Mapa do céu na data especial — condicional se `extras.mapaEstrelas.ativo` | 🔴 |
| 11 | `TelaJogo.tsx` | Mini-game do Ori — condicional se `extras.jogo.ativo` | 🔴 |
| 12 | `TelaCartaFinal.tsx` | Carta de encerramento + assinatura | 🔴 |
| 13 | `TelaProposta.tsx` | Pergunta sim/não ou personalizada — condicional se `extras.proposta.ativo` | 🔴 |
| 14 | `TelaFim.tsx` | Tela final com frase do universo | 🔴 |

## Como criar um template
1. Crie o arquivo em `_components/templates/NomeDaTela.tsx`
2. Receba as props: `ctx: PresenteContext` e `callbacks: TemplateCallbacks`
3. Importe o universo: `const universo = UNIVERSOS[ctx.universo.principal as UniversoId]`
4. Use `universo.paleta` para cores, `universo.microcopys` para textos,
   `universo.frases` para frases temáticas, `universo.ori` para o avatar
5. Registre o componente no `templateRouter.tsx`

> ⚠ **Nota:** O passo 3 original usava `UNIVERSOS[ctx.universo.principal]` sem cast,
> o que gera erro TypeScript pois `ctx.universo.principal` é `string`, não `UniversoId`.
> Use o cast `as UniversoId` ou um helper de lookup.

## Depende de
- `lib/universos/index.ts` — `ConfigUniverso` com `paleta`, `microcopys`, `frases`, `ori`, `jogo`
- `lib/presente/getPresente.ts` — busca presente com cache por slug
- `lib/presente/contador.ts` — textos do contador de tempo
- `lib/presente/modoDestino.ts` — lógica do modo destino
- `lib/supabase/admin` — acesso server-side no `page.tsx`
- `components/shared/TypewriterText.tsx` — animação de texto nas cartas
- `components/shared/UniversoProvider.tsx` — injeta universo no contexto React
- `app/api/presente/unlock` — valida desbloqueio e retorna dados completos
- `app/api/acceptance` — registra resposta da proposta

> ⚠ **Nota:** O conteúdo original listava `app/api/presente/acceptance` — o caminho real
> é `app/api/acceptance/route.ts` (raiz da API, não sob `/presente/`).

## Fluxo interno
1. `page.tsx` (Server) valida o hash → busca teaser (nome, universo, status) no Supabase
2. Se não encontrado ou hash inválido → `notFound()`
3. Renderiza `TelaDesbloqueioPage` com o teaser
4. *(a implementar)* Destinatário digita código → POST `/api/presente/unlock` → retorna dados completos
5. *(a implementar)* `experienciaDataToContext()` transforma `ExperienciaData` em `PresenteContext`
6. *(a implementar)* `templateRouter` seleciona o template pelo `universo.principal`
7. *(a implementar)* Destinatário navega pelas 14 telas com transições cinematográficas
8. *(a implementar)* Ao responder proposta → callbacks fazem POST em `/api/acceptance`

## O que falta
- [ ] Implementar `TelaDesbloqueioPage.tsx` (unlock + bridge para templateRouter)
- [ ] Implementar `templateRouter.tsx` com switch por universo
- [ ] Criar os 14 templates listados acima
- [ ] Animação de transição entre telas (Framer Motion — infra já criada em `components/experiencia/transitions.ts`)
- [ ] Persistir progresso de tela no banco (qual tela o destinatário parou)
- [ ] OG image dinâmica por presente para compartilhamento social
- [ ] Rate limiting no endpoint de unlock
