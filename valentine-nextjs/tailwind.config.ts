import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      // ── CORES — espelham os tokens do DESIGN.md via CSS vars ────────────
      colors: {
        // Brand
        primary:              'var(--color-primary)',
        'primary-dim':        'var(--color-primary-dim)',
        'primary-container':  'var(--color-primary-container)',
        'on-primary':         'var(--color-on-primary)',
        secondary:            'var(--color-secondary)',
        'on-secondary':       'var(--color-on-secondary)',
        accent:               'var(--color-accent)',
        gold:                 'var(--color-gold)',
        'gold-dim':           'var(--color-gold-dim)',

        // Superfícies
        background:           'var(--color-bg)',
        surface:              'var(--color-surface)',
        'surface-dim':        'var(--color-surface-dim)',
        'surface-container':  'var(--color-surface-container)',
        'surface-high':       'var(--color-surface-high)',

        // Texto
        'on-surface':         'var(--color-text)',
        'on-surface-variant': 'var(--color-text-variant)',
        'on-surface-muted':   'var(--color-text-muted)',

        // Glass (usa alpha — não são CSS vars, são valores fixos)
        'glass-low':          'rgba(255, 255, 255, 0.06)',
        'glass-mid':          'rgba(255, 255, 255, 0.10)',
        'glass-high':         'rgba(255, 255, 255, 0.16)',

        // Semânticas
        error:                'var(--color-error)',
        success:              'var(--color-success)',
        warning:              'var(--color-warning)',
      },

      // ── TIPOGRAFIA — espelha typography.* do DESIGN.md ─────────────
      fontFamily: {
        sans:     ['var(--font-poppins)', 'Poppins', 'system-ui', 'sans-serif'],
        display:  ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
        body:     ['var(--font-poppins)', 'Poppins', 'system-ui', 'sans-serif'],
        accent:   ['var(--font-dancing)', 'Dancing Script', 'cursive'],
        script:   ['var(--font-dancing)', 'Dancing Script', 'cursive'],
        romantic: ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
      },
      fontSize: {
        'display': ['3.5rem',  { lineHeight: '1.1',  letterSpacing: '-0.04em', fontWeight: '800' }],
        'h1':      ['2.25rem', { lineHeight: '1.2',  letterSpacing: '-0.03em', fontWeight: '700' }],
        'h2':      ['1.75rem', { lineHeight: '1.3',  letterSpacing: '-0.02em', fontWeight: '600' }],
        'h3':      ['1.25rem', { lineHeight: '1.4',  fontWeight: '600' }],
        'body-lg': ['1.125rem',{ lineHeight: '1.75', fontWeight: '400' }],
        'body-md': ['1rem',    { lineHeight: '1.6',  fontWeight: '400' }],
        'body-sm': ['0.875rem',{ lineHeight: '1.5',  fontWeight: '400' }],
        'label':   ['0.75rem', { lineHeight: '1.2',  letterSpacing: '0.06em', fontWeight: '600' }],
        'hero':    ['3rem',    { lineHeight: '1.1',  fontWeight: '400' }],
        'hero-lg': ['3.25rem', { lineHeight: '1.1',  fontWeight: '400' }],
        'section': ['2rem',    { lineHeight: '1.2',  fontWeight: '600' }],
        'quote':   ['1.375rem',{ lineHeight: '1.5',  fontWeight: '400' }],
      },

      // ── ESPAÇAMENTO — espelha spacing.* do DESIGN.md ────────────
      spacing: {
        'xs':      '4px',
        'sm':      '8px',
        'md':      '16px',
        'lg':      '24px',
        'xl':      '32px',
        '2xl':     '48px',
        '3xl':     '64px',
        'section': '80px',
        'card-gap':'16px',
        'glass':   '24px',
      },

      // ── BORDER RADIUS — espelha rounded.* do DESIGN.md ─────────
      borderRadius: {
        'xs':   '4px',
        'sm':   '8px',
        DEFAULT:'12px',
        'md':   '12px',
        'lg':   '16px',
        'xl':   '24px',
        '2xl':  '32px',
        'full': '9999px',
      },

      // ── ANIMAÇÕES — existentes + novas románticas ─────────────
      animation: {
        'float':        'float 4s ease-in-out infinite',
        'heartbeat':    'heartbeat 1.2s ease-in-out infinite',
        'fade-in':      'fadeIn 0.6s ease-out forwards',
        'fade-up':      'fadeUp 0.5s ease-out forwards',
        'glow-pulse':   'glowPulse 2.5s ease-in-out infinite',
        'shimmer':      'shimmer 2s linear infinite',
        'scale-in':     'scaleIn 0.3s ease-out forwards',
        'slide-up':     'slideUp 0.4s ease-out forwards',
        'typewriter':   'typewriter 0.05s steps(1) forwards',
        'cursor-blink': 'cursorBlink 1s step-end infinite',
        'petal-fall':   'petalFall 8s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':       { transform: 'translateY(-12px)' },
        },
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%':       { transform: 'scale(1.15)' },
        },
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(32px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 16px rgba(201, 122, 142, 0.25)' },
          '50%':       { boxShadow: '0 0 40px rgba(201, 122, 142, 0.50)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.92)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        typewriter: {
          to: { visibility: 'visible' },
        },
        cursorBlink: {
          '0%, 100%': { opacity: '1' },
          '50%':       { opacity: '0' },
        },
        petalFall: {
          '0%':   { transform: 'translateY(-10vh) rotate(0deg)', opacity: '0.8' },
          '100%': { transform: 'translateY(110vh) rotate(720deg)', opacity: '0' },
        },
      },

      // ── Z-INDEX ──────────────────────────────────────
      zIndex: {
        'base': '0',
        'section': '10',
        'decor': '20',
        'card': '30',
        'illustration': '40',
        'nav': '50',
      },

      // ── BACKDROP BLUR ─────────────────────────────────
      backdropBlur: {
        'glass':  '20px',
        'glass-heavy': '40px',
      },

      // ── BOX SHADOW ──────────────────────────────────
      boxShadow: {
        'glass':       '0 8px 32px rgba(91, 46, 62, 0.12), inset 0 1px 0 rgba(255,255,255,0.5)',
        'glass-hover': '0 12px 48px rgba(91, 46, 62, 0.16), inset 0 1px 0 rgba(255,255,255,0.5)',
        'glow-sm':     '0 0 12px rgba(209, 138, 158, 0.35)',
        'glow-md':     '0 0 24px rgba(209, 138, 158, 0.45)',
        'glow-lg':     '0 0 48px rgba(209, 138, 158, 0.55)',
        'glow-gold':   '0 0 24px rgba(212, 168, 83, 0.5)',
        'card':        '0 4px 24px rgba(91, 46, 62, 0.12)',
        'modal':       '0 24px 80px rgba(91, 46, 62, 0.16)',
        // Page-info.md mapped shadows
        'card-hover-pi': '0 8px 24px rgba(91, 46, 62, 0.10)',
        'polaroid':      '4px 8px 16px rgba(91, 46, 62, 0.12)',
        'robot':         '0 12px 24px -4px rgba(91, 46, 62, 0.15)',
        'cta':           '0 4px 12px rgba(209, 138, 158, 0.30)',
        'badge':         '0 2px 4px rgba(209, 138, 158, 0.30)',
        'avatar':        '0 4px 8px rgba(91, 46, 62, 0.08)',
      },

      // ── MAX WIDTH ──────────────────────────────────────
      maxWidth: {
        'container': '1200px',
      },
    },
  },
  plugins: [],
}

export default config
