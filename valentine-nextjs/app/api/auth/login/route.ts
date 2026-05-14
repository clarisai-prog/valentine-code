import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/schema'
import { signToken, COOKIE } from '@/lib/auth'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'email e password obrigatórios' }, { status: 400 })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return NextResponse.json({ error: 'Credenciais inválidas' }, { status: 401 })
    }

    const enc = new TextEncoder()
    const hashBuffer = await crypto.subtle.digest('SHA-256', enc.encode(password + email.toLowerCase()))
    const passwordHash = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0')).join('')

    if (passwordHash !== user.passwordHash) {
      return NextResponse.json({ error: 'Credenciais inválidas' }, { status: 401 })
    }

    const token = await signToken({ email: user.email, slugs: user.slugs })
    const res = NextResponse.json({ success: true, email: user.email, slugs: user.slugs })
    res.cookies.set(COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    })
    logger.info('auth', `Login: ${user.email}`)
    return res
  } catch (err: any) {
    logger.error('auth', 'Erro no login', err.message)
    return NextResponse.json({ error: 'Erro interno', details: err.message }, { status: 500 })
  }
}
