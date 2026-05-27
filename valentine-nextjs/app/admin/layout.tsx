import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth/auth'
import AdminNav from '@/components/admin/AdminNav'

export const metadata: Metadata = { title: 'Admin — Valentine' }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  try {
    await requireAdmin()
  } catch {
    redirect('/')
  }

  return (
    <div className="flex min-h-screen bg-gray-950 text-white">
      <AdminNav />
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  )
}
