import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { ApiError, errors } from './errors'
import { logger, type Logger } from './logger'
import { getClientIp } from './http'

export interface ApiContext<P = unknown> {
  params: P
  requestId: string
  ip: string
  log: Logger
}

type Handler<P = unknown> = (req: NextRequest, ctx: ApiContext<P>) => Promise<Response>

// Wrapper único para todas as rotas de API.
//
// Garantias entregues aqui:
//   1. request_id em todo log e header de resposta (trace correlation)
//   2. mapeamento ApiError/ZodError → status HTTP estável
//   3. captura de erros não tratados sem vazar stack para o cliente
//   4. registro estruturado de latência e contexto da rota
export function withApi<P = unknown>(name: string, handler: Handler<P>) {
  return async (
    req: NextRequest,
    routeCtx: { params: Promise<P> },
  ): Promise<Response> => {
    const requestId = req.headers.get('x-request-id') ?? crypto.randomUUID()
    const ip = getClientIp(req)
    // Hash SHA-256 do IP para logs — evita armazenar dado pessoal em claro (LGPD Art. 5º).
    const ipHash = await crypto.subtle
      .digest('SHA-256', new TextEncoder().encode(ip))
      .then((b) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 16))
      .catch(() => 'unknown')
    const log = logger.child({
      route: name,
      requestId,
      method: req.method,
      path: new URL(req.url).pathname,
      ipHash,
    })
    const start = Date.now()
    try {
      // Em rotas sem params (raiz da API), Next ainda injeta `params: Promise<{}>`.
      const params = routeCtx?.params ? await routeCtx.params : ({} as P)
      const res = await handler(req, { params, requestId, ip, log })
      res.headers.set('x-request-id', requestId)
      log.info('ok', { status: res.status, latencyMs: Date.now() - start })
      return res
    } catch (err) {
      const apiErr = toApiError(err)
      const latencyMs = Date.now() - start
      if (apiErr.status >= 500) {
        log.error('unhandled', { code: apiErr.code, latencyMs, err: serializeError(err) })
      } else {
        log.warn('api_error', { code: apiErr.code, status: apiErr.status, msg: apiErr.message, latencyMs })
      }
      const headers: Record<string, string> = { 'x-request-id': requestId }
      if (apiErr.code === 'RATE_LIMIT' && apiErr.details && typeof apiErr.details === 'object') {
        const d = apiErr.details as { resetSec?: number }
        if (d.resetSec) headers['Retry-After'] = String(d.resetSec)
      }
      return NextResponse.json(
        {
          error: apiErr.message,
          code: apiErr.code,
          details: apiErr.details,
          requestId,
        },
        { status: apiErr.status, headers },
      )
    }
  }
}

function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err
  if (err instanceof ZodError) {
    return errors.validation(err.flatten().fieldErrors)
  }
  if (err instanceof SyntaxError) {
    return errors.badRequest('Corpo JSON inválido')
  }
  // Erros de serviços externos (Mercado Pago, etc.)
  if (err instanceof Error && 'isUpstreamError' in err) {
    const status = (err as { status?: number }).status
    if (status === 401 || status === 403) {
      return errors.notImplemented(
        'Mercado Pago rejeitou a credencial (token inválido ou expirado). ' +
        'Acesse https://www.mercadopago.com.br/developers/panel/credentials, gere um novo Access Token de PRODUÇÃO (APP_USR-...) e atualize na Vercel.',
      )
    }
    return errors.upstream(err.message)
  }
  // Preserva mensagem de erros de configuração (env) para facilitar diagnóstico.
  if (err instanceof Error) {
    return errors.internal(err.message)
  }
  return errors.internal()
}

function serializeError(err: unknown) {
  if (err instanceof Error) return { name: err.name, message: err.message, stack: err.stack }
  return { value: err }
}

export function jsonOk(data: Record<string, unknown> = {}, init: ResponseInit = {}) {
  return NextResponse.json({ success: true, ...data }, init)
}
