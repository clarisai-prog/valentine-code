import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function PATCH(req: NextRequest) {
  const body = await req.json()
  const { link_hash, nivel } = body as { link_hash: string; nivel: number }

  if (!link_hash || typeof nivel !== 'number') {
    return NextResponse.json({ error: 'link_hash e nivel obrigatórios' }, { status: 400 })
  }
  if (nivel < 1 || nivel > 3) {
    return NextResponse.json({ error: 'nivel deve ser 1, 2 ou 3' }, { status: 400 })
  }

  const db = supabaseAdmin()

  const { data: presente } = await db
    .from('presentes')
    .select('id, progresso_jogo')
    .eq('link_hash', link_hash)
    .single()

  if (!presente) {
    return NextResponse.json({ error: 'Presente não encontrado' }, { status: 404 })
  }

  // Only advance, never regress
  const progresso_atual = presente.progresso_jogo ?? 0
  if (nivel <= progresso_atual) {
    return NextResponse.json({ progresso: progresso_atual })
  }

  await db
    .from('presentes')
    .update({ progresso_jogo: nivel })
    .eq('id', presente.id)

  return NextResponse.json({ progresso: nivel })
}
