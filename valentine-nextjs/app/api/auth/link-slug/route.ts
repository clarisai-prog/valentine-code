import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromRequest, signToken, COOKIE } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/schema'
import { logger } from '@/lib/logger'

// POST /api/auth/link-slug — vincula um slug criado ao usuário autenticado
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

    await connectDB()
    const { slug } = await req.json()
    if (!slug) return NextResponse.json({ error: 'slug obrigatório' }, { status: 400 })

    const user = await User.findOneAndUpdate(
      { email: session.email },
      { $addToSet: { slugs: slug } },
      { new: true }
    )
    if (!user) return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })

    // Renovar token com slugs atualizados
    const token = await signToken({ email: user.email, slugs: user.slugs })
    const res = NextResponse.json({ success: true, slugs: user.slugs })
    res.cookies.set(COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    })
    logger.info('auth', `Slug vinculado: ${slug} → ${user.email}`)
    return res
  } catch (err: any) {
    logger.error('auth', 'Erro ao vincular slug', err.message)
    return NextResponse.json({ error: 'Erro interno', details: err.message }, { status: 500 })
  }
}
