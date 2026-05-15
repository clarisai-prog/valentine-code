import type { NextRequest } from 'next/server'

// Extrai IP do cliente preferindo o header da plataforma (Vercel/Cloudflare).
// `x-forwarded-for` pode conter cadeia de proxies: o cliente real é o PRIMEIRO valor.
export function getClientIp(req: NextRequest): string {
  const headers = req.headers
  const vercel = headers.get('x-vercel-forwarded-for')
  if (vercel) return vercel.split(',')[0]!.trim()
  const cf = headers.get('cf-connecting-ip')
  if (cf) return cf.trim()
  const xff = headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0]!.trim()
  const realIp = headers.get('x-real-ip')
  if (realIp) return realIp.trim()
  return 'unknown'
}

export async function readJson<T = unknown>(req: NextRequest, maxBytes = 256 * 1024): Promise<T> {
  // Limita corpo JSON para evitar payload abuse. 256KB cobre todos os casos legítimos
  // do projeto (textos longos + alguns campos). Upload binário usa rota dedicada.
  const contentLength = Number(req.headers.get('content-length') ?? 0)
  if (contentLength > maxBytes) {
    throw new Error(`Payload acima de ${maxBytes} bytes`)
  }
  return req.json() as Promise<T>
}
