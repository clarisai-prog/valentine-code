import type { NextConfig } from 'next'
import { withSentryConfig } from '@sentry/nextjs'

const isDev = process.env.NODE_ENV !== 'production'

// Hostname do Supabase derivado da env — evita ter que duplicar em vários lugares.
let supabaseHost: string | undefined
try {
  if (process.env.SUPABASE_URL) supabaseHost = new URL(process.env.SUPABASE_URL).hostname
} catch {
  /* boot continua — env.ts é a fonte de verdade da validação */
}

const supabaseOrigin = supabaseHost ? `https://${supabaseHost}` : ''

// CSP enxuta. unsafe-eval/inline só em dev por causa do HMR/RSC dev runtime.
const csp = [
  "default-src 'self'",
  isDev
    ? "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://challenges.cloudflare.com https://sdk.mercadopago.com https://http2.mlstatic.com"
    : "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://sdk.mercadopago.com https://http2.mlstatic.com", // Turnstile widget + Next 15 hydration inline + MP SDK + MP Brick CDN
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseOrigin} https://api.qrserver.com https://res.cloudinary.com https://i.ytimg.com https://*.ytimg.com https://*.mercadolibre.com https://*.mercadolivre.com https://http2.mlstatic.com`,
  `media-src 'self' blob: ${supabaseOrigin} https://res.cloudinary.com`,
  "font-src 'self' https://fonts.gstatic.com data:",
  `connect-src 'self' ${supabaseOrigin} https://www.espacoamori.com https://espacoamori.com https://*.mercadopago.com https://*.mercadolibre.com https://*.mercadolivre.com https://http2.mlstatic.com`,
  "frame-src 'self' https://challenges.cloudflare.com https://*.mercadopago.com https://*.mercadolibre.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
]
  .filter(Boolean)
  .join('; ')

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  // X-Frame-Options retido para clients legados; o moderno é CSP frame-ancestors acima.
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Content-Security-Policy', value: csp },
]

const landingUrl = process.env.LANDING_URL || 'https://espacoamori.com'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  redirects: async () => [
    {
      source: '/',
      destination: landingUrl,
      permanent: false,
    },
  ],

  headers: async () => [
    { source: '/(.*)', headers: securityHeaders },
    {
      source: '/api/(.*)',
      // Garante que respostas JSON nunca são cacheadas em proxies/CDN.
      headers: [
        { key: 'Cache-Control', value: 'no-store, max-age=0' },
        { key: 'Pragma', value: 'no-cache' },
      ],
    },
  ],

  images: {
    remotePatterns: [
      ...(supabaseHost
        ? [{ protocol: 'https' as const, hostname: supabaseHost }]
        : []),
      { protocol: 'https' as const, hostname: 'res.cloudinary.com' },
      { protocol: 'https' as const, hostname: 'api.qrserver.com' },
    ],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24,
  },

  experimental: {
    optimizePackageImports: ['framer-motion'],
  },
  // Deps server-side que não devem ser empacotadas pelo bundler:
  // @resvg/resvg-js tem binário nativo; pdfkit carrega dados de fonte via fs.
  serverExternalPackages: ['@resvg/resvg-js', 'pdfkit'],
  // Garante que as fontes Cardo (lidas via fs no export do mapa) entrem no deploy.
  // (route group (criador) não aparece na URL → declaramos as duas variantes.)
  outputFileTracingIncludes: {
    '/api/mapa-estrelas/export': ['./lib/astro/fonts/**'],
    '/api/(criador)/mapa-estrelas/export': ['./lib/astro/fonts/**'],
  },
}

export default withSentryConfig(nextConfig, {
  // Apenas faz upload de source maps se SENTRY_AUTH_TOKEN estiver definido.
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: true,
  telemetry: false,
  widenClientFileUpload: true,
  sourcemaps: { deleteSourcemapsAfterUpload: true },
  webpack: {
    treeshake: { removeDebugLogging: true },
    automaticVercelMonitors: false,
  },
})
