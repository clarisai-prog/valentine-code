'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'

interface Props {
  ctx: PresenteContext
}

export default function Playlist({ ctx }: Props) {
  const items = ctx.playlist.items.filter(i => i.youtubeId)
  
  // Auto-gate: ≥ 1 faixa válida
  if (items.length === 0) return null

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-6 mb-16">
          <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center text-white shrink-0">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-3xl font-serif text-gray-900">Trilha Sonora</h2>
            <p className="text-gray-500 font-light">As músicas que embalam nossa jornada</p>
          </div>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <motion.a
              key={index}
              href={`https://www.youtube.com/watch?v=${item.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors group"
            >
              <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden shrink-0 relative">
                <img 
                  src={item.thumbUrl || `https://img.youtube.com/vi/${item.youtubeId}/mqdefault.jpg`} 
                  alt={item.titulo}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">{item.titulo}</h3>
                <p className="text-sm text-gray-500 truncate">{item.artista}</p>
                {item.mensagem && (
                  <p className="text-xs text-gray-400 mt-1 italic line-clamp-1">"{item.mensagem}"</p>
                )}
              </div>
              <div className="text-gray-300 group-hover:text-gray-900 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  )
}
