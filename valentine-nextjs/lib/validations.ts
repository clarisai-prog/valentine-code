import { z } from 'zod'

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

// ─── PATCH de presente (step parcial) ────────────────────────────────────────

export const presentePatchSchema = z.object({
  nome_criador: zNome.optional(),
  nome_destinatario: zNome.optional(),
  apelido_destinatario: z.string().max(50).nullable().optional(),
  nasc_criador: zDiaMes.nullable().optional(),
  nasc_destinatario: zDiaMes.nullable().optional(),
  signo_criador: z.string().max(30).nullable().optional(),
  signo_destinatario: z.string().max(30).nullable().optional(),
  marco_zero_data: zDataISO.nullable().optional(),
  momento_tipo: zMomentoTipo.nullable().optional(),
  data_entrega: zDataISO.nullable().optional(),
  config_universo: z.record(z.unknown()).optional(),
  metadados_casal: z.record(z.unknown()).optional(),
  textos_abertos: z.record(z.unknown()).optional(),
  carta_texto: z.string().max(5000).nullable().optional(),
  carta_assinatura: z.string().max(100).nullable().optional(),
  modulos_ativos: z.record(z.unknown()).optional(),
  linha_tempo: z.array(z.record(z.unknown())).optional(),
  conquistas_personalizadas: z.array(z.record(z.unknown())).optional(),
  plano_tipo: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
}).strict()

// ─── Profile PATCH ────────────────────────────────────────────────────────────

export const profilePatchSchema = z.object({
  full_name: zNome.optional(),
  telefone: zTelefone.nullable().optional(),
  nasc_dia_mes: zDiaMes.nullable().optional(),
}).strict()
