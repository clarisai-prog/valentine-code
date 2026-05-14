import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { QuizResponse } from '@/lib/schema'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const { slug, questionId, emoji, label } = await req.json()

    if (!slug || !questionId) {
      return NextResponse.json(
        { error: 'slug e questionId são obrigatórios' },
        { status: 400 }
      )
    }

    const response = await QuizResponse.create({
      slug,
      questionId: String(questionId).slice(0, 100),
      emoji: String(emoji || '').slice(0, 10),
      label: String(label || '').slice(0, 200),
      answeredAt: new Date(),
    })

    logger.info('quiz-responses', `📝 ${slug} respondeu q:${questionId}`)
    return NextResponse.json({ success: true, response }, { status: 201 })
  } catch (error: any) {
    logger.error('quiz-responses', 'Erro ao registrar', error.message)
    return NextResponse.json(
      { error: 'Erro ao registrar', details: error.message },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const slug = req.nextUrl.searchParams.get('slug')
    if (!slug) return NextResponse.json({ error: 'slug obrigatório' }, { status: 400 })
    const responses = await QuizResponse.find({ slug }).sort({ answeredAt: 1 }).lean()
    return NextResponse.json({ success: true, responses })
  } catch (error: any) {
    logger.error('quiz-responses', 'Erro ao buscar', error.message)
    return NextResponse.json(
      { error: 'Erro ao buscar', details: error.message },
      { status: 500 }
    )
  }
}
