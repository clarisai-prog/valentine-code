import { z } from 'zod'
import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { readJson } from '@/lib/http'
import { SYSTEM_CARTA, buildCartaPrompt } from '@/lib/prompts/carta'

export const runtime = 'nodejs'

const BodySchema = z.object({
  nomeDestinatario: z.string().min(1).max(100),
  apelido: z.string().max(50).optional(),
  momentoTipo: z.string().max(50).optional(),
  comoConheceram: z.string().max(1000).optional(),
  marcaZero: z.string().optional(),
})

export const POST = withApi('sugestao-carta', async (req: NextRequest, { log }) => {
  const user = await requireUser()
  enforceRateLimit(`sugestao-carta:${user.id}`, 3, 60 * 1000)

  const body = BodySchema.parse(await readJson(req))

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY não configurado')

  const client = new Anthropic({ apiKey })

  const prompt = buildCartaPrompt(body)

  log.info('sugestao_carta_req', { userId: user.id, momentoTipo: body.momentoTipo })

  const msg = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 600,
    system: SYSTEM_CARTA,
    messages: [{ role: 'user', content: prompt }],
  })

  const sugestao = msg.content
    .filter((b) => b.type === 'text')
    .map((b) => (b as { type: 'text'; text: string }).text)
    .join('')
    .trim()

  return jsonOk({ sugestao })
})
