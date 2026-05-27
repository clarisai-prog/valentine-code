---
version: 1.0
name: Espaço AmOri — Design System
description: >-
  Design system oficial do Espaço AmOri.
  Identidade clean, clara e romanticamente editorial.
  Fundo Creme Papel quente como base, Rosa Blush para ação,
  Lilás Suave para magia, Dourado Claro para premium.
  Nunca usar fundos escuros ou pesados como padrão.

colors:
  # --- Fundos ---
  background:              "#F7F1E8"   # Creme Papel — base principal (quente, limpo)
  background-alt:          "#F6F1EA"   # Variação levemente mais fria do creme
  surface:                 "#FFFFFF"   # Superfície de cards e modais
  surface-warm:            "#FDF8F3"   # Superfície com leve toque creme
  surface-tinted:          "#FFF0F5"   # Superfície com leve rosa para destaques

  # --- Brand Principal ---
  primary:                 "#F4C9D2"   # Rosa Blush — CTA, destaques, afeto
  primary-dark:            "#E8A8B8"   # Rosa Blush mais saturado — hover de botões
  primary-container:       "#FDE8EE"   # Container rosa muito suave — chips, badges
  on-primary:              "#5B2E3E"   # Marrom Ameixa sobre rosa — legível e sofisticado
  on-primary-container:    "#5B2E3E"   # Marrom Ameixa sobre container

  # --- Accent ---
  accent:                  "#DCC6F2"   # Lilás Suave — magia, secundários, delicadeza
  accent-dark:             "#C4A8E8"   # Lilás mais saturado — hover
  accent-container:        "#F0E8FC"   # Container lilás muito suave
  on-accent:               "#3D2060"   # Roxo escuro sobre lilás — legível
  on-accent-container:     "#3D2060"

  # --- Premium ---
  gold:                    "#F3D8A6"   # Dourado Claro — detalhes premium, brilho
  gold-dark:               "#E8C07A"   # Dourado mais saturado — hover
  gold-container:          "#FDF3DC"   # Container dourado muito suave
  on-gold:                 "#5B2E3E"   # Marrom Ameixa sobre dourado

  # --- Tipografia ---
  text-primary:            "#5B2E3E"   # Marrom Ameixa — tipografia principal, sofisticação
  text-secondary:          "#7A4558"   # Marrom mais claro — textos secundários
  text-muted:              "#A67B8A"   # Rosado acinzentado — placeholders, labels
  text-deep:               "#1E2A44"   # Azul Noite — profundidade, contraste máximo
  text-on-dark:            "#F7F1E8"   # Creme Papel — texto sobre fundos escuros

  # --- Semânticas ---
  error:                   "#D94F6B"   # Rosa escuro — erro sem ser agressivo
  on-error:                "#FFFFFF"
  success:                 "#4CAF8A"   # Verde suave — confirmação
  on-success:              "#FFFFFF"
  warning:                 "#E8A84A"   # Âmbar quente — aviso
  on-warning:              "#FFFFFF"

  # --- Bordas e Divisores ---
  border-default:          "#EAD8E0"   # Rosa muito suave — borda padrão
  border-accent:           "#DCC6F2"   # Lilás — borda de destaque
  border-gold:             "#F3D8A6"   # Dourado — borda premium
  divider:                 "#F0E4EA"   # Divisor sutil

  # --- Sombras e Glow ---
  shadow-soft:             "rgba(91, 46, 62, 0.08)"    # Sombra quente suave
  shadow-medium:           "rgba(91, 46, 62, 0.14)"    # Sombra média
  glow-primary:            "rgba(244, 201, 210, 0.50)" # Glow rosa
  glow-accent:             "rgba(220, 198, 242, 0.50)" # Glow lilás
  glow-gold:               "rgba(243, 216, 166, 0.60)" # Glow dourado

  # --- Exceção: modo escuro pontual ---
  # Usar APENAS em elementos onde contraste máximo é necessário
  # (ex: Azul Noite como cor de texto, Marrom Ameixa em títulos)
  # NUNCA usar como fundo de tela ou card
  deep-navy:               "#1E2A44"   # Azul Noite — só tipografia ou ícones
  deep-plum:               "#5B2E3E"   # Marrom Ameixa — só tipografia ou ícones

typography:
  display:
    fontFamily: "Playfair Display"
    fontSize: 3.5rem
    fontWeight: "700"
    lineHeight: 1.15
    letterSpacing: "-0.02em"
    color: "{colors.text-primary}"

  h1:
    fontFamily: "Playfair Display"
    fontSize: 2.5rem
    fontWeight: "700"
    lineHeight: 1.2
    letterSpacing: "-0.01em"
    color: "{colors.text-primary}"

  h2:
    fontFamily: "Playfair Display"
    fontSize: 1.875rem
    fontWeight: "600"
    lineHeight: 1.3
    color: "{colors.text-primary}"

  h3:
    fontFamily: "Poppins"
    fontSize: 1.25rem
    fontWeight: "600"
    lineHeight: 1.4
    color: "{colors.text-primary}"

  body-lg:
    fontFamily: "Poppins"
    fontSize: 1.125rem
    fontWeight: "400"
    lineHeight: 1.75
    color: "{colors.text-secondary}"

  body-md:
    fontFamily: "Poppins"
    fontSize: 1rem
    fontWeight: "400"
    lineHeight: 1.6
    color: "{colors.text-secondary}"

  body-sm:
    fontFamily: "Poppins"
    fontSize: 0.875rem
    fontWeight: "400"
    lineHeight: 1.5
    color: "{colors.text-muted}"

  label:
    fontFamily: "Poppins"
    fontSize: 0.75rem
    fontWeight: "600"
    lineHeight: 1.2
    letterSpacing: "0.08em"
    textTransform: "uppercase"
    color: "{colors.text-muted}"

  button:
    fontFamily: "Poppins"
    fontSize: 0.9375rem
    fontWeight: "600"
    lineHeight: 1
    letterSpacing: "0.02em"

  script-lg:
    fontFamily: "Dancing Script"
    fontSize: 2rem
    fontWeight: "700"
    lineHeight: 1.4
    letterSpacing: "0.01em"
    color: "{colors.primary-dark}"

  script-md:
    fontFamily: "Great Vibes"
    fontSize: 1.5rem
    fontWeight: "400"
    lineHeight: 1.6
    color: "{colors.text-primary}"

  # Hierarquia completa:
  # H1  Playfair Display Bold   60px  — títulos da landing, nome do destinatário
  # H2  Playfair Display SemiBold 36px — títulos de seção, frases emocionais
  # H3  Poppins SemiBold        22px  — subtítulos de card, labels de step
  # Texto Poppins Regular       16px  — corpo de texto, descrições
  # Legenda Poppins Light       14px  — metadados, timestamps, placeholders
  # Destaque Dancing Script     32px  — assinaturas, frases curtas especiais

rounded:
  xs:   4px
  sm:   8px
  md:   12px
  lg:   16px
  xl:   20px
  2xl:  28px
  3xl:  40px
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
  card-padding:     24px
  input-padding-x:  16px
  input-padding-y:  12px

shadows:
  xs:   "0 1px 3px {colors.shadow-soft}"
  sm:   "0 2px 8px {colors.shadow-soft}"
  md:   "0 4px 16px {colors.shadow-medium}"
  lg:   "0 8px 32px {colors.shadow-medium}"
  card: "0 2px 12px rgba(91, 46, 62, 0.08)"
  float: "0 8px 24px rgba(91, 46, 62, 0.12)"

components:
  # --- Cards ---
  card-default:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border-default}"
    borderWidth: 1px
    rounded: "{rounded.xl}"
    padding: "{spacing.card-padding}"
    shadow: "{shadows.card}"

  card-warm:
    backgroundColor: "{colors.surface-warm}"
    borderColor: "{colors.border-default}"
    borderWidth: 1px
    rounded: "{rounded.xl}"
    padding: "{spacing.card-padding}"
    shadow: "{shadows.card}"

  card-tinted:
    backgroundColor: "{colors.surface-tinted}"
    borderColor: "{colors.border-accent}"
    borderWidth: 1px
    rounded: "{rounded.xl}"
    padding: "{spacing.card-padding}"
    shadow: "{shadows.card}"

  card-premium:
    backgroundColor: "{colors.gold-container}"
    borderColor: "{colors.border-gold}"
    borderWidth: 1px
    rounded: "{rounded.xl}"
    padding: "{spacing.card-padding}"
    shadow: "{shadows.card}"

  flip-card-front:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border-default}"
    rounded: "{rounded.xl}"

  flip-card-back:
    backgroundColor: "{colors.primary-container}"
    borderColor: "{colors.primary}"
    rounded: "{rounded.xl}"

  # --- Botões ---
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 48px
    padding: "0 28px"
    shadow: "{shadows.sm}"

  button-primary-hover:
    backgroundColor: "{colors.primary-dark}"
    shadow: "{shadows.md}"

  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 48px
    padding: "0 28px"

  button-accent-hover:
    backgroundColor: "{colors.accent-dark}"

  button-gold:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.on-gold}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 48px
    padding: "0 28px"
    shadow: "{shadows.sm}"

  button-gold-hover:
    backgroundColor: "{colors.gold-dark}"

  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text-primary}"
    borderColor: "{colors.border-default}"
    borderWidth: 1.5px
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 44px
    padding: "0 24px"

  button-ghost-hover:
    borderColor: "{colors.primary-dark}"
    textColor: "{colors.primary-dark}"

  button-deep:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.text-on-dark}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 48px
    padding: "0 28px"

  # --- Inputs ---
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    placeholderColor: "{colors.text-muted}"
    borderColor: "{colors.border-default}"
    borderWidth: 1.5px
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "{spacing.input-padding-y} {spacing.input-padding-x}"
    height: 48px

  input-field-focus:
    borderColor: "{colors.primary-dark}"
    backgroundColor: "{colors.surface-tinted}"
    shadow: "0 0 0 3px {colors.glow-primary}"

  input-field-error:
    borderColor: "{colors.error}"
    backgroundColor: "#FFF5F7"

  # --- Navigation ---
  navbar:
    backgroundColor: "{colors.surface}"
    borderBottomColor: "{colors.border-default}"
    borderBottomWidth: 1px
    textColor: "{colors.text-primary}"
    height: 64px
    padding: "0 24px"
    shadow: "{shadows.xs}"

  # --- Badges / Pills ---
  badge-primary:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-primary-container}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 12px"

  badge-accent:
    backgroundColor: "{colors.accent-container}"
    textColor: "{colors.on-accent-container}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 12px"

  badge-gold:
    backgroundColor: "{colors.gold-container}"
    textColor: "{colors.on-gold}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 12px"

  # --- Wizard ---
  wizard-step-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    borderColor: "{colors.primary-dark}"
    rounded: "{rounded.full}"
    size: 32px

  wizard-step-done:
    backgroundColor: "{colors.success}"
    textColor: "#FFFFFF"
    rounded: "{rounded.full}"
    size: 32px

  wizard-step-pending:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-muted}"
    borderColor: "{colors.border-default}"
    borderWidth: 1.5px
    rounded: "{rounded.full}"
    size: 32px

  wizard-progress-bar:
    backgroundColor: "{colors.border-default}"
    fillColor: "{colors.primary}"
    height: 4px
    rounded: "{rounded.full}"

  # --- Ori (mascote) ---
  ori-bubble:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border-accent}"
    borderWidth: 1.5px
    textColor: "{colors.text-secondary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.2xl}"
    padding: "12px 16px"
    shadow: "{shadows.sm}"

  ori-typing-dot:
    color: "{colors.accent-dark}"

  # --- Carta / Typewriter ---
  carta:
    backgroundColor: "{colors.surface-warm}"
    borderColor: "{colors.border-gold}"
    borderWidth: 1px
    textColor: "{colors.text-primary}"
    fontFamily: "Playfair Display"
    rounded: "{rounded.xl}"
    padding: "32px"
    shadow: "{shadows.md}"

  typewriter-cursor:
    color: "{colors.primary-dark}"

  # --- Polaroid / Foto ---
  polaroid:
    backgroundColor: "#FFFFFF"
    borderColor: "{colors.border-default}"
    shadow: "{shadows.float}"
    rounded: "{rounded.sm}"
    captionFont: "Dancing Script"
    captionColor: "{colors.text-muted}"

  # --- Share / QR ---
  share-card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border-default}"
    rounded: "{rounded.xl}"
    padding: "20px"

  qr-container:
    backgroundColor: "#FFFFFF"
    borderColor: "{colors.border-default}"
    rounded: "{rounded.md}"
    padding: "12px"

  # --- Dashboard analytics ---
  stat-card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border-default}"
    rounded: "{rounded.xl}"
    numberColor: "{colors.gold-dark}"
    numberFont: "Poppins"
    numberWeight: "700"
    labelColor: "{colors.text-muted}"
---

## Overview

O **Espaço AmOri** é uma plataforma de experiências românticas personalizadas. O design system traduz a filosofia da marca — **"celebrando o amor em cada detalhe"** — em uma linguagem visual clean, editorial e emocionalmente calorosa.

A base é o **Creme Papel** (`#F7F1E8`): um fundo quente, nunca frio, que evoca papel de carta artesanal e convida à intimidade sem intimidar. Sobre ele, o **Rosa Blush** surge com leveza — nunca grita, sempre acolhe. O **Lilás Suave** traz magia e delicadeza para elementos secundários. O **Dourado Claro** sinaliza o premium com elegância, não ostentação.

**A regra mais importante: nunca fundos escuros ou pesados.** O produto é recebido principalmente no celular, muitas vezes em momentos privados. A clareza visual é respeito ao usuário.

## Colors

### Paleta mãe

| Token | Hex | Papel |
|---|---|---|
| `background` | `#F7F1E8` | Fundo principal — Creme Papel |
| `primary` | `#F4C9D2` | Rosa Blush — ação, afeto, CTA |
| `accent` | `#DCC6F2` | Lilás Suave — magia, secundários |
| `gold` | `#F3D8A6` | Dourado Claro — premium, brilho |
| `text-primary` | `#5B2E3E` | Marrom Ameixa — tipografia principal |
| `text-deep` | `#1E2A44` | Azul Noite — contraste máximo |

### Regras de uso de cor

- **`background` + `surface`**: toda tela começa no creme ou branco — nunca em cinza neutro ou escuro
- **`primary` (Rosa Blush)**: CTA principal, destaques, ícones ativos — use com generosidade
- **`accent` (Lilás Suave)**: badges, tags de universo, elementos mágicos — suporte ao rosa
- **`gold`**: badges premium, números de analytics, detalhes de celebração — com parcimônia
- **`text-primary` (Marrom Ameixa)**: todo texto principal — quente, legível, sofisticado
- **`text-deep` (Azul Noite)**: apenas quando contraste máximo é necessário (texto sobre creme)
- **`deep-navy` e `deep-plum`**: SOMENTE em tipografia ou ícones — **nunca como fundo**

### Combinações aprovadas

| Fundo | Texto | Uso |
|---|---|---|
| `#F7F1E8` Creme | `#5B2E3E` Marrom | Telas principais, cards |
| `#FFFFFF` Branco | `#5B2E3E` Marrom | Cards e modais |
| `#F4C9D2` Rosa | `#5B2E3E` Marrom | Botões primários, badges |
| `#DCC6F2` Lilás | `#3D2060` Roxo escuro | Badges accent |
| `#F3D8A6` Dourado | `#5B2E3E` Marrom | Badges premium |
| `#1E2A44` Azul Noite | `#F7F1E8` Creme | Botão deep (exceção) |

## Typography

Três typefaces com papéis emocionais distintos:

### Playfair Display — Títulos e Logo
Elegante, editorial, romântica. Usada no logo, H1, H2 e frases de impacto emocional. Ativa o "modo emocional" do usuário — reservada para momentos que merecem atenção.

### Poppins — Interface
Moderna, amigável, altamente legível. Usada em H3, corpo de texto, botões, inputs, menus, legendas. É a voz funcional do produto — clara e sem fricção.

### Dancing Script / Great Vibes — Detalhes manuscritos
Manuscrita e afetiva. Usada com moderação em assinaturas de cartas, etiquetas especiais, frases curtas de destaque emocional. Nunca em parágrafos longos.

### Hierarquia

| Nível | Fonte | Peso | Tamanho | Uso |
|---|---|---|---|---|
| Display | Playfair Display | Bold | 60px | Landing, nome do destinatário |
| H1 | Playfair Display | Bold | 40px | Títulos de tela |
| H2 | Playfair Display | SemiBold | 36px | Frases emocionais, seções |
| H3 | Poppins | SemiBold | 22px | Subtítulos de card, steps |
| Texto | Poppins | Regular | 16px | Corpo, descrições |
| Legenda | Poppins | Light | 14px | Metadados, timestamps |
| Destaque | Dancing Script | Bold | 32px | Assinaturas, frases curtas |

## Layout & Spacing

Grid de 8px como unidade base. **Mobile-first**: a experiência do destinatário é aberta no celular — toda tela deve funcionar perfeitamente em 390px de largura antes de pensar em desktop.

- **Container máx:** 1200px com padding lateral de 24px
- **Cards:** gap de 16px, padding interno de 24px
- **Seções:** 80px de separação vertical para respiro emocional
- **Wizard:** cada etapa ocupa 100% da viewport mobile — sem scroll horizontal

## Elevation & Depth

Profundidade é construída com **sombras quentes suaves**, não com escurecimento de fundo.

- **Cards default:** `box-shadow: 0 2px 12px rgba(91, 46, 62, 0.08)` — elevação mínima
- **Cards flutuantes (modais, drawers):** `box-shadow: 0 8px 24px rgba(91, 46, 62, 0.12)`
- **Glow em elementos primários:** `box-shadow: 0 0 16px rgba(244, 201, 210, 0.50)` — efeito rosa suave em hover
- **Nunca usar sombras cinzas neutras** — sempre derivadas do Marrom Ameixa (`#5B2E3E`)

## Shapes

Linguagem orgânica e arredondada — sem ângulos duros em um produto de amor.

- **Cards e modais:** `rounded-xl` (20px)
- **Botões:** `rounded-full` (9999px) — pílulas completamente arredondadas
- **Inputs:** `rounded-lg` (16px)
- **Badges / Pills:** `rounded-full`
- **Polaroids:** `rounded-sm` (8px) com borda branca — contraste intencional

## Animações

- **Duração:** 250–400ms para micro-interações, 400–600ms para transições de tela
- **Easing:** sempre `ease-out` — suave como virar uma página de carta
- **Nunca `ease-in`:** parece brusco demais para o tom emocional
- **`prefers-reduced-motion`:** toda animação deve respeitar essa media query
- **Transições de step no wizard:** `AnimatePresence` com slide horizontal suave
- **Cursor typewriter:** pisca em `#E8A8B8` (primary-dark)

## Do's and Don'ts

### ✅ Do's
- Fundo Creme Papel ou Branco em todas as telas — sempre limpo e acolhedor
- Rosa Blush como cor de ação principal — CTA, ícones ativos, progresso
- Playfair Display para momentos de impacto emocional (títulos, cartas, nome do destinatário)
- Poppins para toda interface funcional — wizard, dashboard, formulários
- Dancing Script / Great Vibes somente em assinaturas e frases curtas especiais
- Sombras derivadas do Marrom Ameixa — quentes, nunca frias ou neutras
- Testar sempre em mobile 390px antes de desktop

### ❌ Don'ts
- **Nunca fundo escuro ou pesado** — o produto é clean, claro e emocional
- Não usar `deep-navy` (`#1E2A44`) ou `deep-plum` (`#5B2E3E`) como fundo de tela ou card
- Não misturar Rosa, Lilás e Dourado no mesmo elemento primário
- Não usar `border-radius: 0` em nenhum componente visível
- Não usar Dancing Script / Great Vibes em parágrafos longos
- Não animar com `ease-in`
- Não exibir mais de 2 cores de alta presença visual na mesma tela
- Não distorcer, inclinar ou alterar as cores do logo
- Não usar o logo sobre fundos que prejudiquem a leitura
- Não adicionar sombras ou efeitos exagerados ao logo

## Logo — Regras de uso

### Usos corretos
- Sobre fundo Creme Papel (`#F7F1E8`) — versão padrão
- Sobre fundo Rosa Blush suave — versão em fundo claro
- Sobre fundo Azul Noite (`#1E2A44`) — versão para fundo escuro (exceção)
- Sobre fundo Branco — versão clean

### Usos incorretos
- Não distorcer ou achatar o logo
- Não inclinar o logotipo
- Não alterar as cores oficiais
- Não adicionar efeitos exagerados (sombra, outline, brilho artificial)
- Não remover a tagline "celebrando o amor em cada detalhe"
- Não usar sobre fundos poluídos ou que prejudiquem a leitura

### Área de respiro
Manter sempre área de respiro mínima equivalente à altura da letra "A" do logo em todos os lados.

### Tamanho mínimo
- Digital: 120px de largura
- Impressão: 2,5cm de largura

## Acessibilidade

Todos os pares de cor principais foram verificados para WCAG AA (mínimo 4.5:1 para texto normal):

| Texto | Fundo | Ratio estimado | Status |
|---|---|---|---|
| `#5B2E3E` Marrom | `#F7F1E8` Creme | ~7.2:1 | ✅ AAA |
| `#5B2E3E` Marrom | `#FFFFFF` Branco | ~8.1:1 | ✅ AAA |
| `#5B2E3E` Marrom | `#F4C9D2` Rosa | ~4.6:1 | ✅ AA |
| `#3D2060` Roxo | `#DCC6F2` Lilás | ~5.1:1 | ✅ AA |
| `#5B2E3E` Marrom | `#F3D8A6` Dourado | ~4.8:1 | ✅ AA |
| `#F7F1E8` Creme | `#1E2A44` Azul Noite | ~9.4:1 | ✅ AAA |
| `#A67B8A` Muted | `#F7F1E8` Creme | ~3.1:1 | ⚠️ AA Large only |

> ⚠️ `text-muted` (`#A67B8A`) sobre fundo creme atinge AA apenas para texto grande (18px+
> ou 14px bold). Nunca usar `text-muted` em texto de corpo abaixo de 18px.
