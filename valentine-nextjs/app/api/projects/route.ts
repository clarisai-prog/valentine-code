import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { connectDB } from '@/lib/mongodb'
import { Project } from '@/lib/schema'
import { generateSlug, generateFreshSlug } from '@/lib/slug'
import { CreateProjectSchema } from '@/lib/projectSchema'
import { rateLimit } from '@/lib/rateLimit'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  // Rate limit: 10 projetos por IP por hora — evita flood no MongoDB
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const rl = rateLimit(`project:${ip}`, 10, 60 * 60 * 1000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Limite de criação atingido. Tente novamente em 1 hora.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
    )
  }

  try {
    await connectDB()

    // Validação Zod — rejeita payload malformado antes de tocar o DB
    const parsed = CreateProjectSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      )
    }

    const { senderName, recipientName, theme, sections, media } = parsed.data

    let project = null
    let attempts = 0
    while (attempts < 3) {
      try {
        const slug = attempts === 0
          ? generateSlug(senderName, recipientName)
          : generateFreshSlug(senderName, recipientName)

        project = await Project.create({ slug, senderName, recipientName, theme, sections, media })
        break
      } catch (err: any) {
        if (err.code === 11000) { attempts++; continue }
        throw err
      }
    }

    if (!project) {
      return NextResponse.json(
        { error: 'Não foi possível gerar slug único. Tente novamente.' },
        { status: 409 }
      )
    }

    logger.info('projects', `POST criado: ${project.slug}`)
    return NextResponse.json({ success: true, slug: project.slug, project }, { status: 201 })
  } catch (error: any) {
    logger.error('projects', 'Erro no POST', error.message)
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
      return NextResponse.json({ error: 'Parâmetro slug é obrigatório' }, { status: 400 })
    }

    const project = await Project.findOne({ slug }).lean()
    if (!project) {
      return NextResponse.json({ error: 'Projeto não encontrado' }, { status: 404 })
    }

    return NextResponse.json({ success: true, project })
  } catch (error: any) {
    logger.error('projects', 'Erro no GET', error.message)
    return NextResponse.json(
      { error: 'Erro ao buscar projeto', details: error.message },
      { status: 500 }
    )
  }
}
