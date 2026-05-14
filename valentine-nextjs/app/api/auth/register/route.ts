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
    if (password.length < 8) {
      return NextResponse.json({ error: 'Senha deve ter pelo menos 8 caracteres' }, { status: 400 })
    }

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return NextResponse.json({ error: 'E-mail já cadastrado' }, { status: 409 })
    }

    // Hash com Web Crypto API (disponível no Edge Runtime)
    const enc = new TextEncoder()
    const hashBuffer = await crypto.subtle.digest('SHA-256', enc.encode(password + email.toLowerCase()))
    const passwordHash = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0')).join('')

    const user = await User.create({ email: email.toLowerCase(), passwordHash, slugs: [] })

    const token = await signToken({ email: user.email, slugs: [] })
    const res = NextResponse.json({ success: true, email: user.email }, { status: 201 })
    res.cookies.set(COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    })
    logger.info('auth', `Registro: ${user.email}`)
    return res
  } catch (err: any) {
    logger.error('auth', 'Erro no registro', err.message)
    return NextResponse.json({ error: 'Erro interno', details: err.message }, { status: 500 })
  }
}
