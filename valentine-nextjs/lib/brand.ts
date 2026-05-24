/**
 * BRAND.TS — Fonte única da verdade para o design system do Ori
 *
 * Derivado da análise forense visual da landing page (Page-info.md).
 * Use estes tokens em qualquer lugar que precise de valores fixos:
 *   - Inline styles
 *   - Lógica condicional de cores
 *   - Geração de estilos dinâmicos
 *
 * Para Tailwind/CSS, use as CSS vars em globals.css.
 * Para TypeScript/JS, importe daqui.
 */

// ─── IDENTIDADE ──────────────────────────────────────────────────────────────

export const BRAND = {
  nome: 'Ori',
  nomeCompleto: 'Ori — Presentes Personalizados',
  tagline: 'Presentes com o universo de quem você ama.',
  descricao: 'O Ori cria experiências personalizadas com base no que faz os olhos do seu amor brilharem.',

  dominios: {
    principal: 'souori.com',
    alternativo: 'espacoamori.com',
  },

  emails: {
    suporte: 'suporte@souori.com',
  },

  redes: {
    instagram: 'https://www.instagram.com/souori.i',
    facebook: 'https://www.facebook.com/share/1Q8xK6qP1S/',
    tiktok: 'https://www.tiktok.com/@souori.i',
  },

  reclameAqui: 'https://www.reclameaqui.com.br/empresa/60-814-144-carolina-soares-santana/',
} as const

// ─── CORES ────────────────────────────────────────────────────────────────────
//
// Hierarquia:
//   1. Backgrounds (creme, seções)
//   2. Brand (rosa primário, mauve, roxo, dourado)
//   3. Texto
//   4. Bordas / sombras
//   5. Temas de seção (roxo, footer)

export const COLORS = {
  // Backgrounds
  cream:       '#F9F5F0',  // fundo principal da página
  creamWarm:   '#F5EDE3',  // seção "Como funciona"
  creamCard:   '#FDFBF7',  // cards de passo

  // Brand — Rosa (CTA primário, selos, badges)
  rosePrimary: '#D18A9E',  // rosa antigo/rosa pálido — botões CTA
  roseDark:    '#B86B8A',  // "seu amor" hero, texto enfatizado
  roseLight:   '#F0D5E0',  // "Estilos de amor" bg, chips selecionados

  // Brand — Mauve (logo, estrela decorativa, card de Música)
  mauve:       '#C9A0B8',  // itálico hero, estrela asterisco do logo

  // Brand — Dourado (estrelas, detalhes metálicos)
  gold:        '#D4AF37',  // estrelas de 4 pontas, decoradores
  goldBronze:  '#C8A882',  // detalhe orelha robô, bege/dourado

  // Brand — Roxo (faixas temáticas, footer)
  purpleBand:  '#7A6BA8',  // faixas de depoimento e CTA final
  purpleDeep:  '#6B5B99',  // footer, gradiente roxo escuro
  purpleDark:  '#2E2C5E',  // footer background
  navyRobot:   '#2E2B5E',  // corpo do robô Ori

  // Texto
  textPrimary:   '#1A1A2E',  // títulos principais (quase preto azulado)
  textSecondary: '#2D2D3A',  // nav, labels, captions
  textBody:      '#5A5A6E',  // descrições, body copy
  textLight:     '#7A7A8A',  // subtítulos de seção, muted

  // Bordas / superfícies
  borderSubtle:  '#D1C7BC',  // borda botão "Entrar"
  shadowColor:   '#1A1A2E',  // cor base para todas as sombras

  // Semânticas (status)
  white:  '#FFFFFF',
  black:  '#1A1A1A',
} as const

// ─── TIPOGRAFIA ───────────────────────────────────────────────────────────────
//
// Fontes usadas no Ori (todas disponíveis via Google Fonts):
//   - Playfair Display: headlines, titles, quotes itálicos
//   - Inter ou Poppins: corpo de texto, nav, botões, labels
//   - Dancing Script: assinatura "Ori" no wizard / marca cursiva

export const TYPOGRAPHY = {
  fonts: {
    display:  '"Playfair Display", Georgia, serif',
    body:     '"Inter", "Poppins", system-ui, sans-serif',
    cursive:  '"Dancing Script", cursive',
  },

  googleFontsUrl:
    'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600&family=Dancing+Script:wght@600&display=swap',

  // Escala tipográfica (ratio 1.5 — Perfect Fourth)
  scale: {
    hero:    { size: '48px', lineHeight: '1.1',  weight: 400 },  // headline hero
    h1:      { size: '48px', lineHeight: '1.1',  weight: 400, font: 'display' },
    h2:      { size: '32px', lineHeight: '1.2',  weight: 600, font: 'display' },
    h3:      { size: '16px', lineHeight: '1.3',  weight: 600 },
    body:    { size: '16px', lineHeight: '1.6',  weight: 400 },
    bodyLg:  { size: '16px', lineHeight: '1.5',  weight: 400 },
    bodySm:  { size: '14px', lineHeight: '1.4',  weight: 400 },
    caption: { size: '13px', lineHeight: '1.3',  weight: 500 },
    nav:     { size: '14px', lineHeight: '1.5',  weight: 400 },
    button:  { size: '14px', lineHeight: '1',    weight: 500 },
    buttonLg:{ size: '16px', lineHeight: '1',    weight: 500 },
    quote:   { size: '24px', lineHeight: '1.5',  weight: 400, style: 'italic', font: 'display' },
    footer:  { size: '13px', lineHeight: '2.2',  weight: 400 },
    logo:    { size: '28px', lineHeight: '1',    weight: 600, font: 'display' },
  },

  // Letter spacing
  tracking: {
    nav:     '-0.01em',
    label:   '0.06em',
    body:    '0',
  },
} as const

// ─── SOMBRAS ─────────────────────────────────────────────────────────────────
//
// Sistema de sombras consistente.
// Cor base: #1A1A2E (shadow-color) — baixa opacidade, alto blur.

export const SHADOWS = {
  card:        '0 4px 20px rgba(26, 26, 46, 0.06)',
  cardHover:   '0 8px 24px rgba(26, 26, 46, 0.10)',
  cardElevated:'0 8px 24px rgba(26, 26, 46, 0.08)',
  polaroid:    '4px 8px 16px rgba(26, 26, 46, 0.15)',
  robot:       '0 12px 24px -4px rgba(46, 44, 94, 0.20)',
  ctaButton:   '0 4px 12px rgba(209, 138, 158, 0.30)',
  ctaButtonLg: '0 4px 16px rgba(209, 138, 158, 0.30)',
  badge:       '0 2px 4px rgba(209, 138, 158, 0.30)',
  avatar:      '0 4px 8px rgba(26, 26, 46, 0.08)',
  modal:       '0 24px 80px rgba(26, 26, 46, 0.20)',
} as const

// ─── LAYOUT ───────────────────────────────────────────────────────────────────

export const LAYOUT = {
  containerMax: '1200px',
  contentMax:   '1040px',  // container - 80px padding lateral

  // Grid de 12 colunas, gutter 24px
  gridColumns: 12,
  gutter:      '24px',

  // Padding de seções (múltiplos de 8px)
  sectionPaddingV: '80px',
  sectionPaddingVLg: '100px',

  borderRadius: {
    xs:   '4px',
    sm:   '8px',
    md:   '12px',
    lg:   '16px',
    xl:   '20px',
    '2xl':'24px',
    full: '9999px',
  },
} as const

// ─── PLANOS ───────────────────────────────────────────────────────────────────

export const PLANOS = {
  1: { nome: 'Essencial', preco: 79,  limitesFotos: 10, limitePlaylist: 10 },
  2: { nome: 'Universo',  preco: 109, limitesFotos: 30, limitePlaylist: 20 },
  3: { nome: 'Amor Eterno', preco: 97, limitesFotos: 50, limitePlaylist: 30 },
} as const

// ─── GRADIENTS ────────────────────────────────────────────────────────────────
//
// Gradientes usados em seções específicas.

export const GRADIENTS = {
  purpleBand:  'linear-gradient(180deg, #7A6BA8 0%, #6B5B99 100%)',
  purpleCTA:   'radial-gradient(circle at center, #7A6BA8 0%, #6B5B99 100%)',
  roseSection: 'linear-gradient(180deg, #F0D5E0 0%, #E8C8D8 100%)',
  heroRobot:   'linear-gradient(135deg, #0d0814 0%, #1a0a1c 50%, #12080f 100%)',  // dark bg StepInicio
  ctaButton:   'linear-gradient(180deg, #D18A9E 0%, #C97A8E 100%)',
  ctaButtonHover: 'linear-gradient(180deg, #C97A8E 0%, #B86B8A 100%)',
} as const

// ─── UNIVERSOS ────────────────────────────────────────────────────────────────
//
// Cores dos cards de universo (background de cada card).

export const UNIVERSO_CORES: Record<string, string> = {
  cinema:    '#5A3D6E',
  viagem:    '#7FB5B5',
  gamer:     '#6B5B99',
  musica:    '#C9A0B8',
  futebol:   '#2E3A59',
  historias: '#C4967A',
  astros:    '#2D1B69',
  pet:       '#D4836A',
  anime:     '#C44F6E',
  evolucao:  '#D4A853',
  fe:        '#8B6B2E',
  motores:   '#C44520',
  agro:      '#5B8A4A',
}

// ─── CSS VAR GETTERS ──────────────────────────────────────────────────────────
//
// Para uso em inline styles onde você precisa do valor CSS var.
// Exemplo: style={{ color: cssVar('--ori-rose') }}

export const cssVar = (varName: string) => `var(${varName})`

// Wizard theme vars (escopo .wizard-theme)
export const WIZ = {
  bg:       'var(--wiz-bg)',
  card:     'var(--wiz-card)',
  rose:     'var(--wiz-rose)',
  roseLight:'var(--wiz-rose-light)',
  roseDark: 'var(--wiz-rose-dark)',
  gold:     'var(--wiz-gold)',
  text:     'var(--wiz-text)',
  muted:    'var(--wiz-muted)',
  oriBg:    'var(--wiz-ori-bg)',
  border:   'var(--wiz-border)',
  inputBg:  'var(--wiz-input-bg)',
} as const

// Ori brand vars (escopo global / :root)
export const ORI = {
  cream:        'var(--ori-cream)',
  creamWarm:    'var(--ori-cream-warm)',
  rosePrimary:  'var(--ori-rose-primary)',
  roseDark:     'var(--ori-rose-dark)',
  roseLight:    'var(--ori-rose-light)',
  mauve:        'var(--ori-mauve)',
  gold:         'var(--ori-gold)',
  goldBronze:   'var(--ori-gold-bronze)',
  purpleBand:   'var(--ori-purple-band)',
  purpleDeep:   'var(--ori-purple-deep)',
  purpleDark:   'var(--ori-purple-dark)',
  textPrimary:  'var(--ori-text-primary)',
  textSecondary:'var(--ori-text-secondary)',
  textBody:     'var(--ori-text-body)',
  textLight:    'var(--ori-text-light)',
  border:       'var(--ori-border)',
  shadow:       'var(--ori-shadow)',
} as const
