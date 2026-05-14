import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/schema'
import { signToken, COOKIE } from '@/lib/auth'
import { rateLimit } from '@/lib/rateLimit'
import { logger } from '@/lib/logger'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  // Rate limit: 10 tentativas por IP a cada 15 minutos
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const rl = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Muitas tentativas. Tente novamente em alguns minutos.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil((rl.resetAt - Date.now()) / 1000)),
          'X-RateLimit-Remaining': '0',
        },
      }
    )
  }

  try {
    await connectDB()
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'email e password obrigatórios' }, { status: 400 })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    // Mensagem genérica para não revelar se e-mail existe
    if (!user) {
      return NextResponse.json({ error: 'Credenciais inválidas' }, { status: 401 })
    }

    // Suporta hash bcrypt (novo) e SHA-256 legacy (migração gradual)
    let passwordValid = false
    if (user.passwordHash.startsWith('$2')) {
      passwordValid = await bcrypt.compare(password, user.passwordHash)
    } else {
      // Legacy SHA-256 — migrar na próxima oportunidade
      const enc = new TextEncoder()
      const hashBuffer = await crypto.subtle.digest('SHA-256', enc.encode(password + email.toLowerCase()))
      const sha256hash = Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('')
      if (sha256hash === user.passwordHash) {
        // Migrar para bcrypt silenciosamente
        const newHash = await bcrypt.hash(password, 12)
        await User.updateOne({ _id: user._id }, { $set: { passwordHash: newHash } })
        passwordValid = true
      }
    }

    if (!passwordValid) {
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
