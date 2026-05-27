import { z } from 'zod'

// ─── Helpers reutilizáveis ────────────────────────────────────────────────────

const safeText = (max: number) =>
  z
    .string()
    .max(max)
    .transform((s) => s.replace(/[\x00-\x1F\x7F]/g, '').trim())

// ─── Primitivos reutilizáveis ─────────────────────────────────────────────────

export const zDiaMes = z
  .string()
  .regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'Formato inválido (MM-DD)')

export const zDataISO = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'Formato inválido (YYYY-MM-DD)')

export const zTelefone = z
  .string()
  .regex(/^\+?[1-9]\d{7,14}$/, 'Telefone inválido')

export const zNome = z.string().min(1).max(100).transform((s) => s.trim())

export const UNIVERSO_IDS = [
  'viagem', 'historias', 'gamer', 'musica', 'evolucao',
  'futebol', 'pet', 'astros', 'anime', 'motores', 'agro', 'fe',
] as const

export const zUniversoId = z.enum(UNIVERSO_IDS)

export const MOMENTO_TIPOS = [
  'aniversario_namoro', 'aniversario_casamento', 'dia_dos_namorados',
  'natal', 'ano_novo', 'pedido_namoro', 'pedido_casamento',
  'aniversario_pessoa', 'outro',
] as const

export const zMomentoTipo = z.enum(MOMENTO_TIPOS)

// ─── Schemas de criação de presente ──────────────────────────────────────────

export const presenteCreateSchema = z.object({
  nome_criador: zNome,
  nome_destinatario: zNome,
  apelido_destinatario: z.string().max(50).optional(),
  nasc_criador: zDiaMes.nullable().optional(),
  nasc_destinatario: zDiaMes.nullable().optional(),
  signo_criador: z.string().max(30).nullable().optional(),
  signo_destinatario: z.string().max(30).nullable().optional(),
  marco_zero_data: zDataISO.nullable().optional(),
  momento_tipo: zMomentoTipo.nullable().optional(),
  data_entrega: zDataISO.nullable().optional(),
  schema_version: z.literal(2).default(2),
})

// ─── Schemas de endpoints públicos (movidos de projectSchema.ts) ──────────────

export const AnalyticsEventSchema = z.object({
  slug: safeText(80).pipe(z.string().min(1).max(80)),
  event: z.enum(['open', 'complete', 'time_spent', 'step_reached']),
  data: z.record(z.unknown()).optional(),
})

export const AcceptanceSchema = z.object({
  slug: safeText(80).pipe(z.string().min(1).max(80)),
  answer: z.enum(['yes', 'no']),
  message: safeText(500).optional(),
})

export const profilePatchSchema = z.object({
  full_name: zNome.optional(),
  telefone: zTelefone.nullable().optional(),
  nasc_dia_mes: zDiaMes.nullable().optional(),
}).strict()
