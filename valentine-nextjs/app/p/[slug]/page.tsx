import { notFound } from 'next/navigation'
import { getProject } from '@/lib/getProject'
import { Metadata } from 'next'
import dynamic from 'next/dynamic'

// Lazy loading dos componentes pesados (Framer Motion)
const TypewriterSection = dynamic(() => import('@/components/TypewriterText'), { ssr: false })
const SealedLetterSection = dynamic(() => import('@/components/SealedLetter'), { ssr: false })
const FlipCardsSection = dynamic(() => import('@/components/FlipCards'), { ssr: false })
const PlaylistSection = dynamic(() => import('@/components/Playlist'), { ssr: false })
const PhotoGallerySection = dynamic(() => import('@/components/PhotoGallery'), { ssr: false })
const HarmonyMeterSection = dynamic(() => import('@/components/HarmonyMeter'), { ssr: false })
const YesNoSection = dynamic(() => import('@/components/YesNoProposal'), { ssr: false })
const LoveQuizSection = dynamic(() => import('@/components/LoveQuiz'), { ssr: false })

interface Props {
  params: Promise<{ slug: string }>
}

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

function renderSection(section: any, slug: string, project: any) {
  switch (section.type) {
    case 'typewriter_letter':
      return (
        <div className="glass rounded-2xl p-8">
          <p className="text-pink-300 text-sm uppercase tracking-widest mb-5">💌 Carta</p>
          <TypewriterSection text={section.config?.text ?? ''} />
        </div>
      )
    case 'sealed_letter':
      return (
        <SealedLetterSection
          text={section.config?.text ?? ''}
          senderName={project.senderName}
        />
      )
    case 'flip_cards':
      return <FlipCardsSection cards={section.config?.cards ?? []} />
    case 'playlist':
      return <PlaylistSection songs={section.config?.songs ?? []} slug={slug} />
    case 'photo_gallery':
      return <PhotoGallerySection photos={section.config?.photos ?? []} />
    case 'harmony_meter':
      return (
        <HarmonyMeterSection
          percent={section.config?.percent ?? 98}
          senderName={project.senderName}
          recipientName={project.recipientName}
        />
      )
    case 'yes_no_proposal':
      return (
        <YesNoSection
          question={section.config?.question ?? 'Quer ser meu(minha) namorado(a)?'}
          subtitle={section.config?.subtitle}
          yesLabel={section.config?.yesLabel}
          noLabel={section.config?.noLabel}
          slug={slug}
        />
      )
    case 'love_quiz':
      return <LoveQuizSection questions={section.config?.questions ?? []} slug={slug} />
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
    >
      {/* Hero */}
      <section className="text-center pt-20 pb-12 px-6 w-full">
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
          .map((section: any, i: number) => (
            <div key={i}>
              {renderSection(section, slug, project)}
            </div>
          ))}
      </div>
    </main>
  )
}
