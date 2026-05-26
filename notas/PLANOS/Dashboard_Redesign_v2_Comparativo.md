# Dashboard do Criador — Redesign v2

## Documento Comparativo: Antes × Depois

**Data:** 2026-05-24
**Branch:** main
**Status:** Build Next.js passando. Pronto para deploy.

---

## 1. Resumo Executivo

O dashboard anterior sofria de **"festa de emoticons"** — emojis em praticamente todos os elementos visuais (sidebar, cards, badges, botões, labels), o que diluía a identidade premium do Espaço AmOri e transmitia uma percepção amadora. O redesign v2 substituiu todos os emojis por um sistema de ícones profissional (Tilda SVG + Lucide React), reorganizou a navegação em um sidebar estruturado, e redesenhou os cards de presente com uma timeline stepper horizontal que comunica progresso de forma clara e emocional.

---

## 2. Componente a Componente

### 2.1 Navegação Lateral (Sidebar)

#### ANTES — `DashboardSidebar.tsx`
- Logo: "Espaço AmOri" com emoji estrela dourada inline (`⭐` via SVG inline genérico)
- CTA: "✨ Nova Experiência" — emoji de faísca
- Itens de navegação: `"💌"` Projetos, `"🖼️"` Galeria de fotos, `"⚙️"` Minha Conta, `"🚪"` Sair
- Sem separação de seções (tudo misturado)
- Hover states inexistentes (apenas transição de opacidade)

#### DEPOIS — `DashboardSidebarV2.tsx`
- Logo: "Espaço AmOri" tipográfico refinado — letras `o` e `O` em rosa blush, sem nenhum ícone gráfico. A tipografia *é* a marca.
- CTA: "Nova Experiência" com ícone Tilda SVG `present` (18px), `hover:scale-110` no ícone, `hover:-translate-y-0.5` no botão, sombra rosa `0 4px 16px rgba(201,122,142,0.30)`
- Itens de navegação:
  - **Ateliê**: Projetos (`loveenvelope` Tilda), Galeria (`lovecard` Tilda, disabled com badge "Em breve")
  - **Conta**: Minha Conta (Lucide `User`), Sair (Lucide `LogOut`)
- Separação visual por seções com labels uppercase `text-[10px] font-semibold uppercase tracking-widest`
- Hover states elegantes: `hover:bg-rose-50/50` nos itens ativos, `hover:text-red-500` no Sair
- Mobile: top bar com "+ Nova" pill + hamburger, overlay drawer com backdrop-blur

**Por que:** Emojis são interpretados pelo sistema operacional com estilos inconsistentes (Apple vs Android vs Windows), quebrando a identidade visual. SVGs e ícones vetoriais garantem consistência de cor, peso e proporção em todos os dispositivos. A separação em seções "Ateliê" e "Conta" cria hierarquia mental para o usuário.

---

### 2.2 Estado Vazio (Empty State)

#### ANTES — `EmptyDashboard.tsx`
- Ilustração: emoji `💌` em `text-7xl animate-heartbeat` sobre fundo creme
- Copy genérica, sem CTA proeminente
- Layout centrado simples

#### DEPOIS — `EmptyStateV2.tsx`
- Ilustração: ícone Tilda SVG `loveenvelope` (80px) dentro de círculo 160px com background `var(--wiz-rose-light)`, com bolhas decorativas sutis (`opacity-30/40`)
- Headline: **"Seu primeiro presente começa aqui"** — emocional e orientadora
- Subtítulo: "Crie uma experiência única e surpreenda quem você ama com fotos, músicas e uma carta escrita do coração."
- CTA primário: "Criar minha primeira experiência" com ícone Lucide `ArrowRight` e `group-hover:translate-x-1`
- Microcopy de redução de fricção: "Leva menos de 5 minutos · Sem cartão de crédito para começar"
- Layout split: ilustração à esquerda + texto à direita em desktop, empilhado em mobile

**Por que:** O estado vazio é o primeiro contato de muitos usuários com o produto. Um emoji gigante pulando (`animate-heartbeat`) é infantilizante. A nova abordagem usa ilustração vetorial profissional (Tilda), copy persuasiva com proposta de valor clara, e microcopy que remove barreiras psicológicas ("menos de 5 minutos", "sem cartão"). O layout split cria hierarquia visual e parece um produto SaaS maduro.

---

### 2.3 Card do Presente (Ateliê Card)

#### ANTES — `PresenteCardV2.tsx`
- Header: emoji `💌` como fallback de foto de capa; emoji `❤️` no badge "Surpresa Aceita!"; emoji `✨` no badge "Aguardando resposta"; emoji `📝` no badge "Rascunho"
- Confetti de emojis flutuantes quando aceito: `['❤️', '🌹', '💕', '✨', '💖', '🌸']` animados em loop infinito
- Ações em pílula: `👁️ Visualizar`, `🔗 Copiar link`, `🔄 Editar`, `↗ Compartilhar` (seta genérica)
- Timeline: emojis `✨` (Criado), `🔓` (Ativo), `❤️`/`💭` (O Sim) — renderizados com `filter: grayscale(1)` quando inativo
- Resumo: emoji `📷` (Fotos), `🎵` (Playlist), `⭐` (Plano)
- Código de proteção: `🔑` emoji

#### DEPOIS — `PresenteAtelierCard.tsx`
- Header: ícone Tilda `loveenvelope` (28px) como fallback de foto de capa; badges com Lucide `Heart` (aceita), `Sparkles` (aguardando), `Pencil` (rascunho)
- Quando aceito: **glow radial sutil** (`radial-gradient(circle at 80% 20%, ${temaColor}20 0%, transparent 60%)`) ao invés de confetti de emojis — sofisticado, não gritante
- Ações em pílula: `Eye` (Visualizar), `LinkIcon`/`Check` (Copiar link), `Pencil` (Editar), `Share2` (Compartilhar) — todos ícones Lucide vetoriais
- Timeline stepper: ícones Lucide `Sparkles` (Criado), `Unlock` (Ativo), `Heart` (Aceitou!) — com `fill` dinâmico e animação de progresso via `motion.div`
- Resumo: círculo de cor (Tema), `ImageIcon` (Fotos), `Music` (Playlist), Tilda `ringring` (Plano)
- Código de proteção: `Lock` Lucide, com animação `AnimatePresence` no reveal
- Título emocional: seta substituída por `ArrowUpRight` Lucide (14px) entre nomes
- Delete button: `Trash2` Lucide no estado de confirmação, em vez de `!` genérico

**Por que:** O card é o elemento mais visto do dashboard. A presença de 15+ emojis nele criava ruído visual massivo. A timeline stepper com ícones vetoriais unifica a linguagem visual, a animação de progresso (`motion.div` com `easeOut`) dá feedback de realização ao usuário, e o glow radial mantém a celebração do "aceito" sem cair no kitsch. Ícones Lucide são stroke-based (1.5-1.8), elegantes e escalan perfeitamente.

---

### 2.4 Configurações da Conta

#### ANTES — `AccountSettings.tsx`
- Email: `✉️` emoji
- Perfil: `👤` emoji
- Alterar senha: `🔑` emoji
- Exportar dados: `📦` emoji
- Deletar conta: `🗑️` emoji
- Aviso de irreversibilidade: `⚠️` emoji
- Confirmações: `✓` caractere Unicode

#### DEPOIS — `AccountSettings.tsx`
- Email: `Mail` Lucide (20px, strokeWidth 1.5)
- Perfil: `UserCircle` Lucide
- Alterar senha: `KeyRound` Lucide
- Exportar dados: `Package` Lucide
- Deletar conta: `Trash2` Lucide (text-red-400)
- Aviso de irreversibilidade: `ShieldAlert` Lucide + "Esta ação é irreversível"
- Confirmações: `Check` Lucide (14px, strokeWidth 2.5)

**Por que:** A tela de configurações lida com dados sensíveis (senha, LGPD, deleção). Emojis nesse contexto reduzem a seriedade percebida da operação. Ícones Lucide `ShieldAlert` e `Trash2` comunicam o peso das ações de forma profissional, sem perder a delicadeza do brand (stroke fino, cores brand).

---

### 2.5 Compartilhamento (ShareSheet)

#### ANTES — `ShareSheet.tsx`
- Título: `📎` emoji
- Copiar: `📋` emoji
- WhatsApp: `💬` emoji
- Telegram: `✈️` emoji

#### DEPOIS — `ShareSheet.tsx`
- Título: `LinkIcon` Lucide (18px)
- Copiar: `Copy`/`Check` Lucide
- WhatsApp: `MessageCircle` Lucide
- Telegram: `Send` Lucide

**Nota:** Emojis nas *mensagens pré-preenchidas* de WhatsApp/Telegram (`💌 Criei algo especial...`) foram mantidos, pois esses são **conteúdo de compartilhamento** destinado ao destinatário, não UI do app.

**Por que:** O sheet de compartilhamento é uma extensão do card. Manter consistência com o resto do dashboard (sem emojis na UI) é crítico. As mensagens de terceiros (WhatsApp/Telegram) mantêm emojis porque são textos destinados a pessoas, não interface de software.

---

## 3. Sistema de Ícones Implementado

### Tilda SVG (ícones emocionais/ilustrativos)
| Ícone | Arquivo | Uso |
|-------|---------|-----|
| loveenvelope | `public/icons/tilda/valentine/loveenvelope.svg` | Projetos (nav), fallback capa, empty state |
| lovecard | `public/icons/tilda/valentine/lovecard.svg` | Galeria (nav, disabled) |
| present | `public/icons/tilda/valentine/present.svg` | CTA "Nova Experiência" |
| ringring | `public/icons/tilda/valentine/ringring.svg` | Badge Plano (resumo) |
| openheart | `public/icons/tilda/valentine/openheart.svg` | Reserva |
| twohearts | `public/icons/tilda/valentine/twohearts.svg` | Reserva |
| lovestory | `public/icons/tilda/valentine/lovestory.svg` | Reserva |
| lovetalk | `public/icons/tilda/valentine/lovetalk.svg` | Reserva |
| heart | `public/icons/tilda/valentine/heart.svg` | Reserva |
| settings, lock, unlock, download, trash, link, desktop, upload | `public/icons/tilda/system/` | Reserva futura |

**Conversão:** Todos os SVGs tiveram `fill:#FFFFFF;` substituído por `fill:currentColor;` via `sed`, permitindo controle de cor via CSS/Tailwind (`text-white`, `text-rose-400`, etc.).

### Lucide React (ícones funcionais)
| Ícone | Contexto |
|-------|----------|
| `User`, `LogOut`, `Menu`, `X` | Sidebar navegação |
| `RefreshCw` | Atualizar lista (com `animate-spin`) |
| `Heart` | Total aceitas no header (fill="currentColor"), badge Aceita |
| `Eye`, `Link`, `Check`, `Pencil`, `Share2` | Ações do card |
| `Trash2` | Excluir/confirmar exclusão |
| `Sparkles`, `Unlock`, `Heart` | Timeline stepper |
| `ImageIcon`, `Music`, `ArrowUpRight`, `Lock` | Resumo do card |
| `Mail`, `UserCircle`, `KeyRound`, `Package`, `ShieldAlert` | Configurações de conta |
| `MessageCircle`, `Send` | ShareSheet (WhatsApp, Telegram) |

---

## 4. Impacto Visual Sistemático

| Aspecto | Antes | Depois |
|---------|-------|--------|
| **Emojis na UI** | ~40+ instâncias | 0 (na UI do app; apenas em mensagens de compartilhamento de terceiros) |
| **Sistema de ícones** | Inexistente (emojis como ícones) | Duplo: Tilda SVG (ilustração emocional) + Lucide (funcional) |
| **Timeline** | Emojis estáticos com grayscale | Stepper vetorial com progresso animado (`motion.div`) |
| **Feedback "aceito"** | Confetti de emojis em loop | Glow radial sutil + badge `Heart` |
| **Hover states** | Opacidade genérica | `bg-rose-50/50`, `translate`, `scale`, color transitions |
| **Empty state** | Emoji pulando | Split layout com ilustração vetorial + copy persuasiva |
| **Seriedade LGPD** | Emojis em delete/export | Ícones apropriados (`Trash2`, `ShieldAlert`, `Package`) |

---

## 5. Arquivos Criados, Modificados e Deprecados

### Criados
- `components/dashboard/DashboardSidebarV2.tsx`
- `components/dashboard/EmptyStateV2.tsx`
- `components/dashboard/PresenteAtelierCard.tsx`
- `components/dashboard/TildaIcon.tsx`
- `public/icons/tilda/valentine/` (9 SVGs)
- `public/icons/tilda/system/` (8 SVGs)
- `notas/PLANOS/Dashboard_Redesign_v2_Comparativo.md` (este documento)

### Modificados
- `app/dashboard/page.tsx` — importa novos componentes V2, substitui emojis por Lucide
- `components/dashboard/AccountSettings.tsx` — todos os emojis → Lucide
- `components/dashboard/ShareSheet.tsx` — emojis da UI → Lucide

### Deprecados (removidos das referências, podem ser deletados)
- `components/dashboard/DashboardSidebar.tsx`
- `components/dashboard/EmptyDashboard.tsx`
- `components/dashboard/PresenteCard.tsx`
- `components/dashboard/PresenteCardV2.tsx`

---

## 6. Como Fazer o Deploy

O build Next.js está passando (`next build` exit code 0). Para subir na Vercel:

```bash
# 1. Verifique se está na branch main
git branch

# 2. Adicione os novos arquivos
git add components/dashboard/DashboardSidebarV2.tsx \
  components/dashboard/EmptyStateV2.tsx \
  components/dashboard/PresenteAtelierCard.tsx \
  components/dashboard/TildaIcon.tsx \
  public/icons/tilda/ \
  app/dashboard/page.tsx \
  components/dashboard/AccountSettings.tsx \
  components/dashboard/ShareSheet.tsx \
  notas/PLANOS/Dashboard_Redesign_v2_Comparativo.md

# 3. Commit
git commit -m "feat: redesign dashboard do criador v2 — sem emojis, ícones Tilda + Lucide, timeline stepper"

# 4. Push (se o remote estiver configurado)
git push origin main

# 5. Deploy via Vercel (CLI ou dashboard web)
# Se tiver Vercel CLI:
vercel --prod
```

**Checklist pré-deploy:**
- [x] Build local passa
- [x] Sem TypeScript errors
- [ ] Remover arquivos deprecados (opcional — pode ser feito em follow-up)
- [ ] Verificar se `public/icons/tilda/` está incluído no `.vercelignore` (se houver)

---

## 7. Próximos Passos Sugeridos

1. **Remover arquivos deprecados** (`DashboardSidebar.tsx`, `EmptyDashboard.tsx`, `PresenteCard.tsx`, `PresenteCardV2.tsx`) — limpa o bundle e evita manutenção dupla.
2. **Aplicar mesmo sistema de ícones** ao wizard (`/criar`) e às telas de auth se ainda houver emojis lá.
3. **Otimizar SVGs Tilda** — alguns ainda carregam metadata do Adobe Illustrator; pode-se minificar via `svgo` para reduzir ~30% do tamanho.
4. **Adicionar testes visuais** (opcional): screenshot tests dos estados empty, card com timeline, e sidebar.

---

*Documento gerado automaticamente pós-implementação.*
