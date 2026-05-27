# /p/[slug] — Experiência do Destinatário

## O que é
Página pública que o destinatário abre pelo link recebido.
Exibe tela de desbloqueio e depois as telas da experiência personalizada no universo escolhido pelo criador.

## Status
🟡 Parcialmente implementado — tela de desbloqueio e router funcionais; 7 de 14 telas criadas.

## Arquivos desta pasta

| Arquivo | O que faz | Status |
|---|---|---|
| `page.tsx` | Server Component — valida hash, busca teaser no Supabase, gera OG metadata, renderiza `TelaDesbloqueioPage` | 🟢 |
| `_components/TelaDesbloqueioPage.tsx` | Tela de senha/nome antes de iniciar + bridge para templateRouter | 🟢 |
| `_components/templateRouter.tsx` | Roteia para o template do universo correto | 🟢 |
| `_components/templates/context.tsx` | Contrato `PresenteContext` + `experienciaDataToContext()` | 🟢 |
| `_components/templates/TelaAbertura.tsx` | Frase de abertura + nome do destinatário | 🟢 |
| `_components/templates/TelaCarta.tsx` | Carta escrita pelo criador com TypewriterText | 🟢 |
| `_components/templates/TelaGaleria.tsx` | Fotos em grid/polaroid temático | 🟢 |
| `_components/templates/TelaContador.tsx` | Contador de tempo juntos | 🟢 |
| `_components/templates/TelaFim.tsx` | Tela final com frase do universo | 🟢 |
| `_components/templates/MvpExperience.tsx` | Template MVP que orquestra múltiplas telas | 🟢 |

## As 14 telas planejadas

| # | Componente | O que exibe | Status |
|---|---|---|---|
| 1 | `TelaAbertura.tsx` | Frase de abertura + nome do destinatário + Ori | 🟢 |
| 2 | `TelaCarta.tsx` | Carta escrita pelo criador com TypewriterText | 🟢 |
| 3 | `TelaGaleria.tsx` | Fotos em grid/polaroid temático | 🟢 |
| 4 | `TelaPlaylist.tsx` | Músicas com embed e motivo de cada escolha | 🔴 |
| 5 | `TelaFlipCards.tsx` | Cards viráveis com memórias | 🔴 |
| 6 | `TelaLinhaTempo.tsx` | Linha do tempo da história | 🔴 |
| 7 | `TelaConquistas.tsx` | Conquistas do casal no estilo do universo | 🔴 |
| 8 | `TelaContador.tsx` | Contador de tempo juntos (anos/meses/dias) | 🟢 |
| 9 | `TelaModoDestino.tsx` | Compatibilidade por signos — condicional | 🔴 |
| 10 | `TelaMapaEstrelas.tsx` | Mapa do céu na data especial — condicional | 🔴 |
| 11 | `TelaJogo.tsx` | Mini-game do Ori — condicional | 🔴 |
| 12 | `TelaCartaFinal.tsx` | Carta de encerramento + assinatura | 🔴 |
| 13 | `TelaProposta.tsx` | Pergunta sim/não ou personalizada — condicional | 🔴 |
| 14 | `TelaFim.tsx` | Tela final com frase do universo | 🟢 |

## Como criar um template
1. Crie o arquivo em `_components/templates/NomeDaTela.tsx`
2. Receba as props: `ctx: PresenteContext` e `callbacks: TemplateCallbacks`
3. Importe o universo: `const universo = UNIVERSOS[ctx.universo.principal as UniversoId]`
4. Use `universo.paleta` para cores, `universo.microcopys` para textos,
   `universo.frases` para frases temáticas, `universo.ori` para o avatar
5. Registre o componente no `templateRouter.tsx`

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

## Fluxo interno
1. `page.tsx` (Server) valida o hash → busca teaser (nome, universo, status) no Supabase
2. Se não encontrado ou hash inválido → `notFound()`
3. Renderiza `TelaDesbloqueioPage` com o teaser
4. Destinatário digita código → POST `/api/presente/unlock` → retorna dados completos
5. `experienciaDataToContext()` transforma `ExperienciaData` em `PresenteContext`
6. `templateRouter` seleciona o template pelo `universo.principal`
7. Destinatário navega pelas telas com transições cinematográficas
8. Ao responder proposta → callbacks fazem POST em `/api/acceptance`

## O que falta
- [ ] Criar os 7 templates restantes (Playlist, FlipCards, LinhaTempo, Conquistas, ModoDestino, MapaEstrelas, Jogo, CartaFinal, Proposta)
- [ ] Animação de transição entre telas (Framer Motion — infra já criada em `components/experiencia/transitions.ts`)
- [ ] Persistir progresso de tela no banco (qual tela o destinatário parou)
- [ ] OG image dinâmica por presente para compartilhamento social
- [ ] Rate limiting no endpoint de unlock
