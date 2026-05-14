import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/schema'

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session) return NextResponse.json({ authenticated: false }, { status: 401 })

  await connectDB()
  const user = await User.findOne({ email: session.email }).select('email slugs createdAt').lean()
  if (!user) return NextResponse.json({ authenticated: false }, { status: 401 })

  return NextResponse.json({ authenticated: true, email: (user as any).email, slugs: (user as any).slugs })
}
