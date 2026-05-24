import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export function GET() {
  return NextResponse.json(
    { error: 'Funcionalidade descartada no novo schema. O recurso "quiz de múltiplas perguntas" foi removido.' },
    { status: 410 }
  )
}

export function POST() {
  return NextResponse.json(
    { error: 'Funcionalidade descartada no novo schema. O recurso "quiz de múltiplas perguntas" foi removido.' },
    { status: 410 }
  )
}
