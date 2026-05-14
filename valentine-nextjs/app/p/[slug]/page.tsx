import { notFound } from 'next/navigation'
import { getProject } from '@/lib/getProject'
import { Metadata } from 'next'

interface Props {
  params: Promise<{ slug: string }>
}

// ─ Uma única chamada ao banco compartilhada entre metadata e page ─
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = await getProject(slug)
  if (!project) return { title: 'Valentine' }
  return {
    title: `${project.senderName} → ${project.recipientName} 💌`,
    description: `Uma mensagem especial de ${project.senderName} para ${project.recipientName}`,
    openGraph: {
      title: `💌 ${project.recipientName}`,
      description: `${project.senderName} tem uma mensagem especial para você`,
      type: 'website',
    },
  }
}

// ─ Renderização das seções por tipo ─
function renderSection(section: any, i: number) {
  switch (section.type) {
    case 'typewriter_letter':
      return (
        <div key={i} className="glass rounded-2xl p-8">
          <p className="text-pink-300 text-sm uppercase tracking-widest mb-4">💌 Carta</p>
          <p className="text-white/90 text-lg leading-relaxed whitespace-pre-line">
            {section.config?.text || ''}
          </p>
        </div>
      )
    case 'sealed_letter':
      return (
        <div key={i} className="glass rounded-2xl p-8 text-center">
          <div className="text-6xl mb-4">💌</div>
          <p className="text-white/90">{section.config?.text || ''}</p>
        </div>
      )
    case 'flip_cards':
      return (
        <div key={i} className="glass rounded-2xl p-6">
          <p className="text-pink-300 text-sm uppercase tracking-widest mb-4">📸 Memórias</p>
          <div className="grid grid-cols-2 gap-4">
            {(section.config?.cards || []).map((card: any, j: number) => (
              <div key={j} className="bg-white/10 rounded-xl p-4 text-center">
                {card.photoUrl && (
                  <img src={card.photoUrl} alt="" className="w-full h-32 object-cover rounded-lg mb-2" />
                )}
                <p className="text-white/80 text-sm">{card.message}</p>
              </div>
            ))}
          </div>
        </div>
      )
    case 'playlist':
      return (
        <div key={i} className="glass rounded-2xl p-6">
          <p className="text-pink-300 text-sm uppercase tracking-widest mb-4">🎵 Nossa Playlist</p>
          <div className="flex flex-col gap-3">
            {(section.config?.songs || []).map((song: any, j: number) => (
              <div key={j} className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
                <span className="text-2xl">🎶</span>
                <div>
                  <p className="text-white font-medium">{song.title}</p>
                  {song.artist && <p className="text-white/50 text-sm">{song.artist}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    case 'photo_gallery':
      return (
        <div key={i} className="glass rounded-2xl p-6">
          <p className="text-pink-300 text-sm uppercase tracking-widest mb-4">🖼️ Galeria</p>
          <div className="grid grid-cols-3 gap-2">
            {(section.config?.photos || []).map((url: string, j: number) => (
              <img key={j} src={url} alt="" className="w-full h-24 object-cover rounded-lg" />
            ))}
          </div>
        </div>
      )
    case 'yes_no_proposal':
      return (
        <div key={i} className="glass rounded-2xl p-8 text-center">
          <p className="text-3xl font-bold text-white mb-2">
            {section.config?.question || 'Quer ser meu(minha) namorado(a)?'}
          </p>
          <p className="text-pink-200 mb-6">{section.config?.subtitle || ''}</p>
          <div className="flex gap-4 justify-center">
            <button className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-full font-bold text-lg transition">
              {section.config?.yesLabel || '❤️ Sim!'}
            </button>
            <button className="bg-white/10 hover:bg-white/20 text-white/60 px-8 py-3 rounded-full font-bold text-lg transition">
              {section.config?.noLabel || 'Não'}
            </button>
          </div>
        </div>
      )
    case 'harmony_meter':
      return (
        <div key={i} className="glass rounded-2xl p-6 text-center">
          <p className="text-pink-300 text-sm uppercase tracking-widest mb-2">💞 Compatibilidade</p>
          <div className="text-6xl font-bold text-white">
            {section.config?.percent ?? 98}%
          </div>
        </div>
      )
    case 'love_quiz':
      return (
        <div key={i} className="glass rounded-2xl p-6">
          <p className="text-pink-300 text-sm uppercase tracking-widest mb-4">❓ Quiz do Amor</p>
          <p className="text-white">{section.config?.question || ''}</p>
        </div>
      )
    default:
      return null
  }
}

export default async function ExperiencePage({ params }: Props) {
  const { slug } = await params
  const project = await getProject(slug)
  if (!project) notFound()

  return (
    <main
      className="min-h-screen flex flex-col items-center"
      data-theme={project.theme}
      data-slug={slug}
    >
      {/* Hero */}
      <section className="text-center pt-20 pb-12 px-6">
        <p className="text-sm uppercase tracking-widest text-pink-400 mb-2">
          Uma mensagem especial para
        </p>
        <h1 className="text-5xl font-bold text-white mb-4">
          {project.recipientName} 💌
        </h1>
        <p className="text-pink-200 text-lg">
          de <span className="font-semibold">{project.senderName}</span>
        </p>
      </section>

      {/* Seções */}
      <div className="w-full max-w-2xl flex flex-col gap-8 pb-32 px-4">
        {[...project.sections]
          .sort((a: any, b: any) => a.order - b.order)
          .map((section: any, i: number) => renderSection(section, i))}
      </div>
    </main>
  )
}
