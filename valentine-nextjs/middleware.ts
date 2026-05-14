import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'

/**
 * Middleware de proteção de rotas — roda no Edge Runtime do Next.js.
 * /dashboard e /dashboard/* exigem token JWT válido no cookie.
 * Redireciona para /auth se não autenticado.
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Rotas protegidas
  if (pathname.startsWith('/dashboard')) {
    const token = req.cookies.get('valentine_token')?.value

    if (!token) {
      const url = req.nextUrl.clone()
      url.pathname = '/auth'
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }

    const session = await verifyToken(token)
    if (!session) {
      const url = req.nextUrl.clone()
      url.pathname = '/auth'
      url.searchParams.set('next', pathname)
      // Limpa cookie inválido
      const res = NextResponse.redirect(url)
      res.cookies.set('valentine_token', '', { maxAge: 0, path: '/' })
      return res
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
  ],
}
