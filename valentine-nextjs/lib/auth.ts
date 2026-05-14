import { SignJWT, jwtVerify, type JWTPayload } from 'jose'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'valentine_dev_secret_change_in_production'
)

const COOKIE = 'valentine_token'
const EXPIRES_IN = '30d'

export interface AuthPayload extends JWTPayload {
  email: string
  slugs: string[]
}

// Gera token JWT
export async function signToken(payload: Omit<AuthPayload, keyof JWTPayload>): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(EXPIRES_IN)
    .sign(SECRET)
}

// Verifica e decodifica token
export async function verifyToken(token: string): Promise<AuthPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET)
    return payload as AuthPayload
  } catch {
    return null
  }
}

// Lê token do cookie (Server Component / Route Handler)
export async function getSession(): Promise<AuthPayload | null> {
  const store = await cookies()
  const token = store.get(COOKIE)?.value
  if (!token) return null
  return verifyToken(token)
}

// Lê token do header Authorization (para API routes)
export async function getSessionFromRequest(req: NextRequest): Promise<AuthPayload | null> {
  const token =
    req.cookies.get(COOKIE)?.value ??
    req.headers.get('Authorization')?.replace('Bearer ', '')
  if (!token) return null
  return verifyToken(token)
}

export { COOKIE }
