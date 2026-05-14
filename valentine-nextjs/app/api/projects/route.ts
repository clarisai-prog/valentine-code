import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Project } from '@/lib/schema'
import { generateSlug } from '@/lib/slug'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const { senderName, recipientName, theme, sections, media } = body

    if (!senderName || !recipientName) {
      return NextResponse.json(
        { error: 'senderName e recipientName são obrigatórios' },
        { status: 400 }
      )
    }

    const slug = generateSlug(senderName, recipientName)

    const project = await Project.create({
      slug,
      senderName,
      recipientName,
      theme: theme || 'rose',
      sections: sections || [],
      media: media || { photos: [], songs: [] },
    })

    return NextResponse.json(
      { success: true, slug: project.slug, project },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('[POST /api/projects]', error)
    return NextResponse.json(
      { error: 'Erro ao criar projeto', details: error.message },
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

    const project = await Project.findOne({ slug }).lean()

    if (!project) {
      return NextResponse.json(
        { error: 'Projeto não encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, project })
  } catch (error: any) {
    console.error('[GET /api/projects]', error)
    return NextResponse.json(
      { error: 'Erro ao buscar projeto', details: error.message },
      { status: 500 }
    )
  }
}
