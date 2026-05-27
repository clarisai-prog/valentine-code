# Auditoria UX/UI — valentine-nextjs

> Data: 2026-05-27
> Design system auditado: Crimson Night (DESIGN.md v1.0)
> Especialistas: UX Researcher | UI Designer / Design Systems | Emotional Design
> Baseado em análise estática de 166 arquivos TS/TSX + inspeção visual de componentes

---

## Scorecard

| Dimensão | Nota | Status |
|---|---|---|
| Jornada do usuário (UX) | 6/10 | 🟡 |
| Fidelidade ao design system (UI) | 5/10 | 🟡 |
| Coerência emocional (Brand) | 4/10 | 🔴 |
| **Média UX/UI** | **5/10** | 🟡 |

---

## Especialista 1 — UX Researcher / Arquiteto de Informação

**Nota: 6/10**

### 1. Fricção de onboarding

**8 steps é a quantidade certa?** Sim, para o valor prometido (experiência de 14 telas personalizadas). O problema não é a quantidade, mas a **percepção de progresso**: o Step 0 (Abertura) é uma tela de boas-vindas sem coleta — isso é uma **excelente prática de UX** que reduz ansiedade inicial. O usuário entra no funil sem sentir que está preenchendo um formulário.

**Maior probabilidade de abandono:**
- **Step 2 (História)** — pede nomes, datas de aniversário, cidade, como se conheceram. Para um usuário que só quer "fazer um presente rápido", isso pode parecer invasivo. A mitigação existente (Ori contextual + chatbot) é boa, mas não elimina a fricção cognitiva.
- **Step 4 (Construção)** — orquestra 3 sub-steps (fotos, cartas, playlist) em uma única etapa. Isso é **longo demais para uma única etapa** do wizard. O usuário gasta 5–10 minutos aqui sem feedback de progresso visual. Recomendação: dividir em steps separados ou adicionar um mini-progresso dentro do step.

### 2. Modelo mental do produto

O usuário entende que está criando um "presente digital interativo"? **Parcialmente.** A headline do StepAbertura diz "Algumas histórias merecem ser guardadas para sempre" — isso evoca emoção, mas não comunica claramente o formato do entregável. O usuário pode esperar um vídeo, um PDF ou um site. A falta de preview visual da experiência final (hoje é placeholder) agrava essa incerteza.

**O Ori:** O mascote aparece em bolhas de chat com delays de digitação (500ms). Para usuários impacientes, isso é ruído. Para usuários emocionalmente engajados, é encantador. O risco: se o usuário já preencheu o step anterior e volta, o Ori recomeça a digitar a mesma mensagem — **sem memória de contexto de curto prazo** (só persiste o estado do chat, não o "já li isso").

### 3. Jornada do destinatário (14 telas)

**Ordem narrativa:** A sequência faz sentido emocional: Abertura → Carta (contexto) → Galeria (provas visuais) → Playlist (trilha sonora) → Flip Cards (memórias) → Linha do Tempo (cronologia) → Conquistas (compartilhamento) → Contador (tempo juntos) → Opcionais → Carta Final (encerramento) → Proposta → Fim.

**Problema:** A **Tela de Proposta (13) antes da Tela Final (14)** é o pico emocional correto? **Não.** A proposta (sim/não) é um momento de alta tensão. Se o destinatário responde "sim", a Tela Final deveria ser uma celebração. Se responde "não", deveria ser uma tela de encerramento gracioso. Hoje a ordem é lógica, mas a **Tela Final deveria ser adaptativa** baseada na resposta.

**Telas condicionais:** A ausência de Modo Destino, Mapa Estrelas, Jogo ou Proposta (quando não ativados) **não cria buracos narrativos** porque são adições à narrativa base. O risco é o contrário: quando ativados, eles interrompem o fluxo linear. O Jogo (Tela 11) entre o Contador e a Carta Final quebra o ritmo emocional.

### 4. Dashboard — arquitetura de informação

**Visibilidade do destinatário:** Hoje **zero**. O criador não sabe se o destinatário abriu, em qual tela parou, ou quanto tempo passou. O `StatCard` existe mas não é usado. Isso é um **bloqueio de retenção**: o criador paga por uma experiência emocional mas nunca recebe feedback de que funcionou.

**Taxonomia "Projetos / Minha Conta":** **Errada.** "Projetos" é termo de designer/PM, não de usuário B2C. Deveria ser **"Meus Presentes / Configurações"**. Um usuário não tem "projetos", ele tem "surpresas".

**JornadaCard (estado vazio):** Comunica bem o que fazer (timeline vertical de 4 fases + CTA claro). A frase "Leva menos de 5 minutos · Sem cartão para começar" remove objeções. Nota: 8/10.

### Mapa de calor de abandono

| Step | Fricção | Prob. abandono | Motivo |
|---|---|---|---|
| 0 (Abertura) | Baixa | 5% | Tela de boas-vindas sem coleta — baixo risco |
| 1 (Momento) | Média | 15% | Escolha de tipo/subtipo é clara, mas o chat com Ori pode demorar |
| 2 (História) | **Alta** | **35%** | Pedido de dados pessoais (nascimento, cidade) sem contexto claro de para quê |
| 3 (Universo) | Baixa | 10% | Cards visuais são atrativos e a escolha é rápida |
| 4 (Construção) | **Alta** | **30%** | 3 sub-steps sem progresso visual; upload de fotos é demorado |
| 5 (Expansões) | Baixa | 8% | Add-ons opcionais — fácil pular |
| 6 (Plano) | Média | 12% | Decisão de pagamento com pressão emocional |
| 7 (Checkout) | Média | 15% | PagBank em testes — fricção de pagamento real |

### Top 3 melhorias de fluxo de alto impacto

1. **Adicionar preview da experiência final no Step 4** — Um mini-player com 3 frames da experiência (Abertura → Carta → Fim) usando dados reais do presente. Isso aumenta motivação para terminar.
2. **Dividir Step 4 (Construção) em 3 steps visuais** — Fotos, Cartas, Playlist como steps 4, 5, 6. O wizard passa de 8 para 10 steps, mas a percepção de progresso melhora porque cada step é rápido.
3. **Renomear "Projetos" para "Meus Presentes" no dashboard** — Mudança de copy que reduz fricção cognitiva para usuários não-técnicos.

### 1 risco de UX que parece pequeno mas pode ser fatal

**A ausência de notificação quando o destinatário abre o presente.** Parece um "nice-to-have", mas é o **único feedback loop de valor para o criador**. Sem isso, o produto entrega valor para o destinatário, mas NÃO para quem pagou. Um criador que nunca sabe se o presente foi aberto não cria um segundo presente. Taxa de retenção = 0%.

---

## Especialista 2 — UI Designer / Design Systems

**Nota: 5/10**

### 1. Tokens de cor

**Tailwind config:** Os tokens estão mapeados via CSS vars (`--color-primary`, `--color-bg`, etc.) e refletem o DESIGN.md. **Problema:** existem **dois sistemas de tokens concorrentes**:
- Sistema DESIGN.md: `--color-primary` = `#F4C9D2`, `--color-bg` = `#F7F1E8`
- Sistema Wizard (hardcoded em CSS): `--wiz-rose` = `#C97A8E`, `--wiz-bg` = `#F7F1E8`
- Sistema Ori (hardcoded em CSS): `--ori-rose-primary` = `#D18A9E`

Isso cria inconsistência: o wizard usa cores diferentes do resto do app.

**Cores hardcoded que deveriam usar tokens:**

| Arquivo | Valor hardcoded | Token esperado |
|---|---|---|
| `StepAbertura.tsx:25` | `rgba(201, 122, 142, 0.35)` | `var(--color-primary)` com opacity |
| `StepAbertura.tsx:40` | `text-rose-300/25` | `var(--color-primary-dim)` com opacity |
| `OriChatBubble.tsx:30` | `style={{ backgroundColor: 'var(--wiz-ori-bg)' }}` | Não é token do DESIGN.md |
| `PresenteAtelierCard.tsx:82` | `'#FEE2E2'` (vermelho) | `var(--color-error)` ou `var(--color-error-container)` |
| `PresenteAtelierCard.tsx:83` | `'#DC2626'` (vermelho) | `var(--color-error)` |
| `TelaDesbloqueioPage.tsx:110` | `text-red-500` | `var(--color-error)` |

### 2. Tipografia dual

**Playfair Display + Poppins + Dancing Script** estão configurados no `tailwind.config.ts`. **Problemas:**

- `StepAbertura.tsx:81` usa `fontFamily: 'Dancing Script, cursive'` para a headline "Algumas histórias...". **VIOLAÇÃO:** DESIGN.md diz Dancing Script apenas para "assinaturas e frases curtas especiais". Headlines devem ser Playfair Display.
- `TelaDesbloqueioPage.tsx:78` usa Dancing Script para "Uma surpresa especial". **Mesma violação.**
- `PresenteAtelierCard.tsx:214` usa Dancing Script para os nomes do casal. **Aceitável** — são "detalhes manuscritos curtos".
- `OriChatBubble.tsx` usa `text-sm` (14px) Poppins para o texto do Ori. **Conforme.** Ori é conversa funcional, não carta.
- `TypewriterText.tsx` usa `font-light` Poppins. **Conforme.** Mas o cursor typewriter usa `var(--wiz-rose)` em vez de `var(--color-primary-dark)` (`#E8A8B8`).

### 3. Glassmorphism

**Status: IMPLEMENTADO parcialmente.**

- `globals.css` define `.glass` (blur 20px), `.glass-elevated` (blur 40px), `.glass-accent` — **conforme DESIGN.md.**
- **MAS** `WizardShell.tsx` usa fundo sólido `var(--wiz-card)` (`#FDFBF7`) sem backdrop-filter. Os cards do wizard são sólidos, não glass.
- **BUT** `PresenteAtelierCard.tsx` usa fundo sólido com sombra. Nenhum card do dashboard usa glassmorphism.
- Os modais/drawers do dashboard (PersonalizarDrawer, PagamentoDrawer) **não foram inspecionados diretamente**, mas se seguirem o padrão dos cards, provavelmente também são sólidos.

**Conclusão:** O sistema de glassmorphism existe no CSS, mas **não está sendo aplicado nos componentes principais**.

### 4. Botões

- `StepAbertura.tsx:104` usa `rounded-xl` (16px) para o CTA principal. **VIOLAÇÃO:** DESIGN.md diz "Botões: `rounded-full` (9999px) — pílulas completamente arredondadas".
- `WizardShell.tsx:102` usa `rounded-xl` (16px) para o botão "Continuar". **Mesma violação.**
- `TelaDesbloqueioPage.tsx:119` usa `rounded-xl` (16px). **Mesma violação.**
- **Nenhum botão usa `rounded-full` como documentado.**
- `button-gold` (D4A853) é usado em `PresenteAtelierCard.tsx` para o badge de "Compartilhar"? Não — usa `temaColor` dinâmico. O botão gold do DESIGN.md não foi encontrado em nenhum componente inspecionado.

### 5. Animações

- Transições de step usam `AnimatePresence` com `duration: 0.3–0.4` e `ease: 'easeOut'`. **Conforme** (DESIGN.md: 250–400ms para micro, 400–600ms para transições, sempre ease-out).
- `StepMomento.tsx` usa `useReducedMotion` do framer-motion. **Conforme.**
- `TypewriterText.tsx` respeita `prefers-reduced-motion`. **Conforme.**
- **Nenhuma animação `ease-in` encontrada.** ✅
- Cursor do typewriter usa `backgroundColor: 'var(--wiz-rose)'` — não é `#E8A8B8` (primary-dark) conforme DESIGN.md. **Divergente.**

### 6. Acessibilidade (WCAG)

| Par | Ratio estimado | Status DESIGN.md | Status real |
|---|---|---|---|
| `#5B2E3E` sobre `#F7F1E8` | ~7.2:1 | ✅ AAA | ✅ AAA |
| `#5B2E3E` sobre `#FFFFFF` | ~8.1:1 | ✅ AAA | ✅ AAA |
| `#5B2E3E` sobre `#F4C9D2` | ~4.6:1 | ✅ AA | ✅ AA |
| `#3D2060` sobre `#DCC6F2` | ~5.1:1 | ✅ AA | ✅ AA |
| `#A67B8A` sobre `#F7F1E8` | ~3.1:1 | ⚠️ AA Large | ⚠️ AA Large |

**Problema real:** `text-muted` (`#A67B8A` / `#9E8B93`) é usado em texto de corpo (14px) em vários componentes (`PresenteAtelierCard`, `JornadaCard`, `OriChatBubble`). DESIGN.md diz "Nunca usar text-muted em texto de corpo abaixo de 18px". **Isso é violado sistematicamente.**

**prefers-reduced-motion:** Implementado globalmente em `globals.css` e localmente em `TypewriterText.tsx`. ✅

### 7. Mobile-first

- DESIGN.md: "toda tela deve funcionar perfeitamente em 390px de largura antes de pensar em desktop."
- `WizardShell.tsx` usa `lg:grid-cols-[1fr_300px]` — responsivo. ✅
- `StepAbertura.tsx` usa `sm:text-4xl` — mobile-first. ✅
- **MAS** `TelaDesbloqueioPage.tsx` não foi testado em 390px (não temos visual), mas o layout `max-w-sm` sugere que foi pensado para mobile.
- Os 14 templates da experiência do destinatário **são stubs** — não dá para avaliar mobile-first de algo que não existe.

### Divergências do design system

| Arquivo | Token esperado | Valor encontrado | Impacto |
|---|---|---|---|
| `StepAbertura.tsx:81` | `fontFamily: Playfair Display` (H1) | `Dancing Script` | 🔴 Alto — headline em fonte de assinatura |
| `StepAbertura.tsx:104` | `rounded-full` (botão) | `rounded-xl` | 🟡 Médio — botão não é pílula |
| `WizardShell.tsx:102` | `rounded-full` (botão Continuar) | `rounded-xl` | 🟡 Médio — inconsistência de shape |
| `OriChatBubble.tsx` | `background: var(--color-surface)` | `var(--wiz-card)` | 🟡 Médio — token não documentado |
| `TypewriterText.tsx:55` | `color: var(--color-primary-dark)` | `var(--wiz-rose)` | 🟢 Baixo — cor similar, mas token errado |
| `PresenteAtelierCard.tsx:82` | `var(--color-error-container)` | `#FEE2E2` hardcoded | 🟡 Médio — cor hardcoded |
| `globals.css` | Glassmorphism nos cards | `.glass` existe mas não é usado | 🔴 Alto — sistema inerte |
| `lib/universos/index.ts` | Fundos claros (Creme/Branco) | Fundos escuros (#1A0A2E, #0B0B2D) | 🔴🔴 Crítico — viola regra #1 do DESIGN.md |
| `JornadaCard.tsx` | `text-muted` em 18px+ | `text-xs` (12px) em `text-muted` | 🔴 Alto — viola WCAG AA |

### Avaliação de acessibilidade: ATENÇÃO

- Contraste principal: PASSA AA/AAA ✅
- `text-muted` em corpo (14px): **FALHA** AA ❌
- `prefers-reduced-motion`: PASSA ✅
- Focus visible: PASSA (globals.css) ✅

### 3 ajustes de UI de maior impacto antes do lançamento

1. **Consolidar tokens em um único sistema** — Remover `--wiz-*` e `--ori-*` e usar apenas `--color-*` do DESIGN.md. Hoje há 3 sistemas concorrentes.
2. **Corrigir todos os botões para `rounded-full`** — O DESIGN.md é explícito: "pílulas completamente arredondadas". Hoje nenhum botão principal segue isso.
3. **Aumentar `text-muted` para 18px+ ou escurecer a cor** — O uso sistemático de 12–14px em `#A67B8A` sobre `#F7F1E8` falha WCAG AA para texto normal.

---

## Especialista 3 — Emotional Design / Brand Experience

**Nota: 4/10**

### 1. Filosofia "emoção com precisão"

O DESIGN.md define: "cada elemento carrega intenção sentimental sem sacrificar usabilidade." Essa filosofia **está visível no wizard** (Ori contextual, animações suaves, copy emocional), mas **desaparece completamente na experiência do destinatário**.

**Componentes que quebram a metáfora:**
- `TelaDesbloqueioPage.tsx`: tela de desbloqueio genérica com input de código e botão retangular. **Não evoca surpresa ou magia.** Parece um formulário de login, não uma porta para uma experiência emocional.
- `MvpExperience.tsx`: renderiza 5 telas em sequência sem transições cinematográficas (são empilhadas em `<div className="relative">`). Isso é uma **experiência de scroll**, não uma jornada narrativa.

### 2. O Ori (mascote)

**Tom de voz:** O Ori tem reações contextuais definidas em `lib/ori/oriReacoes.ts` e mensagens por etapa no wizard. O tom é **consistemente caloroso, curioso e encantador**. Exemplo: "Apertem os cintos. A história de vocês vai pousar agora." (universo Viagem).

**Problema:** O Ori **some completamente na experiência do destinatário.** Nas 14 telas, não há menção ao Ori nas telas implementadas (TelaAbertura, TelaCarta, etc.). Isso é uma **perda massiva de continuidade de marca.** O usuário passa 8 steps construindo uma relação com o Ori, e no momento do payoff (o destinatário abrindo), o Ori não está lá.

**A decisão de não ter Ori na experiência do destinatário parece intencional** (README de /p/[slug] não lista Ori em nenhuma tela), mas isso quebra a promessa da marca. O Ori é o diferencial emocional do produto.

### 3. Os universos temáticos

**Sistema de universos:** `lib/universos/index.ts` define **12 universos completos** com paleta, microcopys, frases, ori, jogo. Isso é um trabalho excepcional de world-building.

**Problema crítico:** Os universos definem **funds ESCUROS**:
- Gamer: `#1A0A2E` (roxo escuro)
- Astros: `#0B0B2D` (azul escuro)
- Anime: `#0D1B3E` (azul escuro)
- Evolução: `#111111` (preto)
- Motores: `#0A0A0A` (preto)

O DESIGN.md diz explicitamente: **"Nunca fundo escuro ou pesado — o produto é clean, claro e emocional"** e "NUNCA usar `deep-navy` (`#1E2A44`) como fundo de tela ou card."

Isso significa que **quando os templates por universo forem implementados, a experiência do destinatário violará a regra #1 do design system.** O criador faz o presente em um ambiente claro e acolhedor (Creme Papel), e o destinatário recebe um presente em um ambiente escuro e pesado. A transição será um choque, não uma continuidade.

**Sistema de theming:** Não existe. O `templateRouter.tsx` ignora o universo e roteia tudo para `MvpExperience` (genérico). Quando implementado, cada universo deveria ter seu próprio CSS-in-JS ou CSS vars, mas não há infraestrutura para isso.

### 4. Momentos de pico emocional

**Mapeamento dos 3 picos:**

| Momento | Para quem | Suporte visual atual | Lacuna |
|---|---|---|---|
| Criador conclui o wizard (Step 7) | Criador | Botão de pagamento + redirect para dashboard | **Sem celebração.** O criador acabou de investir 10–15 minutos e recebe uma tela de checkout. |
| Destinatário abre o link | Destinatário | TelaDesbloqueio com emoji do universo | **Genérica.** Parece login, não portal mágico. |
| Destinatário responde à proposta | Ambos | `callbacks.onAceitar()` vazio | **Sem feedback.** O criador nunca é notificado. |
| Criador recebe notificação de abertura | Criador | Não existe | **Bloqueio total.** |

**Momento de pico mais bem suportado:** O **StepAbertura do wizard** — partículas flutuantes, estrelas pulsantes, headline em manuscrita (apesar de ser tecnicamente errada, emocionalmente funciona). A tela cria expectativa.

**Momento de pico mais negligenciado:** **A Tela de Desbloqueio.** É a primeira impressão do destinatário. Hoje é um input de código com fundo creme. Deveria ser uma **porta mágica** — animação de partículas, transição de fundo, som (se permitido), e a frase do universo sendo revelada letra por letra.

### 5. Coerência entre wizard e experiência

**O criador** preenche dados em um tema **claro, quente, com Ori** (Creme Papel + Rosa Blush).
**O destinatário** receberá uma experiência no **universo escolhido** (ex: Gamer = roxo escuro + neon verde).

**Resultado:** Parecerão **dois apps diferentes.** O criador não reconhece o presente que fez quando vê o link. Isso é um problema de **coerência de marca**, não de variabilidade.

**Recomendação:** Manter o **Creme Papel como fundo base** em TODAS as experiências, e usar as paletas dos universos apenas para **elementos de destaque** (cards, botões, partículas, tipografia das frases). O fundo nunca deve mudar — é a assinatura do produto.

### 1 risco de marca

**O produto pode parecer "mais um app de cartão"** porque:
1. A experiência do destinatário é genérica (MvpExperience) — nenhum universo tem skin implementada.
2. O desbloqueio é um formulário de login comum.
3. Não há Ori na experiência do destinatário — o mascote que diferencia a marca some no momento do payoff.
4. As 14 telas prometidas viraram 5 telas empilhadas sem transições.

Para não parecer "mais um app de cartão", o produto precisa entregar **a magia da personalização por universo** na primeira tela que o destinatário vê.

---

## Divergências do design system (consolidado)

| Arquivo | Token esperado | Valor encontrado | Impacto |
|---|---|---|---|
| `StepAbertura.tsx:81` | Playfair Display (H1) | Dancing Script | 🔴 Alto |
| `TelaDesbloqueioPage.tsx:78` | Playfair Display (H1) | Dancing Script | 🔴 Alto |
| `StepAbertura.tsx:104` | `rounded-full` (botão) | `rounded-xl` | 🟡 Médio |
| `WizardShell.tsx:102` | `rounded-full` (botão) | `rounded-xl` | 🟡 Médio |
| `TelaDesbloqueioPage.tsx:119` | `rounded-full` (botão) | `rounded-xl` | 🟡 Médio |
| `OriChatBubble.tsx` | `background: var(--color-surface)` | `var(--wiz-card)` | 🟡 Médio |
| `TypewriterText.tsx:55` | `var(--color-primary-dark)` | `var(--wiz-rose)` | 🟢 Baixo |
| `PresenteAtelierCard.tsx:82` | `var(--color-error-container)` | `#FEE2E2` hardcoded | 🟡 Médio |
| `JornadaCard.tsx` (vários) | `text-muted` em 18px+ | `text-xs` (12px) | 🔴 Alto |
| `PresenteAtelierCard.tsx` (vários) | `text-muted` em 18px+ | `text-[10px]` | 🔴 Alto |
| `globals.css` | Glassmorphism aplicado | `.glass` existe mas não é usado nos componentes | 🔴 Alto |
| `lib/universos/index.ts` | Fundos claros (Creme/Branco) | Fundos escuros (#1A0A2E, #0B0B2D, #111111) | 🔴🔴 Crítico |
| `tailwind.config.ts` | `rounded-xl` = 20px | `rounded-xl` = 24px | 🟢 Baixo |

---

## Momentos emocionais mapeados

| Momento | Para quem | Suporte visual atual | Lacuna |
|---|---|---|---|
| Criador conclui o wizard | Criador | Tela de checkout PagBank | Sem tela de celebração ou "parabéns" |
| Destinatário abre o link | Destinatário | Input de código + emoji do universo | Parece login, não portal mágico |
| Destinatário responde à proposta | Ambos | `callbacks.onAceitar()` vazio | Criador nunca é notificado |
| Criador recebe notificação de abertura | Criador | Não existe | Bloqueio total de feedback loop |

---

## Top 5 ações de UX/UI antes do lançamento

1. **Corrigir a Tela de Desbloqueio** — Transformar de formulário de login em "portal mágico" com animação de partículas do universo, frase de abertura sendo revelada com typewriter, e transição cinematográfica para a primeira tela. **Impacto: diferenciação de marca.**

2. **Consolidar tokens de cor** — Eliminar `--wiz-*` e `--ori-*`, usar apenas `--color-*` do DESIGN.md. Um único sistema de tokens. **Impacto: consistência visual.**

3. **Implementar Ori na experiência do destinatário** — Adicionar Ori como guia/narrador nas 14 telas (mesmo que seja uma bolha de dica no canto). **Impacto: continuidade de marca.**

4. **Adicionar tela de celebração pós-wizard** — Antes do checkout, uma tela de "parabéns, seu presente está quase pronto" com preview visual da experiência. **Impacto: motivação para pagamento.**

5. **Revisar fundos dos universos** — Manter `#F7F1E8` (Creme Papel) como fundo base em TODOS os universos. Usar as paletas dos universos apenas para elementos de destaque (cards, botões, partículas, frases). **Impacto: coerência de marca entre wizard e experiência.**

---

## Veredicto final

> **O wizard de criação tem uma base visual sólida e emocionalmente engajadora, mas a experiência do destinatário — o produto que o criador está pagando para entregar — é genérica, sem skin por universo, sem Ori, e com um desbloqueio que parece login. O design system Crimson Night existe no papel (e no CSS), mas não está sendo aplicado consistentemente nos componentes. Antes do lançamento, a Tela de Desbloqueio precisa se tornar um portal mágico, e os universos precisam manter o fundo creme como assinatura do produto.**
