import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Analytics } from '@/lib/schema'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const { slug, event, data } = body

    if (!slug || !event) {
      return NextResponse.json(
        { error: 'slug e event são obrigatórios' },
        { status: 400 }
      )
    }

    const validEvents = ['opened', 'progress', 'completed']
    if (!validEvents.includes(event)) {
      return NextResponse.json(
        { error: `Evento inválido. Use: ${validEvents.join(', ')}` },
        { status: 400 }
      )
    }

    let update: Record<string, any> = {}
    switch (event) {
      case 'opened':
        update = { openedAt: new Date() }
        break
      case 'progress':
        update = {
          currentStep: data?.step ?? null,
          harmonyPercent: typeof data?.percent === 'number' ? data.percent : undefined,
        }
        break
      case 'completed':
        update = {
          completedAt: new Date(),
          timeSpentSeconds: typeof data?.timeSpent === 'number' ? data.timeSpent : undefined,
        }
        break
    }

    await Analytics.findOneAndUpdate(
      { slug },
      { $set: update },
      { upsert: true, new: true }
    )

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('[POST /api/analytics]', error)
    return NextResponse.json(
      { error: 'Erro ao registrar analytics', details: error.message },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const slug = req.nextUrl.searchParams.get('slug')

    if (!slug) {
      return NextResponse.json(
        { error: 'Parâmetro slug é obrigatório' },
        { status: 400 }
      )
    }

    const analytics = await Analytics.findOne({ slug }).lean()
    return NextResponse.json({ success: true, analytics: analytics || null })
  } catch (error: any) {
    console.error('[GET /api/analytics]', error)
    return NextResponse.json(
      { error: 'Erro ao buscar analytics', details: error.message },
      { status: 500 }
    )
  }
}
