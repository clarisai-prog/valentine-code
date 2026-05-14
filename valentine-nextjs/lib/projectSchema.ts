import { z } from 'zod'

// ── Tipos base ─────────────────────────────────────────────

const SongSchema = z.object({
  title:  z.string().min(1).max(120),
  artist: z.string().max(120).optional(),
  url:    z.string().url('URL da música inválida').max(500),
})

const FlipCardSchema = z.object({
  photoUrl: z.string().url().max(500),
  message:  z.string().max(300),
})

const SECTION_TYPES = [
  'typewriter_letter',
  'sealed_letter',
  'flip_cards',
  'playlist',
  'photo_gallery',
  'love_quiz',
  'harmony_meter',
  'yes_no_proposal',
] as const

const SectionConfigSchema = z.record(z.unknown()).superRefine((cfg, ctx) => {
  // Validações por tipo são feitas na rota — aqui só garante que é objeto
  if (typeof cfg !== 'object' || cfg === null) {
    ctx.addIssue({ code: 'custom', message: 'config deve ser um objeto' })
  }
})

const SectionSchema = z.object({
  type:   z.enum(SECTION_TYPES),
  order:  z.number().int().min(0).max(20),
  config: SectionConfigSchema,
})

const MediaSchema = z.object({
  photos: z.array(z.string().url().max(500)).max(12),
  songs:  z.array(SongSchema).max(20),
})

// ── Schemas de entrada ──────────────────────────────────────

export const CreateProjectSchema = z.object({
  senderName:    z.string().min(1, 'Nome do remetente obrigatório').max(80).trim(),
  recipientName: z.string().min(1, 'Nome do destinatário obrigatório').max(80).trim(),
  theme:         z.enum(['rose', 'purple', 'sepia', 'dark', 'garden']).default('rose'),
  sections:      z.array(SectionSchema).max(10).default([]),
  media:         MediaSchema.default({ photos: [], songs: [] }),
})

export const PatchProjectSchema = z.object({
  theme:    z.enum(['rose', 'purple', 'sepia', 'dark', 'garden']).optional(),
  sections: z.array(SectionSchema).max(10).optional(),
  media:    MediaSchema.optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Nenhum campo válido para atualizar' }
)

export type CreateProjectInput = z.infer<typeof CreateProjectSchema>
export type PatchProjectInput  = z.infer<typeof PatchProjectSchema>
