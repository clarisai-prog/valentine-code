import {
  Heart, BookOpen, Image as ImageIcon, Music, CalendarClock,
  Trophy, MessageCircleHeart, MapPin, AlertCircle,
} from 'lucide-react'
import type { PresenteContext } from '@/lib/presente/context'
import type { InspectionReport } from '@/lib/presente/inspection'

const UNIVERSO_LABEL: Record<string, string> = {
  cinema: 'Cinema', viagem: 'Viagem', gamer: 'Gamer', musica: 'Música',
  futebol: 'Futebol', historias: 'Histórias', astros: 'Astros', pet: 'Pet',
  anime: 'Anime', evolucao: 'Evolução', fe: 'Fé', motores: 'Motores',
  agro: 'Agro', romantico: 'Romântico',
}

// Campos obrigatórios → nome amigável, para o aviso "ainda falta".
const FALTANDO_LABEL: Record<string, string> = {
  'carta.texto': 'Carta de abertura',
  'galeria.fotos': 'Fotos',
  'historia.marcaZero': 'Data do marco inicial',
  'universo.principal': 'Universo',
}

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
  icon: typeof Heart
  title: string
  children: React.ReactNode
}) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Icon size={15} style={{ color: 'var(--wiz-rose)' }} />
        <h2 className="font-semibold text-sm">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function Texto({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm whitespace-pre-line" style={{ color: 'var(--wiz-text)' }}>
      {children}
    </p>
  )
}

function Muted({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
      {children}
    </p>
  )
}

export function PreenchidoCard({ ctx, report }: { ctx: PresenteContext; report: InspectionReport }) {
  const universoLabel = UNIVERSO_LABEL[ctx.universo.principal] ?? ctx.universo.principal
  const marcaZero = fmtData(ctx.historia.marcaZero)
  const temHistoria = ctx.historia.comoConheceram || ctx.historia.cidade || marcaZero
  const faltando = report.obrigatorios
    .filter((j) => j.status === 'ausente')
    .map((j) => FALTANDO_LABEL[j.campo] ?? j.campo)

  return (
    <div className="space-y-4">
      {faltando.length > 0 && (
        <div
          className="rounded-2xl p-4 flex items-start gap-2"
          style={{ backgroundColor: 'var(--wiz-rose-light)', border: '1px solid var(--wiz-rose-light)' }}
        >
          <AlertCircle size={16} style={{ color: 'var(--wiz-rose-dark)' }} className="mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--wiz-rose-dark)' }}>
              Ainda falta preencher
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-rose-dark)' }}>
              {faltando.join(' · ')}. Você ainda pode aprovar, mas o presente fica mais completo com
              esses itens.
            </p>
          </div>
        </div>
      )}

      <Section icon={Heart} title="Para quem é">
        <Texto>
          De <strong>{ctx.criador.nome || '—'}</strong> para{' '}
          <strong>{ctx.destinatario.nome || '—'}</strong>
          {ctx.destinatario.apelido ? ` (${ctx.destinatario.apelido})` : ''}
        </Texto>
        <Muted>Universo: {universoLabel}</Muted>
      </Section>

      {temHistoria && (
        <Section icon={MapPin} title="A história de vocês">
          {ctx.historia.comoConheceram && <Texto>{ctx.historia.comoConheceram}</Texto>}
          <div className="mt-1 space-y-0.5">
            {ctx.historia.cidade && <Muted>Cidade do encontro: {ctx.historia.cidade}</Muted>}
            {marcaZero && <Muted>Marco inicial: {marcaZero}</Muted>}
          </div>
        </Section>
      )}

      {ctx.carta.texto && (
        <Section icon={BookOpen} title="Carta de abertura">
          <Texto>{ctx.carta.texto}</Texto>
          {ctx.carta.assinatura && <Muted>— {ctx.carta.assinatura}</Muted>}
        </Section>
      )}

      {ctx.cartaFinal.texto && (
        <Section icon={BookOpen} title="Carta final">
          <Texto>{ctx.cartaFinal.texto}</Texto>
          {ctx.cartaFinal.assinatura && <Muted>— {ctx.cartaFinal.assinatura}</Muted>}
        </Section>
      )}

      {ctx.galeria.fotos.length > 0 && (
        <Section icon={ImageIcon} title="Galeria">
          <Texto>
            {ctx.galeria.fotos.length} {ctx.galeria.fotos.length === 1 ? 'foto' : 'fotos'}
          </Texto>
        </Section>
      )}

      {ctx.playlist.items.length > 0 && (
        <Section icon={Music} title="Trilha sonora">
          <ul className="space-y-1">
            {ctx.playlist.items.map((m, i) => (
              <li key={i} className="text-sm" style={{ color: 'var(--wiz-text)' }}>
                {m.titulo
                  ? `${m.titulo}${m.artista ? ` — ${m.artista}` : ''}`
                  : m.urlOriginal || 'Música'}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {ctx.linhaTempo.length > 0 && (
        <Section icon={CalendarClock} title="Linha do tempo">
          <ul className="space-y-1">
            {ctx.linhaTempo.map((m, i) => (
              <li key={i} className="text-sm flex justify-between gap-3" style={{ color: 'var(--wiz-text)' }}>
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
              <li key={i} className="text-sm" style={{ color: 'var(--wiz-text)' }}>
                {c.titulo || '—'}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {ctx.extras.proposta.ativo && ctx.extras.proposta.texto && (
        <Section icon={MessageCircleHeart} title="A grande pergunta">
          <Texto>{ctx.extras.proposta.texto}</Texto>
        </Section>
      )}
    </div>
  )
}
