import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function GET(req: NextRequest) {
  const linkHash = req.nextUrl.searchParams.get('link_hash')
  if (!linkHash) {
    return NextResponse.json({ error: 'link_hash obrigatório' }, { status: 400 })
  }

  const db = supabaseAdmin()

  const { data: presente, error } = await db
    .from('presentes')
    .select('id, progresso_jogo, config_universo, metadados_casal, nome_criador, nome_destinatario')
    .eq('link_hash', linkHash)
    .single()

  if (error || !presente) {
    return NextResponse.json({ error: 'Presente não encontrado' }, { status: 404 })
  }

  const config = (presente.config_universo as Record<string, string> | null) ?? {}
  const meta = (presente.metadados_casal as Record<string, string> | null) ?? {}

  return NextResponse.json({
    progresso: presente.progresso_jogo ?? 0,
    universo: config.universo_principal ?? 'historias',
    nome_criador: presente.nome_criador,
    nome_destinatario: presente.nome_destinatario,
    personalizacao: {
      jogo_favorito: meta.jogo_favorito,
    },
  })
}
