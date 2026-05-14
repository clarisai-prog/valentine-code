import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Analytics } from '@/lib/schema'
import { logger } from '@/lib/logger'

// POST /api/analytics — registra evento de visualização / interação
export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const { slug, event, data } = body

    if (!slug || !event) {
      return NextResponse.json({ error: 'slug e event são obrigatórios' }, { status: 400 })
    }

    const VALID_EVENTS = ['open', 'complete', 'time_spent', 'step_reached']
    if (!VALID_EVENTS.includes(event)) {
      return NextResponse.json({ error: 'Evento inválido' }, { status: 400 })
    }

    const update: Record<string, any> = {}
    if (event === 'open')        update.openedAt = new Date()
    if (event === 'complete')    update.completedAt = new Date()
    if (event === 'time_spent')  update.timeSpentSeconds = Number(data?.seconds ?? 0)
    if (event === 'step_reached') update.currentStep = String(data?.step ?? '')

    await Analytics.findOneAndUpdate(
      { slug },
      { $set: update },
      { upsert: true, new: true }
    )

    logger.info('analytics', `[${event}] ${slug}`)
    return NextResponse.json({ success: true })
  } catch (err: any) {
    logger.error('analytics', 'Erro ao registrar', err.message)
    return NextResponse.json({ error: 'Erro interno', details: err.message }, { status: 500 })
  }
}

// GET /api/analytics?slug=xxx — busca dados de um projeto
export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const slug = req.nextUrl.searchParams.get('slug')
    if (!slug) return NextResponse.json({ error: 'slug obrigatório' }, { status: 400 })

    const [analytics, acceptance, lovedSongs, quizResponses] = await Promise.all([
      Analytics.findOne({ slug }).lean(),
      (await import('@/lib/schema')).Acceptance.findOne({ slug, answer: 'yes' }).lean(),
      (await import('@/lib/schema')).LovedSong.find({ slug }).lean(),
      (await import('@/lib/schema')).QuizResponse.find({ slug }).lean(),
    ])

    return NextResponse.json({
      success: true,
      analytics,
      accepted: !!acceptance,
      lovedSongs,
      quizResponses,
    })
  } catch (err: any) {
    logger.error('analytics', 'Erro ao buscar', err.message)
    return NextResponse.json({ error: 'Erro interno', details: err.message }, { status: 500 })
  }
}
