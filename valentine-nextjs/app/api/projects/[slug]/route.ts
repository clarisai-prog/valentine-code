import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Project } from '@/lib/schema'
import { getSessionFromRequest } from '@/lib/auth'
import { PatchProjectSchema } from '@/lib/projectSchema'
import { logger } from '@/lib/logger'
import { revalidateTag } from 'next/cache'

interface Params {
  params: Promise<{ slug: string }>
}

// PATCH /api/projects/[slug] — atualização parcial (requer autenticação + ownership)
export async function PATCH(req: NextRequest, { params }: Params) {
  // Autenticação obrigatória
  const session = await getSessionFromRequest(req)
  if (!session) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  try {
    await connectDB()
    const { slug } = await params

    // Verificar ownership
    const project = await Project.findOne({ slug })
    if (!project) {
      return NextResponse.json({ error: 'Projeto não encontrado' }, { status: 404 })
    }
    if (project.ownerEmail && project.ownerEmail !== session.email) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    // Validação Zod do payload
    const parsed = PatchProjectSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      )
    }

    const updated = await Project.findOneAndUpdate(
      { slug },
      { $set: parsed.data },
      { new: true, runValidators: true }
    ).lean()

    revalidateTag('projects')
    logger.info('projects', `PATCH ${slug} por ${session.email}`)
    return NextResponse.json({ success: true, project: updated })
  } catch (error: any) {
    logger.error('projects', 'Erro no PATCH', error.message)
    return NextResponse.json(
      { error: 'Erro ao atualizar projeto', details: error.message },
      { status: 500 }
    )
  }
}

// DELETE /api/projects/[slug] — remoção (requer autenticação + ownership)
export async function DELETE(req: NextRequest, { params }: Params) {
  // Autenticação obrigatória
  const session = await getSessionFromRequest(req)
  if (!session) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  try {
    await connectDB()
    const { slug } = await params

    // Verificar ownership — só o dono pode deletar
    const project = await Project.findOne({ slug })
    if (!project) {
      return NextResponse.json({ error: 'Projeto não encontrado' }, { status: 404 })
    }
    if (project.ownerEmail && project.ownerEmail !== session.email) {
      return NextResponse.json({ error: 'Não autorizado — você não é o dono deste projeto' }, { status: 403 })
    }

    await project.deleteOne()
    revalidateTag('projects')
    logger.info('projects', `DELETE ${slug} por ${session.email}`)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    logger.error('projects', 'Erro no DELETE', error.message)
    return NextResponse.json(
      { error: 'Erro ao deletar projeto', details: error.message },
      { status: 500 }
    )
  }
}
