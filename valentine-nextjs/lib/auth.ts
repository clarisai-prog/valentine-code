import { SignJWT, jwtVerify, type JWTPayload } from 'jose'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

// Garante que JWT_SECRET está definido em produção — falha rápido no boot
function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        '[Auth] JWT_SECRET não definido. Configure a variável de ambiente antes do deploy.'
      )
    }
    // Dev: usa segredo fraco com aviso visível
    console.warn('[Auth] ⚠️  JWT_SECRET não definido — usando segredo de desenvolvimento. NÃO use em produção.')
    return new TextEncoder().encode('valentine_dev_secret_ONLY_FOR_LOCAL_DEV')
  }
  if (secret.length < 32) {
    throw new Error('[Auth] JWT_SECRET deve ter pelo menos 32 caracteres.')
  }
  return new TextEncoder().encode(secret)
}

const COOKIE = 'valentine_token'
const EXPIRES_IN = '30d'

export interface AuthPayload extends JWTPayload {
  email: string
  slugs: string[]
}

export async function signToken(payload: Omit<AuthPayload, keyof JWTPayload>): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(EXPIRES_IN)
    .sign(getSecret())
}

export async function verifyToken(token: string): Promise<AuthPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return payload as AuthPayload
  } catch {
    return null
  }
}

export async function getSession(): Promise<AuthPayload | null> {
  const store = await cookies()
  const token = store.get(COOKIE)?.value
  if (!token) return null
  return verifyToken(token)
}

export async function getSessionFromRequest(req: NextRequest): Promise<AuthPayload | null> {
  const token =
    req.cookies.get(COOKIE)?.value ??
    req.headers.get('Authorization')?.replace('Bearer ', '')
  if (!token) return null
  return verifyToken(token)
}

export { COOKIE }
