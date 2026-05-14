import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Project, Analytics, Acceptance, LovedSong, QuizResponse } from '@/lib/schema'
import { logger } from '@/lib/logger'

// GET /api/dashboard?slugs=slug1,slug2,...
// Retorna sumário de múltiplos projetos (para o dashboard do criador)
export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const raw = req.nextUrl.searchParams.get('slugs') ?? ''
    const slugs = raw.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 50)

    if (!slugs.length) {
      return NextResponse.json({ error: 'slugs obrigatório' }, { status: 400 })
    }

    const [projects, analyticsAll, acceptances, lovedAll, quizAll] = await Promise.all([
      Project.find({ slug: { $in: slugs } }).select('slug senderName recipientName theme createdAt sections media').lean(),
      Analytics.find({ slug: { $in: slugs } }).lean(),
      Acceptance.find({ slug: { $in: slugs }, answer: 'yes' }).lean(),
      LovedSong.find({ slug: { $in: slugs } }).lean(),
      QuizResponse.find({ slug: { $in: slugs } }).lean(),
    ])

    const bySlug = Object.fromEntries(slugs.map((s) => [s, {
      project: projects.find((p: any) => p.slug === s) ?? null,
      analytics: analyticsAll.find((a: any) => a.slug === s) ?? null,
      accepted: acceptances.some((a: any) => a.slug === s),
      lovedSongsCount: lovedAll.filter((l: any) => l.slug === s).length,
      quizResponsesCount: quizAll.filter((q: any) => q.slug === s).length,
    }]))

    return NextResponse.json({ success: true, data: bySlug })
  } catch (err: any) {
    logger.error('dashboard', 'Erro ao buscar', err.message)
    return NextResponse.json({ error: 'Erro interno', details: err.message }, { status: 500 })
  }
}
