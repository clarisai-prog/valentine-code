import { z } from 'zod'
import { NextRequest } from 'next/server'
import { revalidateTag } from 'next/cache'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById, updatePresente, deletePresenteById } from '@/lib/repositories/presenteRepository'
import { upsertPropostaSimNao } from '@/lib/presente/proposta'
import { calcularSigno } from '@/lib/astrologia/calcularSigno'
import { errors } from '@/lib/errors'
import { cacheTags } from '@/lib/cacheTags'
import type { Json } from '@/lib/db-types'

const PatchSchema = z.object({
  nome_criador: z.string().min(1).max(100).optional(),
  nome_destinatario: z.string().min(1).max(100).optional(),
  apelido_destinatario: z.string().max(50).nullable().optional(),
  nasc_criador: z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/).nullable().optional(),
  nasc_destinatario: z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/).nullable().optional(),
  signo_criador: z.string().nullable().optional(),
  signo_destinatario: z.string().nullable().optional(),
  marco_zero_data: z.string().nullable().optional(),
  data_entrega: z.string().nullable().optional(),
  momento_tipo: z.string().nullable().optional(),
  momento_subtipo: z.string().nullable().optional(),
  momento_outro_texto: z.string().max(200).nullable().optional(),
  cidade_encontro: z.string().max(100).nullable().optional(),
  como_conheceram: z.string().max(2000).nullable().optional(),
  schema_version: z.number().int().optional(),
  // Campos de carta (v2) — mantidos aqui para compatibilidade com salvamentos do wizard.
  // A rota /personalizar ainda usa os nomes legados (carta_texto / carta_assinatura).
  carta_abertura_texto: z.string().max(5000).nullable().optional(),
  carta_abertura_assinatura: z.string().max(100).nullable().optional(),
  carta_final_texto: z.string().max(5000).nullable().optional(),
  carta_final_assinatura: z.string().max(100).nullable().optional(),
  // Legado v1 — aceito para compatibilidade, mapeado internamente para v2 se necessário
  carta_texto: z.string().max(5000).nullable().optional(),
  carta_assinatura: z.string().max(100).nullable().optional(),
  addon_jornada: z.boolean().optional(),
  addon_ceu_estelar: z.boolean().optional(),
  addon_momento_final: z.boolean().optional(),
  momento_final_pergunta: z.string().max(300).nullable().optional(),
  momento_final_label_sim: z.string().max(100).nullable().optional(),
  momento_final_label_nao: z.string().max(100).nullable().optional(),
  // (F5) data_especial* (v1) REMOVIDO: vocabulário legado, nunca escrito pelo
  // wizard (que usa momento_tipo/subtipo v2) nem lido pela experiência. Canônico
  // = momento_tipo/subtipo + marco_zero_data. Drop das colunas = F10.
  tipo_presente: z.enum(['relacionamento', 'pedido_surpresa']).nullable().optional(),
  titulo_presente: z.string().max(200).nullable().optional(),
  frase_especial: z.string().max(500).nullable().optional(),
  config_universo: z.record(z.any()).transform((v) => v as Record<string, Json>).optional(),
  metadados_casal: z.record(z.any()).transform((v) => v as Record<string, Json>).optional(),
  textos_abertos: z.record(z.any()).transform((v) => v as Record<string, Json>).optional(),
  modulos_ativos: z.record(z.any()).transform((v) => v as Record<string, Json>).optional(),
  email_destinatario: z.string().email().nullable().optional(),
  plano_tipo: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
})

export const PATCH = withApi('presentes:update', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.status_ativo) throw errors.badRequest('Presente já ativado não pode ser editado')

  const parsed = PatchSchema.parse(await req.json())
  // addon_jornada é o nome do campo no wizard (WizardData); a coluna DB é addon_jogo.
  // carta_texto/carta_assinatura (v1) saem do payload e são MAPEADOS p/ v2 abaixo —
  // esta rota nunca persiste o legado (família B / F1).
  const { addon_jornada, carta_texto: cartaTextoV1, carta_assinatura: cartaAssinaturaV1, ...rest } = parsed
  const body = addon_jornada !== undefined ? { ...rest, addon_jogo: addon_jornada } : { ...rest }
  if (cartaTextoV1 !== undefined && body.carta_abertura_texto === undefined) {
    body.carta_abertura_texto = cartaTextoV1
  }
  if (cartaAssinaturaV1 !== undefined && body.carta_abertura_assinatura === undefined) {
    body.carta_abertura_assinatura = cartaAssinaturaV1
  }

  // Materializa o signo a partir do aniversário (server-authoritative). O wizard
  // só calculava pro chip e NUNCA salvava → signo_* ficava sempre null no banco.
  if (parsed.nasc_criador !== undefined) {
    body.signo_criador = parsed.nasc_criador ? (calcularSigno(parsed.nasc_criador)?.nome ?? null) : null
  }
  if (parsed.nasc_destinatario !== undefined) {
    body.signo_destinatario = parsed.nasc_destinatario ? (calcularSigno(parsed.nasc_destinatario)?.nome ?? null) : null
  }

  await updatePresente(id, body)

  // Materializa a proposta (Momento Final) na tabela `propostas` — que é o que a
  // experiência lê. Sem isto, a pergunta ficava só na coluna flat e sumia.
  if (typeof parsed.momento_final_pergunta === 'string' && parsed.momento_final_pergunta.trim()) {
    await upsertPropostaSimNao(id, {
      pergunta: parsed.momento_final_pergunta.trim(),
      labelSim: parsed.momento_final_label_sim,
      labelNao: parsed.momento_final_label_nao,
    })
  }

  return jsonOk()
})

export const GET = withApi('presentes:get', async (_req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  return jsonOk({ presente })
})

export const DELETE = withApi('presentes:delete', async (_req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  await deletePresenteById(id, user.id)

  if (presente.link_hash) revalidateTag(cacheTags.project(presente.link_hash))
  return jsonOk()
})
