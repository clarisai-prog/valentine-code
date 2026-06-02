/**
 * Cliente server-side da YouTube Data API v3 (search.list).
 *
 * Só DADOS — nunca embute player. O playback na experiência é deep-link
 * (Cenário 1 🟢 do guia de direito autoral). A API key fica em env no servidor
 * (lib/env.ts: YOUTUBE_API_KEY) e nunca chega ao client.
 *
 * Custo de cota: search.list = 100 unidades/chamada; padrão 10k/dia ≈ 100
 * buscas/dia. Por isso a route por cima disto faz cache + rate limit.
 */
import { errors } from '@/lib/errors'
import { cleanTitle } from './cleanTitle'

export interface YoutubeTrack {
  youtube_id: string
  titulo: string
  artista: string
  thumb_url: string
}

interface YoutubeSearchItem {
  id?: { videoId?: string }
  snippet?: {
    title?: string
    channelTitle?: string
    thumbnails?: Record<string, { url?: string } | undefined>
  }
}

const ENDPOINT = 'https://www.googleapis.com/youtube/v3/search'

/**
 * Busca músicas no YouTube e devolve as faixas já padronizadas.
 * Lança ApiError (upstream/rateLimit) em falha — a route mapeia p/ HTTP.
 */
export async function searchYoutubeMusic(
  query: string,
  apiKey: string,
  maxResults = 6,
): Promise<YoutubeTrack[]> {
  const url = new URL(ENDPOINT)
  url.searchParams.set('part', 'snippet')
  url.searchParams.set('q', query)
  url.searchParams.set('type', 'video')
  url.searchParams.set('videoCategoryId', '10') // 10 = Música
  url.searchParams.set('maxResults', String(maxResults))
  url.searchParams.set('safeSearch', 'moderate')
  url.searchParams.set('key', apiKey)

  let res: Response
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(8000) })
  } catch {
    throw errors.upstream('YouTube não respondeu a tempo. Tente novamente.')
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as
      | { error?: { code?: number; message?: string; errors?: { reason?: string; message?: string }[] } }
      | null
    const reason = body?.error?.errors?.[0]?.reason ?? ''
    const message = body?.error?.message ?? ''
    // Log server-side com o motivo cru — diagnóstico (nunca vaza pro client).
    console.error('[youtube:search] upstream falhou', { status: res.status, reason, message })

    // Cota estourada → 429 (cliente tenta depois ou cai no fallback "colar link").
    if (res.status === 403 && /quota|dailyLimit|rateLimit/i.test(reason)) {
      throw errors.rateLimit(3600, 'Busca de músicas temporariamente indisponível (cota). Cole o link da música.')
    }

    // Problema de CONFIGURAÇÃO da chave (restrição de referer/IP, API não
    // habilitada, chave inválida). Não é culpa do usuário: qualquer 403 não-cota,
    // ou motivo/mensagem que casem com esses padrões, vira "busca indisponível"
    // (mesma UX do caso sem chave) em vez de um 502 cru.
    const configProblem =
      res.status === 403 ||
      /referer|referrer|blocked|accessNotConfigured|ipRefererBlocked|keyInvalid|api key not valid|forbidden/i.test(
        `${reason} ${message}`,
      )
    if (configProblem) {
      throw errors.notImplemented('Busca de músicas indisponível no momento. Cole o link da música.')
    }

    // Resto → erro genérico de serviço externo (502).
    throw errors.upstream(message || `YouTube respondeu ${res.status}`)
  }

  const data = (await res.json().catch(() => ({}))) as { items?: YoutubeSearchItem[] }
  const items = Array.isArray(data.items) ? data.items : []

  return items
    .map((item): YoutubeTrack | null => {
      const id = item.id?.videoId
      if (!id) return null
      const snippet = item.snippet ?? {}
      const thumbs = snippet.thumbnails ?? {}
      const thumb = thumbs.medium?.url || thumbs.high?.url || thumbs.default?.url || ''
      const { titulo, artista } = cleanTitle(snippet.title ?? '', snippet.channelTitle ?? '')
      return { youtube_id: id, titulo: titulo || (snippet.title ?? ''), artista, thumb_url: thumb }
    })
    .filter((t): t is YoutubeTrack => t !== null)
}
