import { Image as ImageIcon, Music, CalendarClock, Trophy } from 'lucide-react'
import type { PresenteContext } from '@/lib/presente/context'

function fmtData(iso: string | null | undefined): string | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof ImageIcon
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-2xl p-5" style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}>
      <div className="flex items-center gap-2 mb-3">
        <Icon size={15} style={{ color: 'var(--wiz-rose)' }} />
        <h2 className="font-semibold text-sm">{title}</h2>
      </div>
      {children}
    </div>
  )
}

/**
 * Conteúdo read-only do presente (galeria, trilha, linha do tempo, conquistas).
 * Fotos/playlist/linha do tempo/conquistas NÃO são editáveis inline na F5 —
 * permanecem como exibição. Os campos de texto/data/seleção ficam no ReviewEditor.
 */
export function PreenchidoCard({ ctx }: { ctx: PresenteContext }) {
  const temConteudo =
    ctx.galeria.fotos.length > 0 ||
    ctx.playlist.items.length > 0 ||
    ctx.linhaTempo.length > 0 ||
    ctx.conquistas.length > 0

  if (!temConteudo) return null

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold pt-2" style={{ color: 'var(--wiz-muted)' }}>
        Conteúdo (editado no criador)
      </h2>

      {ctx.galeria.fotos.length > 0 && (
        <Section icon={ImageIcon} title="Galeria">
          <p className="text-sm">
            {ctx.galeria.fotos.length} {ctx.galeria.fotos.length === 1 ? 'foto' : 'fotos'}
          </p>
        </Section>
      )}

      {ctx.playlist.items.length > 0 && (
        <Section icon={Music} title="Trilha sonora">
          <ul className="space-y-1">
            {ctx.playlist.items.map((m, i) => (
              <li key={i} className="text-sm">
                {m.titulo ? `${m.titulo}${m.artista ? ` — ${m.artista}` : ''}` : m.urlOriginal || 'Música'}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {ctx.linhaTempo.length > 0 && (
        <Section icon={CalendarClock} title="Linha do tempo">
          <ul className="space-y-1">
            {ctx.linhaTempo.map((m, i) => (
              <li key={i} className="text-sm flex justify-between gap-3">
                <span>{m.titulo || '—'}</span>
                {fmtData(m.data) && <span style={{ color: 'var(--wiz-muted)' }}>{fmtData(m.data)}</span>}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {ctx.conquistas.length > 0 && (
        <Section icon={Trophy} title="Conquistas">
          <ul className="space-y-1">
            {ctx.conquistas.map((c, i) => (
              <li key={i} className="text-sm">{c.titulo || '—'}</li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  )
}
