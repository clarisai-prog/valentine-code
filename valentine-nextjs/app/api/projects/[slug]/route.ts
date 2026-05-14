import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Project } from '@/lib/schema'
import { sanitizeText } from '@/lib/sanitize'
import { logger } from '@/lib/logger'
import { revalidateTag } from 'next/cache'

interface Params {
  params: Promise<{ slug: string }>
}

// PATCH /api/projects/[slug] — atualização parcial
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    await connectDB()
    const { slug } = await params
    const body = await req.json()

    const allowed = ['theme', 'sections', 'media'] as const
    const update: Record<string, any> = {}

    for (const key of allowed) {
      if (key in body) {
        update[key] = body[key]
      }
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: 'Nenhum campo válido para atualizar' }, { status: 400 })
    }

    const project = await Project.findOneAndUpdate(
      { slug },
      { $set: update },
      { new: true, runValidators: true }
    ).lean()

    if (!project) {
      return NextResponse.json({ error: 'Projeto não encontrado' }, { status: 404 })
    }

    // Invalida cache do getProject para esse slug
    revalidateTag('projects')

    logger.info('projects', `PATCH ${slug}`)
    return NextResponse.json({ success: true, project })
  } catch (error: any) {
    logger.error('projects', 'Erro no PATCH', error.message)
    return NextResponse.json(
      { error: 'Erro ao atualizar projeto', details: error.message },
      { status: 500 }
    )
  }
}

// DELETE /api/projects/[slug] — remoção (Sprint 4: só dono autenticado)
export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    await connectDB()
    const { slug } = await params

    const project = await Project.findOneAndDelete({ slug })
    if (!project) {
      return NextResponse.json({ error: 'Projeto não encontrado' }, { status: 404 })
    }

    revalidateTag('projects')
    logger.info('projects', `DELETE ${slug}`)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    logger.error('projects', 'Erro no DELETE', error.message)
    return NextResponse.json(
      { error: 'Erro ao deletar projeto', details: error.message },
      { status: 500 }
    )
  }
}
