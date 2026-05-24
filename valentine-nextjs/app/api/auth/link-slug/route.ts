import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export function POST() {
  return NextResponse.json(
    { error: 'Funcionalidade removida. No novo schema todo presente é criado com usuario_id preenchido pelo wizard.' },
    { status: 410 }
  )
}
