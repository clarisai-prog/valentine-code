import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { env } from '@/lib/env'

// Mantém o token Supabase fresh em todas as navegações.
// Sem este middleware o JWT expira após ~1h e o usuário "perde" a sessão silenciosamente
// (frontend mostra autenticado, server vê null) — bug clássico que confunde dashboard.
//
// O middleware é leve: só faz um getUser() que valida o JWT contra o Auth Server
// e regrava os cookies se o token foi rotacionado. Não introduz I/O de DB.
const CANONICAL_HOST = 'app.espacoamori.com'

export async function middleware(request: NextRequest) {
  const host = request.headers.get('host') ?? ''
  if (process.env.NODE_ENV === 'production' && host.endsWith('.vercel.app')) {
    const url = request.nextUrl.clone()
    url.host = CANONICAL_HOST
    url.protocol = 'https:'
    url.port = ''
    return NextResponse.redirect(url, { status: 301 })
  }

  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    env.SUPABASE_URL,
    env.SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // getUser() valida o JWT — getSession() não. Não trocar.
  const { data: { user } } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname

  // Rotas protegidas: redireciona para login se não autenticado.
  const PROTECTED = ['/criar', '/criar-novo', '/dashboard', '/admin']
  if (!user && PROTECTED.some((p) => path === p || path.startsWith(p + '/'))) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/auth'
    loginUrl.searchParams.set('next', path)
    return NextResponse.redirect(loginUrl)
  }

  // Rotas admin: exige role='admin' além de autenticação.
  // Usa anon key + RLS self-read para verificar role sem expor service_role no Edge.
  if (user && (path === '/admin' || path.startsWith('/admin/'))) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    if (!profile || profile.role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return response
}

export const config = {
  // Roda em tudo exceto assets estáticos e ícones — máximo de cobertura
  // com mínimo custo (não cobre rotas de API porque elas já usam supabaseServer).
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
