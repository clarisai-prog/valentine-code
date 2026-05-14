import { z } from 'zod'

const envSchema = z.object({
  // Obrigatórias
  MONGODB_URI: z
    .string()
    .min(1, 'MONGODB_URI não pode ser vazia')
    .startsWith('mongodb', 'MONGODB_URI deve começar com mongodb:// ou mongodb+srv://'),

  // Opcionais com default
  NEXT_PUBLIC_BASE_URL: z
    .string()
    .url('NEXT_PUBLIC_BASE_URL deve ser uma URL válida')
    .default('http://localhost:3000'),

  // Opcionais — usadas nos Sprints futuros
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  EMAILJS_SERVICE_ID: z.string().optional(),
  EMAILJS_TEMPLATE_ID: z.string().optional(),
  EMAILJS_PUBLIC_KEY: z.string().optional(),

  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
})

type Env = z.infer<typeof envSchema>

function validateEnv(): Env {
  const result = envSchema.safeParse(process.env)

  if (!result.success) {
    const errors = result.error.errors
      .map((e) => `  ❌ ${e.path.join('.')}: ${e.message}`)
      .join('\n')

    throw new Error(
      `\n\n🚨 Variáveis de ambiente inválidas:\n${errors}\n\n` +
      `Verifique o arquivo .env.local (copie de .env.example)\n`
    )
  }

  return result.data
}

export const env = validateEnv()
