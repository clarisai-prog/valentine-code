import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth/auth'
import AdminNav from '@/components/admin/AdminNav'
import { AdminToastContainer } from '@/components/admin/ui/AdminToast'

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
      <main className="flex-1 p-4 md:p-8 pt-16 md:pt-8 overflow-auto">{children}</main>
      <AdminToastContainer />
    </div>
  )
}
