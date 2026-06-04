'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'

interface Props {
  ctx: PresenteContext
}

/**
 * Playlist do casal (YouTube, só dados + deep-link).
 * Auto-gated: só renderiza se houver ≥1 faixa com youtubeId. Nada toca dentro
 * do site — cada faixa abre no YouTube (Cenário 1 🟢 do guia de direito autoral).
 * A "mensagem" é o porquê do casal pra cada música.
 */
export default function TelaPlaylist({ ctx }: Props) {
  const faixas = ctx.playlist.items.filter((f) => f.youtubeId)
  if (faixas.length === 0) return null

  // "Tocar tudo" usa o endpoint NÃO-documentado watch_videos (relatos de teto
  // ~50 ids; pode mudar sem aviso). Filtramos/limitamos/encodamos pra degradar
  // com segurança; o fallback definitivo (playlist via API do YouTube) é
  // trabalho de backend à parte (ver AUDITORIA/ativacao-tela-playlist.md).
  const YT_WATCH_VIDEOS_MAX = 50
  const videoIds = faixas
    .map((f) => f.youtubeId)
    .filter((id): id is string => !!id)
    .slice(0, YT_WATCH_VIDEOS_MAX)
    .map((id) => encodeURIComponent(id))
  const watchAllUrl =
    videoIds.length > 1
      ? `https://www.youtube.com/watch_videos?video_ids=${videoIds.join(',')}`
      : null

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md"
      >
        <h2
          className="text-3xl font-bold text-center mb-2 leading-tight"
          style={{ color: 'var(--color-text)', fontFamily: 'Dancing Script, cursive' }}
        >
          Nossa trilha sonora
        </h2>
        <p className="text-sm text-center mb-8" style={{ color: 'var(--color-text-muted)' }}>
          As músicas que contam a nossa história
        </p>

        <div className="flex flex-col gap-4">
          {faixas.map((f, i) => (
            <motion.a
              key={`${f.youtubeId}-${i}`}
              href={f.urlOriginal}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="group flex gap-3 rounded-2xl p-3 transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--ori-border)' }}
            >
              {f.thumbUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={f.thumbUrl}
                  alt=""
                  className="w-24 h-16 rounded-lg object-cover flex-shrink-0"
                />
              ) : (
                <div
                  className="w-24 h-16 rounded-lg flex-shrink-0 flex items-center justify-center text-2xl"
                  style={{ backgroundColor: 'var(--color-bg)' }}
                >
                  🎵
                </div>
              )}
              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-text)' }}>
                  {f.titulo || 'Música'}
                </p>
                {f.artista && (
                  <p className="text-xs truncate" style={{ color: 'var(--color-text-muted)' }}>
                    {f.artista}
                  </p>
                )}
                {f.mensagem && (
                  <p className="text-xs mt-1 italic line-clamp-2" style={{ color: 'var(--color-text-muted)' }}>
                    “{f.mensagem}”
                  </p>
                )}
                <span
                  className="text-xs mt-1 font-medium opacity-80 group-hover:opacity-100"
                  style={{ color: 'var(--color-secondary)' }}
                >
                  ▶ Ouvir no YouTube
                </span>
              </div>
            </motion.a>
          ))}
        </div>

        {watchAllUrl && (
          <div className="text-center mt-8">
            <a
              href={watchAllUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-sm font-medium px-5 py-2.5 rounded-full transition-transform hover:scale-105"
              style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
            >
              ▶ Tocar a playlist toda no YouTube
            </a>
          </div>
        )}
      </motion.div>
    </section>
  )
}
