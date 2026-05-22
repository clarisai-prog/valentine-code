import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase/server'

export const runtime = 'nodejs'

// Processa callbacks do Supabase Auth:
//   - Confirmação de e-mail após cadastro (type=signup)
//   - Redefinição de senha (type=recovery)
// O Supabase envia um ?code= (PKCE) que precisa ser trocado por sessão aqui.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'
  const type = searchParams.get('type')
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? new URL(request.url).origin

  if (code) {
    const supabase = await supabaseServer()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      if (type === 'recovery') {
        return NextResponse.redirect(`${baseUrl}/auth/redefinir-senha`)
      }
      return NextResponse.redirect(`${baseUrl}${next}`)
    }
  }

  return NextResponse.redirect(`${baseUrl}/auth?erro=link-expirado`)
}
