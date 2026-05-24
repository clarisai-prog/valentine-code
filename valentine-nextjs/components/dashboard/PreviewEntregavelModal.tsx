'use client'

interface Tela {
  emoji: string
  titulo: string
  desc: string
}

interface Props {
  nomeDestinatario: string
  universoPrincipal: string
  totalFotos: number
  totalMusicas: number
  accepted: boolean
  hash: string
  onClose: () => void
}

export default function PreviewEntregavelModal({
  nomeDestinatario,
  totalFotos,
  totalMusicas,
  accepted,
  hash,
  onClose,
}: Props) {
  const telas: Tela[] = [
    { emoji: '🔓', titulo: 'Desbloqueio', desc: `${nomeDestinatario} digita o nome para abrir` },
    { emoji: '💌', titulo: 'Carta', desc: 'Mensagem principal que você escreveu' },
  ]

  if (totalFotos > 0) {
    telas.push({
      emoji: '📷',
      titulo: 'Galeria de fotos',
      desc: `${totalFotos} ${totalFotos === 1 ? 'foto' : 'fotos'}`,
    })
  }

  if (totalMusicas > 0) {
    telas.push({
      emoji: '🎵',
      titulo: 'Playlist',
      desc: `${totalMusicas} ${totalMusicas === 1 ? 'música' : 'músicas'}`,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }} />

      <div
        className="relative z-10 w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl p-6 flex flex-col gap-4 max-h-[80vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--wiz-card)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-base" style={{ color: 'var(--wiz-text)' }}>
            O que {nomeDestinatario} vai ver
          </h3>
          <button
            onClick={onClose}
            aria-label="Fechar preview"
            className="text-2xl leading-none transition hover:opacity-60"
            style={{ color: 'var(--wiz-muted)' }}
          >
            ×
          </button>
        </div>

        <ol className="flex flex-col gap-2">
          {telas.map((t, i) => (
            <li
              key={i}
              className="flex items-center gap-3 rounded-xl px-4 py-3"
              style={{
                backgroundColor: 'var(--wiz-input-bg)',
                border: '1px solid var(--wiz-border)',
              }}
            >
              <span className="text-xl flex-shrink-0" aria-hidden>{t.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>{t.titulo}</p>
                <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{t.desc}</p>
              </div>
              <span
                className="text-xs font-mono flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
              >
                {i + 1}
              </span>
            </li>
          ))}
        </ol>

        {totalFotos === 0 && totalMusicas === 0 && (
          <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)' }}>
            Dica: adicione fotos e músicas para enriquecer a experiência.
          </p>
        )}

        {accepted && (
          <p
            className="text-sm text-center rounded-xl py-2"
            style={{ backgroundColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
          >
            ❤️ {nomeDestinatario} já viu e aceitou!
          </p>
        )}

        <a
          href={`/p/${hash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center py-2.5 rounded-xl text-sm font-semibold text-white transition hover:opacity-90"
          style={{ backgroundColor: 'var(--wiz-rose)' }}
        >
          Abrir presente ↗
        </a>
      </div>
    </div>
  )
}
