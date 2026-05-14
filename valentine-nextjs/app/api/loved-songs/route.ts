import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { LovedSong } from '@/lib/schema'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const { slug, songIndex, songTitle } = await req.json()

    if (!slug || songIndex === undefined || !songTitle) {
      return NextResponse.json(
        { error: 'slug, songIndex e songTitle são obrigatórios' },
        { status: 400 }
      )
    }

    const loved = await LovedSong.create({
      slug,
      songIndex: Number(songIndex),
      songTitle: String(songTitle).slice(0, 200),
      lovedAt: new Date(),
    })

    logger.info('loved-songs', `♥ ${slug} amou: ${songTitle}`)
    return NextResponse.json({ success: true, loved }, { status: 201 })
  } catch (error: any) {
    logger.error('loved-songs', 'Erro ao registrar', error.message)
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
    const songs = await LovedSong.find({ slug }).sort({ lovedAt: -1 }).lean()
    return NextResponse.json({ success: true, songs })
  } catch (error: any) {
    logger.error('loved-songs', 'Erro ao buscar', error.message)
    return NextResponse.json(
      { error: 'Erro ao buscar', details: error.message },
      { status: 500 }
    )
  }
}
