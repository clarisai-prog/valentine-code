import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { getPresenteById } from '@/lib/presenteRepository'
import { errors } from '@/lib/errors'

const Schema = z.object({
  presente_id: z.string().uuid(),
  tipo: z.enum(['abertura', 'final']).default('abertura'),
})

// Gera sugestão de carta usando Ollama Cloud
export const POST = withApi('wizard:sugestao-carta', async (req: NextRequest) => {
  const user = await requireUser()
  const body = Schema.parse(await req.json())

  const presente = await getPresenteById(body.presente_id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const apiKey = process.env.OLLAMA_API_KEY
  if (!apiKey) {
    // Fallback quando não há chave configurada (dev/staging)
    const fallback = body.tipo === 'final'
      ? `${presente.nome_criador}, obrigado(a) por cada momento ao lado de ${presente.nome_destinatario}. Que esse universo que construímos juntos seja sempre o lar que vocês merecem. Com todo o meu amor.`
      : `${presente.nome_destinatario}, preparei este universo pensando em cada detalhe da nossa história. Cada memória aqui é uma prova do quanto você significa pra mim. Com carinho, ${presente.nome_criador}.`
    return jsonOk({ sugestao: fallback })
  }

  const textos = (presente.textos_abertos as Record<string, unknown>) ?? {}
  const universo = (presente.config_universo as Record<string, unknown>) ?? {}

  const contexto = [
    `Criador: ${presente.nome_criador}`,
    `Destinatário: ${presente.nome_destinatario}`,
    presente.marco_zero_data ? `Juntos desde: ${presente.marco_zero_data}` : null,
    universo.universo_principal ? `Universo: ${universo.universo_principal}` : null,
    textos.como_conheceram ? `Como se conheceram: ${textos.como_conheceram}` : null,
    textos.momento_marcante ? `Momento marcante: ${textos.momento_marcante}` : null,
    textos.ama_na_pessoa ? `O que ama na pessoa: ${textos.ama_na_pessoa}` : null,
  ].filter(Boolean).join('\n')

  const prompt = body.tipo === 'final'
    ? `Você é Ori, um personagem que ajuda a criar experiências emocionais para casais. Escreva uma carta de encerramento emocionante (máximo 400 palavras) em português brasileiro, com tom íntimo e poético. A carta é do criador para o destinatário, como fechamento de uma experiência especial. Contexto:\n${contexto}\n\nEscreva apenas o texto da carta, sem título nem assinatura.`
    : `Você é Ori, um personagem que ajuda a criar experiências emocionais para casais. Escreva uma carta de abertura emocionante (máximo 400 palavras) em português brasileiro, com tom íntimo e poético. A carta é do criador para o destinatário, será lida no início da experiência. Contexto:\n${contexto}\n\nEscreva apenas o texto da carta, sem título nem assinatura.`

  const model = process.env.OLLAMA_MODEL ?? 'gemma3:27b'

  const res = await fetch('https://ollama.com/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      stream: false,
    }),
  })

  if (!res.ok) throw errors.upstream('Falha ao gerar sugestão')

  const data = await res.json()
  const sugestao = data.message?.content ?? ''

  return jsonOk({ sugestao })
})
