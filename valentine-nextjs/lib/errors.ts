// Hierarquia única de erros de API. Carregam código curto e status HTTP estável,
// para o cliente conseguir tratar sem parser de mensagens.

export type ErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMIT'
  | 'CONFLICT'
  | 'BAD_REQUEST'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA'
  | 'UPSTREAM_ERROR'
  | 'NOT_IMPLEMENTED'
  | 'GONE'
  | 'INTERNAL'

export class ApiError extends Error {
  readonly isApiError = true
  constructor(
    readonly code: ErrorCode,
    readonly status: number,
    message: string,
    readonly details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export const errors = {
  unauthenticated: (msg = 'Não autenticado') => new ApiError('UNAUTHENTICATED', 401, msg),
  forbidden: (msg = 'Não autorizado') => new ApiError('FORBIDDEN', 403, msg),
  notFound: (msg = 'Recurso não encontrado') => new ApiError('NOT_FOUND', 404, msg),
  validation: (details: unknown, msg = 'Dados inválidos') =>
    new ApiError('VALIDATION_ERROR', 422, msg, details),
  rateLimit: (resetSec: number, msg = 'Muitas requisições. Tente novamente em instantes.') =>
    new ApiError('RATE_LIMIT', 429, msg, { resetSec }),
  conflict: (msg: string) => new ApiError('CONFLICT', 409, msg),
  badRequest: (msg: string) => new ApiError('BAD_REQUEST', 400, msg),
  payloadTooLarge: (msg = 'Arquivo excede o limite permitido') =>
    new ApiError('PAYLOAD_TOO_LARGE', 413, msg),
  unsupportedMedia: (msg = 'Tipo de arquivo não permitido') =>
    new ApiError('UNSUPPORTED_MEDIA', 415, msg),
  upstream: (msg = 'Falha em serviço externo', details?: unknown) =>
    new ApiError('UPSTREAM_ERROR', 502, msg, details),
  notImplemented: (msg = 'Não implementado') => new ApiError('NOT_IMPLEMENTED', 501, msg),
  gone: (msg = 'Recurso descontinuado') => new ApiError('GONE', 410, msg),
  internal: (msg = 'Erro interno') => new ApiError('INTERNAL', 500, msg),
} as const
