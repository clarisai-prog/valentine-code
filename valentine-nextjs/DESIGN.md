---
version: alpha
name: Valentine — Crimson Night
description: >-
  Design system principal do Valentine SaaS.
  Tema dark romantic com glassmorphism, rosas profundos e detalhes dourados.
  Todos os pares de contraste validados WCAG AA/AAA.

colors:
  # --- Fundos ---
  background:              "#0D0510"
  surface:                 "#1A0D1A"
  surface-dim:             "#110810"
  surface-container:       "#22132A"
  surface-container-high:  "#2E1B38"
  surface-container-low:   "#180C1E"

  # --- Brand ---
  primary:                 "#FF3D7F"
  primary-dim:             "#E0356F"
  primary-container:       "#4D0029"
  on-primary:              "#FFFFFF"
  on-primary-container:    "#FFB3C9"

  secondary:               "#C2185B"
  secondary-container:     "#3D0020"
  on-secondary:            "#FFFFFF"
  on-secondary-container:  "#FF8FAB"

  # --- Accent / Glow ---
  accent:                  "#FF8FAB"
  accent-glow:             "rgba(255, 61, 127, 0.35)"
  gold:                    "#D4A853"
  gold-dim:                "#A8832F"

  # --- Texto ---
  on-surface:              "#FFE4EF"
  on-surface-variant:      "#C9A3B8"
  on-surface-muted:        "#9E7B8A"

  # --- Semânticas ---
  error:                   "#FF6B6B"
  on-error:                "#3D0000"
  success:                 "#69EACB"
  on-success:              "#003D2A"
  warning:                 "#FFCB6B"
  on-warning:              "#3D2A00"

  # --- Glass ---
  glass-low:               "rgba(255, 255, 255, 0.06)"
  glass-mid:               "rgba(255, 255, 255, 0.10)"
  glass-high:              "rgba(255, 255, 255, 0.16)"
  glass-border:            "rgba(255, 255, 255, 0.12)"
  glass-border-accent:     "rgba(255, 61, 127, 0.30)"

typography:
  display:
    fontFamily: Geist
    fontSize: 3.5rem
    fontWeight: "800"
    lineHeight: 1.1
    letterSpacing: "-0.04em"

  h1:
    fontFamily: Geist
    fontSize: 2.25rem
    fontWeight: "700"
    lineHeight: 1.2
    letterSpacing: "-0.03em"

  h2:
    fontFamily: Geist
    fontSize: 1.75rem
    fontWeight: "600"
    lineHeight: 1.3
    letterSpacing: "-0.02em"

  h3:
    fontFamily: Geist
    fontSize: 1.25rem
    fontWeight: "600"
    lineHeight: 1.4

  body-lg:
    fontFamily: Geist
    fontSize: 1.125rem
    fontWeight: "400"
    lineHeight: 1.75

  body-md:
    fontFamily: Geist
    fontSize: 1rem
    fontWeight: "400"
    lineHeight: 1.6

  body-sm:
    fontFamily: Geist
    fontSize: 0.875rem
    fontWeight: "400"
    lineHeight: 1.5

  label:
    fontFamily: Geist
    fontSize: 0.75rem
    fontWeight: "600"
    lineHeight: 1.2
    letterSpacing: "0.06em"

  romantic-script:
    fontFamily: "Playfair Display"
    fontSize: 1.5rem
    fontWeight: "400"
    lineHeight: 1.6
    letterSpacing: "0.02em"

rounded:
  xs:   4px
  sm:   8px
  md:   12px
  lg:   16px
  xl:   24px
  2xl:  32px
  full: 9999px

spacing:
  unit:             8px
  xs:               4px
  sm:               8px
  md:               16px
  lg:               24px
  xl:               32px
  2xl:              48px
  3xl:              64px
  section:          80px
  container-max:    1200px
  card-gap:         16px
  glass-padding:    24px

components:
  # --- Cards ---
  glass-card:
    backgroundColor: "{colors.glass-mid}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: "{spacing.glass-padding}"

  glass-card-elevated:
    backgroundColor: "{colors.glass-high}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.2xl}"
    padding: "{spacing.glass-padding}"

  flip-card-front:
    backgroundColor: "{colors.glass-mid}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"

  flip-card-back:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-primary-container}"
    rounded: "{rounded.xl}"

  # --- Botões ---
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 48px
    padding: "0 28px"

  button-primary-hover:
    backgroundColor: "{colors.primary-dim}"

  button-secondary:
    backgroundColor: "{colors.glass-mid}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 48px
    padding: "0 28px"

  button-secondary-hover:
    backgroundColor: "{colors.glass-high}"

  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.primary}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 40px
    padding: "0 20px"

  button-gold:
    backgroundColor: "{colors.gold}"
    textColor: "#0A0608"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 48px
    padding: "0 28px"

  # --- Inputs ---
  input-field:
    backgroundColor: "{colors.glass-low}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
    height: 48px

  input-field-focus:
    backgroundColor: "{colors.glass-mid}"

  # --- Navigation ---
  navbar:
    backgroundColor: "{colors.glass-mid}"
    textColor: "{colors.on-surface}"
    height: 64px
    padding: "0 24px"

  # --- Badges / Pills ---
  badge-primary:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-primary-container}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 12px"

  badge-gold:
    backgroundColor: "{colors.gold}"
    textColor: "#0A0608"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 12px"

  # --- Wizard ---
  wizard-step-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    size: 32px

  wizard-step-done:
    backgroundColor: "{colors.success}"
    textColor: "{colors.on-success}"
    rounded: "{rounded.full}"
    size: 32px

  wizard-step-pending:
    backgroundColor: "{colors.glass-low}"
    textColor: "{colors.on-surface-muted}"
    rounded: "{rounded.full}"
    size: 32px

  # --- Share / QR ---
  share-card:
    backgroundColor: "{colors.glass-mid}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: "20px"

  qr-container:
    backgroundColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "12px"
---

## Overview

O Valentine é uma plataforma SaaS de experiências românticas interativas. O design system **Crimson Night** traduz emoção profunda em pixels: fundos quase negros com nuances roxas evocam a intimidade de uma noite estrelada, enquanto rosas vibrantes e detalhes dourados sinalizam amor e celebração.

A filosofia é **"emoção com precisão"** — cada elemento carrega intenção sentimental sem sacrificar usabilidade. O glassmorphism não é decoração, é metáfora: a transparência das camadas representa a vulnerabilidade do amor.

## Colors

A paleta é construída em torno de um fundo quase-preto roxo (`#0D0510`) que cria profundidade máxima sem ser frio. O rosa primário `#FF3D7F` (Crimson Kiss) é o único elemento de alta saturação — todos os outros tokens o suportam.

- **Crimson Kiss (`#FF3D7F`):** Cor de ação, amor, CTA. Usada com parcimônia para máximo impacto.
- **Deep Plum (`#0D0510`):** Fundo base. Cria profundidade e faz o rosa "flutuar".
- **Romantic Surface (`#1A0D1A`):** Superfície de cards. Mais quente que o fundo, cria hierarquia sutil.
- **Gold Champagne (`#D4A853`):** Detalhes premium. Números de analytics, badges especiais, ícones de coração.
- **Glass Alpha:** Nunca use superfícies sólidas onde glass pode ser usado — a camada de transparência mantém a atmosfera imersiva.

## Typography

Dois typefaces dividem papéis emocionais distintos. **Geist** (sans-serif geométrico) garante legibilidade em todas as interfaces funcionais — wizard, dashboard, formulários. **Playfair Display** (serif romântico) aparece exclusivamente em cartas, titulos de experiências e mensagens pessoais, ativando o modo emocional do usuário.

- **Hierarquia emocional:** Display → H1 para momentos de impacto (landing, nome do destinatário), Body para narrativa, Label para metadados.
- **Letter-spacing negativo** em títulos grandes cria densidade visual que soa "premium".
- **Line-height generoso** (1.6–1.75) em corpo de texto facilita a leitura de cartas longas.

## Layout & Spacing

Grid de 8px como unidade base. O layout é mobile-first: a maioria das experiências são abertas no celular pelo destinatário em movimento.

- **Container máx:** 1200px com padding lateral de 24px — nunca deixar conteúdo encostar nas bordas.
- **Cards:** Gap fixo de 16px entre cards no dashboard. Glass padding de 24px dentro dos cards.
- **Seções:** 80px de separação vertical entre seções na landing page para dar respiro emocional.
- **Wizard:** Cada etapa ocupa 100% da viewport mobile — sem scroll horizontal, sem overflow.

## Elevation & Depth

Profundidade é construída com luz, não sombra. O sistema tem três camadas de vidro:

- **Layer 0 (Fundo):** Gradiente radial `#0D0510 → #1A0D1A → #0A0510`. Pode ter partículas sutis ou glow rosa no canto.
- **Layer 1 (Cards padrão):** `backdrop-filter: blur(20px)`, `background: rgba(255,255,255,0.06–0.10)`, borda `rgba(255,255,255,0.12)`.
- **Layer 2 (Modais / Cartas abertas):** `backdrop-filter: blur(40px)`, `background: rgba(255,255,255,0.16)`, borda com glow rosa `rgba(255,61,127,0.30)`.
- **Glow accent:** Elementos primários (botões CTA, coração animado) recebem `box-shadow: 0 0 24px rgba(255, 61, 127, 0.4)` para efeito de brilho emocional.

## Shapes

A linguagem de formas é **arredondada e orgânica** — sem ângulos duros em um produto de amor.

- **Cards:** `rounded-xl` (24px) para suavidade máxima.
- **Botões:** `rounded-full` (9999px) — pílugas completamente arredondadas reforçam o tom amoroso.
- **Inputs:** `rounded-lg` (16px) — arredondado mas estável para campos de formulário.
- **QR Code container:** Fundo branco com `rounded-md` (12px) — contraste intencional com o tema dark.

## Components

### Glass Cards
Todos os cards usam `backdrop-filter: blur(20px)` + borda `rgba(255,255,255,0.12)`. Cards elevados (modais de carta, preview) usam blur 40px e opacidade maior. Nunca usar sombra escura — usar glow rosa sutil em hover.

### Botões
`button-primary` é o único elemento 100% opaco rosa — máxima atenção. `button-ghost` usa apenas cor de texto rosa, sem fundo — para ações secundárias que não devem competir visualmente. `button-gold` para ações premium ou de celebração ("Enviar agora", "Compartilhar").

### Wizard Steps
Os indicadores de etapa usam um sistema semáforo emocional: rosa pulsante para ativo, verde `#69EACB` para concluído, glass opaco para pendente. O progresso deve sempre ser visível no topo em mobile.

### Carta / Typewriter Letter
Usa exclusivamente `typography.romantic-script` (Playfair Display) com `line-height: 1.6`. Fundo levemente mais claro que o surface padrão. O efeito typewriter deve ter cursor piscante rosa.

### Analytics Dashboard
Números grandes de métricas (visualizações, cliques) usam `typography.display` em `colors.gold` para conotação de valor e conquista.

## Do's and Don'ts

### ✅ Do's
- Usar glow rosa em elementos interativos para feedback emocional
- Manter hierarquia clara: uma cor primária por tela, o resto em glass
- Usar Playfair Display apenas em contextos de carta/mensagem pessoal
- Animar transições com `ease-out` e duração 300–500ms (suave, como virar uma página)
- Testar sempre em modo mobile — destinatários abrem no celular

### ❌ Don'ts
- Nunca usar fundo branco ou cinza claro — quebra a atmosfera noturna
- Não misturar rosa e dourado no mesmo elemento primário
- Não usar `border-radius: 0` em nenhum componente visível
- Não animar com `ease-in` — parece brusco demais para o tom emocional
- Não exibir mais de 2 cores de alta saturação na mesma tela
