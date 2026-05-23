'use client'

import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-surface-container pt-16 pb-6 px-6 md:px-12">
      <div className="max-w-container mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Logo */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-1 font-display text-2xl font-semibold text-white">
              Espaço AmOri
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-2.5 h-2.5 text-primary -mt-3">
                <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
              </svg>
            </Link>
            <p className="mt-2 font-body text-[13px] text-white/50 max-w-[200px] leading-relaxed">
              Presentes com o universo de quem você ama.
            </p>
          </div>

          {/* Navegação */}
          <div>
            <h4 className="font-body text-[13px] font-semibold text-white mb-4">Navegação</h4>
            <ul className="space-y-2">
              {['Como funciona', 'Universos', 'Inspirações', 'Preços'].map((link) => (
                <li key={link}>
                  <Link
                    href={`#${link.toLowerCase().replace(/\s/g, '-')}`}
                    className="font-body text-[13px] text-white/70 hover:text-white transition-colors leading-[2.2]"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Suporte */}
          <div>
            <h4 className="font-body text-[13px] font-semibold text-white mb-4">Suporte</h4>
            <ul className="space-y-2">
              {['Central de ajuda', 'Contato', 'Privacidade', 'Termos de uso'].map((link) => (
                <li key={link}>
                  <Link
                    href={`/${link.toLowerCase().replace(/\s/g, '-')}`}
                    className="font-body text-[13px] text-white/70 hover:text-white transition-colors leading-[2.2]"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Redes */}
          <div>
            <h4 className="font-body text-[13px] font-semibold text-white mb-4">Redes</h4>
            <div className="flex items-center gap-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-primary transition-colors"
                aria-label="Instagram"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                </svg>
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-primary transition-colors"
                aria-label="TikTok"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-primary transition-colors"
                aria-label="YouTube"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/>
                  <path d="m10 15 5-3-5-3z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 pt-6 border-t border-white/10 text-center">
          <p className="font-body text-xs text-white/40">
            © 2025 Espaço AmOri. Todos os direitos reservados. ♡
          </p>
        </div>
      </div>
    </footer>
  )
}
