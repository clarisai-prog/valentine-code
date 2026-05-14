import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Acceptance } from '@/lib/schema'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const { slug, answer, message } = body

    if (!slug || !answer) {
      return NextResponse.json(
        { error: 'slug e answer são obrigatórios' },
        { status: 400 }
      )
    }

    if (!['yes', 'no'].includes(answer)) {
      return NextResponse.json(
        { error: 'answer deve ser "yes" ou "no"' },
        { status: 400 }
      )
    }

    // Impede resposta duplicada (um slug só pode ter uma resposta definitiva)
    const existing = await Acceptance.findOne({ slug, answer: 'yes' })
    if (existing) {
      return NextResponse.json(
        { error: 'Este projeto já foi respondido', acceptance: existing },
        { status: 409 }
      )
    }

    const acceptance = await Acceptance.create({
      slug,
      answer,
      message: message?.trim() || '',
      answeredAt: new Date(),
    })

    return NextResponse.json({ success: true, acceptance }, { status: 201 })
  } catch (error: any) {
    console.error('[POST /api/acceptance]', error)
    return NextResponse.json(
      { error: 'Erro ao registrar resposta', details: error.message },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const slug = req.nextUrl.searchParams.get('slug')
    if (!slug) {
      return NextResponse.json({ error: 'slug é obrigatório' }, { status: 400 })
    }
    const acceptance = await Acceptance.findOne({ slug }).sort({ answeredAt: -1 }).lean()
    return NextResponse.json({ success: true, acceptance: acceptance || null })
  } catch (error: any) {
    console.error('[GET /api/acceptance]', error)
    return NextResponse.json(
      { error: 'Erro ao buscar resposta', details: error.message },
      { status: 500 }
    )
  }
}
