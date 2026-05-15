// Cliente HTTP do browser para chamadas /api/*. Centraliza retry, timeout,
// envelopes de erro e correlação por request_id.

export interface ApiSuccess<T> {
  success: true
  requestId?: string
  data: T
}

export class ApiClientError extends Error {
  readonly isApiClientError = true
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
    readonly details?: unknown,
    readonly requestId?: string,
  ) {
    super(message)
    this.name = 'ApiClientError'
  }
}

interface Options {
  method?: string
  body?: unknown
  signal?: AbortSignal
  timeoutMs?: number
  retries?: number
  headers?: Record<string, string>
}

const DEFAULT_TIMEOUT = 15_000

export async function apiFetch<T = unknown>(path: string, opts: Options = {}): Promise<T> {
  const { method = 'GET', body, timeoutMs = DEFAULT_TIMEOUT, retries = 0, signal, headers = {} } = opts

  const finalHeaders: Record<string, string> = { Accept: 'application/json', ...headers }
  let payload: BodyInit | undefined
  if (body !== undefined) {
    if (body instanceof FormData) {
      payload = body
    } else {
      payload = JSON.stringify(body)
      finalHeaders['Content-Type'] = 'application/json'
    }
  }

  let attempt = 0
  while (true) {
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), timeoutMs)
    // Fim antecipado se chamador abortar.
    const onAbort = () => ctl.abort()
    signal?.addEventListener('abort', onAbort)

    try {
      const res = await fetch(path, {
        method,
        headers: finalHeaders,
        body: payload,
        signal: ctl.signal,
        credentials: 'same-origin',
        cache: 'no-store',
      })
      const requestId = res.headers.get('x-request-id') ?? undefined
      const isJson = res.headers.get('content-type')?.includes('application/json')
      const data: unknown = isJson ? await res.json().catch(() => ({})) : undefined

      if (!res.ok) {
        const e = data as { error?: string; code?: string; details?: unknown } | undefined
        // Retry idempotente em 502/503/504 para GETs.
        if (method === 'GET' && [502, 503, 504].includes(res.status) && attempt < retries) {
          attempt++
          await wait(backoff(attempt))
          continue
        }
        throw new ApiClientError(
          res.status,
          e?.error ?? `HTTP ${res.status}`,
          e?.code,
          e?.details,
          requestId,
        )
      }
      return data as T
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') {
        throw new ApiClientError(0, 'Tempo de requisição esgotado', 'TIMEOUT')
      }
      if (err instanceof ApiClientError) throw err
      // Rede caiu — retry se possível.
      if (method === 'GET' && attempt < retries) {
        attempt++
        await wait(backoff(attempt))
        continue
      }
      throw new ApiClientError(0, 'Falha de rede', 'NETWORK')
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
    }
  }
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function backoff(attempt: number) {
  return Math.min(1500, 200 * 2 ** (attempt - 1)) + Math.random() * 100
}
