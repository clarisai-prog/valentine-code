import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import Link from 'next/link'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Valentine 💌',
  description: 'Crie experiências românticas personalizadas e compartilhe com quem você ama.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {/* Navbar */}
        <nav className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-4 bg-black/20 backdrop-blur-md border-b border-white/5">
          <Link href="/" className="text-pink-300 font-bold text-lg tracking-tight">
            💌 Valentine
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-white/50 hover:text-white text-sm transition">
              📊 Dashboard
            </Link>
            <Link
              href="/create"
              className="bg-pink-500 hover:bg-pink-600 text-white text-sm px-4 py-1.5 rounded-full transition"
            >
              + Criar
            </Link>
          </div>
        </nav>
        <div className="pt-16">{children}</div>
      </body>
    </html>
  )
}
