import { z } from 'zod'

// Validação rigorosa de env. Roda no boot do processo (server + edge runtime).
// Falha imediatamente se algo crítico estiver faltando — evita estados degradados.

const supabaseUrl = z
  .string()
  .min(1, 'SUPABASE_URL não pode ser vazia')
  .url('SUPABASE_URL deve ser uma URL válida')
  .refine(
    (v) => /\.supabase\.(co|in)$/.test(new URL(v).hostname) || new URL(v).hostname === 'localhost',
    'SUPABASE_URL deve apontar para *.supabase.co/.in ou localhost',
  )

const supabaseKey = z
  .string()
  .min(40, 'Chave Supabase parece curta demais — verifique se copiou corretamente')

const envSchema = z.object({
  // Server-only — NUNCA expostas via NEXT_PUBLIC_*
  SUPABASE_URL: supabaseUrl,
  SUPABASE_ANON_KEY: supabaseKey,
  SUPABASE_SERVICE_ROLE_KEY: supabaseKey,

  // Públicas (Next inlines em bundle do client)
  NEXT_PUBLIC_BASE_URL: z
    .string()
    .url()
    .default('http://localhost:3000'),

  // Observabilidade opcional
  SENTRY_DSN: z.string().url().optional(),
  NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  // Storage / upload
  SUPABASE_STORAGE_BUCKET: z.string().min(1).default('media'),

  // Rate limiting distribuído via Upstash Redis (opcional — fallback in-memory sem isso)
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),

  // Mercado Pago — Checkout Transparente (Orders API)
  MERCADO_PAGO_ACCESS_TOKEN: z.string().min(1).optional(),
  MERCADO_PAGO_WEBHOOK_SECRET: z.string().min(1).optional(),

  // Mercado Pago — Public key para tokenização de cartão no frontend
  NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY: z.string().min(1).optional(),

  // Supabase público (necessário para client-side Supabase SSR)
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(40).optional(),

  // Resend (e-mails transacionais — substitui EmailJS)
  RESEND_API_KEY: z.string().min(1).optional(),

  // Ollama Cloud (sugestão de carta por IA)
  OLLAMA_API_KEY: z.string().optional(),
  OLLAMA_MODEL: z.string().default('gemma3:27b'),
  OLLAMA_BASE_URL: z.string().url().default('https://ollama.com/api/chat'),

  // (Mapa de Estrelas v2 não usa mais a AstronomyAPI — gerado em SVG vetorial
  //  server-side via lib/astro. As envs ASTRONOMY_* foram removidas.)

  // YouTube Data API v3 — busca de músicas no wizard (server-side, NUNCA no client).
  // Sem ela, a rota /api/youtube/search responde 501 e o wizard cai no fallback "colar link".
  YOUTUBE_API_KEY: z.string().min(1).optional(),

  // Cron jobs — obrigatório em produção para proteger endpoints automáticos
  CRON_SECRET: z.string().min(1).optional(),

  // Anthropic — opcional; se ausente, rotas de IA retornam fallback
  ANTHROPIC_API_KEY: z.string().min(1).optional(),

  // Cloudflare Turnstile — opcional; se ausente, auth aceita sem CAPTCHA em dev.
  // Em produção, rotas de login/register/forgot-password rejeitam sem token válido.
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),

  // Chave pública do Turnstile (exposta no bundle do client)
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1).optional(),

  // Landing page externa — fallback hardcoded existe, mas validar formato
  LANDING_URL: z.string().url().optional().default('https://espacoamori.com'),

  // Landing page para o browser (client-side navigation, logout)
  NEXT_PUBLIC_LANDING_URL: z.string().url().optional().default('https://espacoamori.com'),

  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
}).refine(
  (data) => {
    if (data.NODE_ENV === 'production' && !data.CRON_SECRET) {
      return false
    }
    return true
  },
  {
    message: 'CRON_SECRET é obrigatória em produção para proteger endpoints de cron',
    path: ['CRON_SECRET'],
  },
).refine(
  (data) => {
    if (data.NODE_ENV === 'production' && !data.MERCADO_PAGO_ACCESS_TOKEN) {
      return false
    }
    return true
  },
  {
    message: 'MERCADO_PAGO_ACCESS_TOKEN é obrigatória em produção para processar pagamentos',
    path: ['MERCADO_PAGO_ACCESS_TOKEN'],
  },
).refine(
  (data) => {
    if (data.NODE_ENV === 'production' && !data.MERCADO_PAGO_WEBHOOK_SECRET) {
      return false
    }
    return true
  },
  {
    message: 'MERCADO_PAGO_WEBHOOK_SECRET é obrigatória em produção para validar webhooks',
    path: ['MERCADO_PAGO_WEBHOOK_SECRET'],
  },
)

type Env = z.infer<typeof envSchema>

let _cachedEnv: Env | null = null
let _cachedError: string | null = null

function validateEnv(): Env {
  const result = envSchema.safeParse(process.env)
  if (!result.success) {
    const errors = result.error.errors
      .map((e) => `  ❌ ${e.path.join('.')}: ${e.message}`)
      .join('\n')
    throw new Error(
      `\n\n🚨 Variáveis de ambiente inválidas:\n${errors}\n\n` +
        `Verifique o arquivo .env.local (copie de .env.example)\n`,
    )
  }

  if (result.data.SUPABASE_ANON_KEY === result.data.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      '🚨 SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY estão iguais — você certamente copiou a chave errada.',
    )
  }

  return result.data
}

/**
 * Retorna erro de validação do env, se houver.
 * Útil para middlewares e wrappers de API retornarem 500 estruturado
 * em vez de deixar a função serverless crashar com 502 opaco.
 */
export function getEnvError(): string | null {
  return _cachedError
}

function getEnv(): Env {
  if (_cachedEnv) return _cachedEnv
  try {
    _cachedEnv = validateEnv()
    return _cachedEnv
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    _cachedError = message
    throw err
  }
}

/**
 * Proxy lazy — adia a validação do env para o primeiro acesso de propriedade.
 * Isso evita que um erro de configuração no boot mate a função serverless
 * inteira (causando 502 na Vercel). O erro será capturado pelo withApi
 * e convertido em 500 JSON com a mensagem real.
 */
export const env = new Proxy({} as Env, {
  get(_, prop: string | symbol) {
    return getEnv()[prop as keyof Env]
  },
})

export const isProd = () => getEnv().NODE_ENV === 'production'
