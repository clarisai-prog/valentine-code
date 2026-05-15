// Whitelist de caminhos internos para evitar open redirect via `?next=`.
// Recusa qualquer URL absoluta (http/https/protocolo-relativo) e protocolos esotéricos.
export function safeNextPath(raw: string | null | undefined, fallback = '/dashboard'): string {
  if (!raw) return fallback
  const trimmed = raw.trim()
  if (!trimmed.startsWith('/')) return fallback
  if (trimmed.startsWith('//')) return fallback
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return fallback
  if (trimmed.includes('\\')) return fallback
  return trimmed
}
