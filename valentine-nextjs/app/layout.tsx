import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Valentine — Crie páginas de amor personalizadas',
  description:
    'Crie experiências românticas únicas com fotos, músicas, mensagens e mini-games. Envie pelo WhatsApp.',
  openGraph: {
    title: 'Valentine 💌',
    description: 'Crie experiências românticas únicas e envie pelo WhatsApp.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className="bg-gradient-to-br from-[#1a0a0f] via-[#2d0d1e] to-[#1a0a0f] min-h-screen font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
