import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/schema'
import { signToken, COOKIE } from '@/lib/auth'
import { rateLimit } from '@/lib/rateLimit'
import { logger } from '@/lib/logger'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  // Rate limit: 5 cadastros por IP a cada hora
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const rl = rateLimit(`register:${ip}`, 5, 60 * 60 * 1000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Limite de cadastros atingido. Tente novamente em 1 hora.' },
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
    if (password.length < 8) {
      return NextResponse.json({ error: 'Senha deve ter pelo menos 8 caracteres' }, { status: 400 })
    }

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return NextResponse.json({ error: 'E-mail já cadastrado' }, { status: 409 })
    }

    // bcrypt com cost factor 12 (~250ms) — resistente a brute force
    const passwordHash = await bcrypt.hash(password, 12)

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
