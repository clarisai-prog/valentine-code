import { NextRequest } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { getCurrentUser } from '@/lib/auth/auth'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export const GET = withApi('auth.me', async (_req: NextRequest, _ctx) => {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
  return NextResponse.json({
    authenticated: true,
    id: user.id,
    email: user.email,
  })
})
