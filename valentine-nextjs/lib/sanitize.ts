const UNSAFE_PATTERN = /<[^>]*>|javascript:/gi

/**
 * Remove tags HTML e protocolos perigosos de strings de entrada.
 * Uso: campos de texto livre (senderName, message, etc.)
 */
export function sanitizeText(input: string, maxLen = 500): string {
  return input
    .replace(UNSAFE_PATTERN, '')
    .trim()
    .slice(0, maxLen)
}
