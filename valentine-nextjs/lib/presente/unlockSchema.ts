/**
 * Contrato Zod do payload de /api/presente/unlock.
 *
 * Espelha o `select` literal de app/api/presente/unlock/route.ts (safePresente)
 * + os 6 arrays/objetos auxiliares. É a fronteira de validação da etapa de
 * inspeção: se o payload não casar, statusGeral = 'invalido'.
 *
 * Tolerante por design (campos opcionais/nullable + default) — a inspeção quer
 * DIAGNOSTICAR dados faltando, não rejeitar o presente. Só quebra o contrato
 * quando o SHAPE está errado (ex.: presente ausente).
 */
import { z } from 'zod'

const jsonRecord = z.record(z.unknown()).nullable()

// safePresente — colunas retornadas pelo unlock (route.ts:127-147)
export const presenteUnlockSchema = z.object({
  id: z.string().optional(),
  nome_destinatario: z.string().nullable().default(''),
  nome_criador: z.string().nullable().default(''),
  status_ativo: z.boolean().optional(),
  primeiro_acesso_em: z.string().nullable().optional(),
  textos_abertos: jsonRecord,
  metadados_casal: jsonRecord,
  carta_texto: z.string().nullable().optional(),
  carta_abertura_texto: z.string().nullable().optional(),
  carta_abertura_assinatura: z.string().nullable().optional(),
  carta_final_texto: z.string().nullable().optional(),
  carta_final_assinatura: z.string().nullable().optional(),
  plano_tipo: z.number().nullable().optional(),
  data_entrega: z.string().nullable().optional(),
  marco_zero_data: z.string().nullable().optional(),
  signo_destinatario: z.string().nullable().optional(),
  mapa_estrelas_url: z.string().nullable().optional(),
  progresso_jogo: z.unknown().optional(),
  link_hash: z.string().nullable().optional(),
  created_at: z.string().nullable().optional(),
  // Colunas flat onde o WIZARD grava (page.tsx). normalize usa como fallback
  // do jsonb (textos_abertos/metadados_casal). Sem isto, Zod removia a chave.
  como_conheceram: z.string().nullable().optional(),
  cidade_encontro: z.string().nullable().optional(),
  // Universo escolhido pelo criador (ex: { universo_principal: 'viagem' }).
  config_universo: jsonRecord.optional(),
  // Add-ons pagos (gates de recursos).
  addon_jogo: z.boolean().nullable().optional(),
  // Momento Final (add-on pago = gate da proposta) + fallback da pergunta.
  addon_momento_final: z.boolean().nullable().optional(),
  momento_final_pergunta: z.string().nullable().optional(),
  momento_final_label_sim: z.string().nullable().optional(),
  momento_final_label_nao: z.string().nullable().optional(),
  // Céu Estelar (add-on pago = gate do mapa das estrelas).
  addon_ceu_estelar: z.boolean().nullable().optional(),
  // Modo Destino (medidor de compatibilidade). signo_destinatario/plano_tipo já acima.
  signo_criador: z.string().nullable().optional(),
  modulos_ativos: jsonRecord.optional(),
  destino_resultado: jsonRecord.optional(),
})

// fotos — colunas reais: url_storage (não "url")
export const fotoRowSchema = z.object({
  url_storage: z.string().nullable().default(''),
  tipo: z.string().nullable().optional(),
  ordem: z.number().nullable().optional(),
  legenda: z.string().nullable().optional(),
})

// linha_tempo — colunas reais: titulo_evento, data_marco (não "titulo"/"data")
export const linhaTempoRowSchema = z.object({
  titulo_evento: z.string().nullable().default(''),
  data_marco: z.string().nullable().default(null),
  icone: z.string().nullable().default(null),
  foto_url: z.string().nullable().optional(),
})

// conquistas — colunas reais: titulo_conquista, icone_url (não "titulo"/"descricao")
export const conquistaRowSchema = z.object({
  titulo_conquista: z.string().nullable().default(''),
  icone_url: z.string().nullable().default(null),
  is_personalizada: z.boolean().nullable().optional(),
})

// playlist_items — dados num único `config` jsonb (discriminated union no wizard)
export const playlistRowSchema = z.object({
  config: z.record(z.unknown()).nullable().default(null),
  ordem: z.number().nullable().optional(),
})

export const propostaRowSchema = z.object({
  pergunta: z.string().nullable().optional(),
  label_sim: z.string().nullable().optional(),
  label_nao: z.string().nullable().optional(),
  msg_sucesso: z.string().nullable().optional(),
  tipo: z.string().nullable().optional(),
  resposta: z.string().nullable().optional(),
})

// F1.5 — gating data-driven por plano: matriz incluído/upsell/off + recursos comprados.
// Injetado pelo servidor (unlock/loadPresenteRaw). Opcional: payloads antigos (sem este
// campo) caem no gate legado dentro do normalize.
export const recursosPayloadSchema = z
  .object({
    matriz: z.record(z.enum(['off', 'incluido', 'upsell'])).default({}),
    comprados: z.array(z.string()).default([]),
  })
  .nullable()
  .optional()

export const unlockPayloadSchema = z.object({
  presente: presenteUnlockSchema,
  fotos: z.array(fotoRowSchema).default([]),
  // unlock devolve OBJETO único (playlistRes.data?.[0]) ou null — não array
  playlist: playlistRowSchema.nullable().default(null),
  linha_tempo: z.array(linhaTempoRowSchema).default([]),
  conquistas: z.array(conquistaRowSchema).default([]),
  proposta: propostaRowSchema.nullable().default(null),
  respostas_pergunta: z.record(z.unknown()).nullable().default(null),
  recursos: recursosPayloadSchema,
})

export type UnlockPayload = z.infer<typeof unlockPayloadSchema>
export type PlaylistConfig =
  | { tipo: 'link_unico'; url_original: string }
  | { tipo: 'playlist_pronta'; url_original: string; spotify_id?: string }
  | { tipo: 'manual'; musicas_manuais: { titulo: string; artista: string; motivo?: string }[] }
  | {
      tipo: 'youtube'
      faixas: { youtube_id: string; titulo: string; artista: string; thumb_url: string; mensagem?: string }[]
    }
