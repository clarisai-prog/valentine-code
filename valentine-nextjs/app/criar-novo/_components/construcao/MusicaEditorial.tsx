'use client'

// Ato 4 · Música — casca editorial (pele nova). Reusa a lógica via useMusicaPlaylist.
// Sem "YouTube" no título, sem emoji (🔎/🎶/🎵 → ícones de linha), estado vazio com presença.
import { Search, Music2, Disc3, ChevronUp, ChevronDown, X, Plus, Check } from 'lucide-react'
import type { WizardData } from '@/app/criar/_hooks/useWizard'
import { inputClass, fieldStyle } from '@/app/criar/_components/fields/fieldStyles'
import { useMusicaPlaylist } from '@/app/criar-novo/_hooks/useMusicaPlaylist'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
}

function Thumb({ src, broken, onBroken }: { src?: string; broken: boolean; onBroken: () => void }) {
  if (src && !broken)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="w-16 h-10 rounded-md object-cover flex-shrink-0" onError={onBroken} />
  return (
    <div className="w-16 h-10 rounded-md flex-shrink-0 flex items-center justify-center" style={{ background: 'var(--wiz-input-bg)', color: 'var(--wiz-muted)' }}>
      <Music2 size={16} strokeWidth={1.5} />
    </div>
  )
}

export default function MusicaEditorial({ data, update }: Props) {
  const m = useMusicaPlaylist(data, update)

  return (
    <div className="space-y-6">
      {/* Enquadramento editorial — o "YouTube" não aparece, é só o motor de busca. */}
      <header className="space-y-1">
        <h3 className="font-display text-lg leading-tight" style={{ color: 'var(--wiz-text)' }}>A trilha de vocês</h3>
        <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
          As músicas que marcaram cada capítulo — {m.faixas.length} de {m.limite}.
        </p>
      </header>

      {/* Busca: artista + título + buscar (ícone de linha, sem emoji) */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text" placeholder="Cantor ou banda" value={m.artistaQuery}
          onChange={(e) => m.setArtistaQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); m.buscar() } }}
          className={inputClass} style={fieldStyle} aria-label="Cantor ou banda"
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
        />
        <input
          type="text" placeholder="Nome da música" value={m.tituloQuery}
          onChange={(e) => m.setTituloQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); m.buscar() } }}
          className={inputClass} style={fieldStyle} aria-label="Nome da música"
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
        />
        <button
          onClick={m.buscar} disabled={m.loading || (!m.artistaQuery.trim() && !m.tituloQuery.trim())}
          className="flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium whitespace-nowrap transition-all hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0"
          style={{ background: 'var(--wiz-rose)', color: '#fff', boxShadow: '0 4px 16px rgba(201,122,142,0.30)' }}
        >
          {m.loading
            ? <span className="w-4 h-4 rounded-full animate-spin" style={{ border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff' }} />
            : <Search size={15} strokeWidth={2} />}
          Buscar
        </button>
      </div>

      {/* Resultados da busca */}
      {m.results.length > 0 && (
        <div className="space-y-2">
          {m.results.map((t) => {
            const jaAdd = m.faixas.some((f) => f.youtube_id === t.youtube_id)
            return (
              <div key={t.youtube_id} className="flex items-center gap-3 rounded-xl px-3 py-2" style={{ background: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}>
                <Thumb src={t.thumb_url} broken={m.brokenThumbs.has(t.youtube_id)} onBroken={() => m.markBroken(t.youtube_id)} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: 'var(--wiz-text)' }}>{t.titulo}</div>
                  <div className="text-xs truncate" style={{ color: 'var(--wiz-muted)' }}>{t.artista}</div>
                </div>
                <button
                  onClick={() => m.addTrack(t)} disabled={jaAdd || m.cheio}
                  className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium transition-all disabled:opacity-40"
                  style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
                >
                  {jaAdd ? <><Check size={13} strokeWidth={2.4} /> Adicionada</> : <><Plus size={13} strokeWidth={2.4} /> Adicionar</>}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Fallback: colar link (quando a busca falha ou se prefere) */}
      {(m.erroBusca || m.jaBuscou) && (
        <details className="rounded-xl px-4 py-3" style={{ background: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }} open={!!m.erroBusca}>
          <summary className="text-xs font-medium cursor-pointer" style={{ color: m.erroBusca ? 'var(--wiz-rose)' : 'var(--wiz-muted)' }}>
            {m.erroBusca ? m.erroBusca : 'Prefere colar o link da música?'}
          </summary>
          <div className="flex gap-2 mt-3">
            <input
              type="url" placeholder="https://youtu.be/..." value={m.linkInput}
              onChange={(e) => m.setLinkInput(e.target.value)}
              className={inputClass} style={fieldStyle} aria-label="Link da música"
            />
            <button
              onClick={m.addFromLink} disabled={m.cheio || !m.linkInput.trim()}
              className="flex items-center gap-1 text-xs px-3 py-2 rounded-lg font-medium whitespace-nowrap transition-all disabled:opacity-40"
              style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
            >
              <Plus size={13} strokeWidth={2.4} /> Adicionar
            </button>
          </div>
          {m.linkErro && <p className="text-xs mt-1.5" style={{ color: 'var(--wiz-rose)' }}>{m.linkErro}</p>}
        </details>
      )}

      {/* Faixas adicionadas */}
      {m.faixas.length > 0 && (
        <div className="space-y-3">
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--wiz-muted)' }}>A playlist de vocês</div>
          {m.faixas.map((f, i) => (
            <div key={`${f.youtube_id}-${i}`} className="rounded-xl p-3 space-y-2" style={{ background: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}>
              <div className="flex items-center gap-3">
                <Thumb src={f.thumb_url} broken={m.brokenThumbs.has(f.youtube_id)} onBroken={() => m.markBroken(f.youtube_id)} />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <input type="text" placeholder="Título da música" value={f.titulo} onChange={(e) => m.updateFaixa(i, { titulo: e.target.value })} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={fieldStyle} aria-label="Título da música" />
                  <input type="text" placeholder="Artista (opcional)" value={f.artista} onChange={(e) => m.updateFaixa(i, { artista: e.target.value })} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={fieldStyle} aria-label="Artista" />
                </div>
                <div className="flex flex-col gap-0.5" style={{ color: 'var(--wiz-muted)' }}>
                  <button onClick={() => m.moveFaixa(i, -1)} disabled={i === 0} className="p-1 rounded transition-opacity disabled:opacity-25 hover:opacity-70" aria-label="Subir"><ChevronUp size={15} strokeWidth={1.8} /></button>
                  <button onClick={() => m.moveFaixa(i, 1)} disabled={i === m.faixas.length - 1} className="p-1 rounded transition-opacity disabled:opacity-25 hover:opacity-70" aria-label="Descer"><ChevronDown size={15} strokeWidth={1.8} /></button>
                  <button onClick={() => m.removeFaixa(i)} className="p-1 rounded transition-opacity hover:opacity-70" style={{ color: 'var(--wiz-rose)' }} aria-label="Remover"><X size={15} strokeWidth={1.8} /></button>
                </div>
              </div>
              <textarea
                placeholder="Por que essa música? (ex.: tocou no nosso primeiro beijo) — opcional"
                value={f.mensagem ?? ''} onChange={(e) => m.updateFaixa(i, { mensagem: e.target.value })}
                rows={2} maxLength={300}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none resize-none" style={fieldStyle} aria-label="Por que essa música"
              />
            </div>
          ))}
        </div>
      )}

      {/* Estado vazio — editorial, com presença (sem emoji) */}
      {m.faixas.length === 0 && m.results.length === 0 && !m.erroBusca && (
        <div className="flex flex-col items-center text-center gap-3 py-10">
          <Disc3 size={34} strokeWidth={1.2} style={{ color: 'var(--wiz-rose-dark)', opacity: 0.5 }} aria-hidden />
          <p className="font-display text-base leading-snug" style={{ color: 'var(--wiz-text)' }}>A trilha que conta a história de vocês</p>
          <p className="text-xs max-w-xs leading-relaxed" style={{ color: 'var(--wiz-muted)' }}>
            Busque pelo artista e pela música, ou cole o link. Cada faixa pode vir com o porquê dela.
          </p>
        </div>
      )}
    </div>
  )
}
