import type { Metadata, Viewport } from 'next'
import { Geist, Poppins, Playfair_Display, Dancing_Script, Inter_Tight } from 'next/font/google'
import { Suspense } from 'react'
import './globals.css'
import NavBar from '@/components/layout/NavBar'
import CookieBanner from '@/components/layout/CookieBanner'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
})

const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
})

const dancingScript = Dancing_Script({
  variable: '--font-dancing',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const interTight = Inter_Tight({
  variable: '--font-inter-tight',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Espaço AmOri — Presentes digitais personalizados', template: '%s | Espaço AmOri' },
  description:
    'Crie um presente digital único para quem você ama: carta, fotos, músicas, jogo e muito mais. Guiado pelo Ori.',
  applicationName: 'Espaço AmOri',
  openGraph: { siteName: 'Espaço AmOri', type: 'website', locale: 'pt_BR' },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false, email: false, address: false },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#0D0510',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${poppins.variable} ${playfair.variable} ${dancingScript.variable} ${interTight.variable} antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-pink-500 focus:text-white focus:px-4 focus:py-2 focus:rounded"
        >
          Pular para conteúdo
        </a>
        <Suspense fallback={null}>
          <NavBar />
        </Suspense>
        <div id="main" className="pt-16">{children}</div>
        <CookieBanner />
      </body>
    </html>
  )
}
