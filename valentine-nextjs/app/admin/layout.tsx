import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth/auth'
import AdminNav from '@/components/admin/AdminNav'

export const metadata: Metadata = { title: 'Admin — Espaço AmOri' }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  try {
    await requireAdmin()
  } catch {
    redirect('/')
  }

  return (
    <div className="flex min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <AdminNav />
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  )
}
