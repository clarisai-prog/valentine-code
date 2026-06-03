import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { errors } from '@/lib/errors'
import { env } from '@/lib/env'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { perfilParaPrompt } from '@/lib/presente/perfilCasal'

const Schema = z.object({
  presente_id: z.string().uuid(),
  tipo: z.enum(['abertura', 'final']).default('abertura'),
})

// Gera sugestão de carta usando Ollama Cloud
export const POST = withApi('wizard:sugestao-carta', async (req: NextRequest) => {
  const user = await requireUser()
  enforceRateLimit(`wizard:sugestao-carta:${user.id}`, 5, 60 * 1000)
  const body = Schema.parse(await req.json())

  const presente = await getPresenteById(body.presente_id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const fallback = body.tipo === 'final'
    ? `${presente.nome_criador}, obrigado(a) por cada momento ao lado de ${presente.nome_destinatario}. Que esse universo que construímos juntos seja sempre o lar que vocês merecem. Com todo o meu amor.`
    : `${presente.nome_destinatario}, preparei este universo pensando em cada detalhe da nossa história. Cada memória aqui é uma prova do quanto você significa pra mim. Com carinho, ${presente.nome_criador}.`

  const apiKey = process.env.OLLAMA_API_KEY
  if (!apiKey) return jsonOk({ sugestao: fallback })

  const textos = (presente.textos_abertos as Record<string, unknown>) ?? {}
  const universo = (presente.config_universo as Record<string, unknown>) ?? {}
  // como_conheceram: canônico = coluna flat; jsonb é fallback (legado v1).
  // Antes lia só o jsonb → vinha vazio em presentes do wizard (que grava flat).
  const comoConheceram = presente.como_conheceram ?? textos.como_conheceram ?? ''

  const contexto = [
    `Criador: ${presente.nome_criador}`,
    `Destinatário: ${presente.nome_destinatario}`,
    presente.marco_zero_data ? `Juntos desde: ${presente.marco_zero_data}` : null,
    universo.universo_principal ? `Universo: ${universo.universo_principal}` : null,
    comoConheceram ? `Como se conheceram: ${comoConheceram}` : null,
    textos.momento_marcante ? `Momento marcante: ${textos.momento_marcante}` : null,
    textos.ama_na_pessoa ? `O que ama na pessoa: ${textos.ama_na_pessoa}` : null,
    ...perfilParaPrompt(presente.metadados_casal),
  ].filter(Boolean).join('\n')

  const prompt = body.tipo === 'final'
    ? `Você é Ori, um personagem que ajuda a criar experiências emocionais para casais. Escreva uma carta de encerramento emocionante (máximo 400 palavras) em português brasileiro, com tom íntimo e poético. A carta é do criador para o destinatário, como fechamento de uma experiência especial. Contexto:\n${contexto}\n\nEscreva apenas o texto da carta, sem título nem assinatura.`
    : `Você é Ori, um personagem que ajuda a criar experiências emocionais para casais. Escreva uma carta de abertura emocionante (máximo 400 palavras) em português brasileiro, com tom íntimo e poético. A carta é do criador para o destinatário, será lida no início da experiência. Contexto:\n${contexto}\n\nEscreva apenas o texto da carta, sem título nem assinatura.`

  const model = process.env.OLLAMA_MODEL ?? 'gemma3:27b'

  try {
    const res = await fetch(env.OLLAMA_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], stream: false }),
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) return jsonOk({ sugestao: fallback })
    const data = await res.json()
    return jsonOk({ sugestao: (data.message?.content as string | undefined)?.trim() || fallback })
  } catch {
    return jsonOk({ sugestao: fallback })
  }
})
