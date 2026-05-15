'use client'

import { useMemo } from 'react'
import dynamic from 'next/dynamic'
import AnalyticsTracker from '@/components/AnalyticsTracker'

// Lazy splitting de seções pesadas — cada uma carrega só quando o projeto tem.
// SSR mantido (sem `ssr: false`) para preservar SEO e LCP.
const TypewriterSection = dynamic(() => import('@/components/TypewriterText'))
const SealedLetterSection = dynamic(() => import('@/components/SealedLetter'))
const FlipCardsSection = dynamic(() => import('@/components/FlipCards'))
const PlaylistSection = dynamic(() => import('@/components/Playlist'))
const PhotoGallerySection = dynamic(() => import('@/components/PhotoGallery'))
const HarmonyMeterSection = dynamic(() => import('@/components/HarmonyMeter'))
const YesNoSection = dynamic(() => import('@/components/YesNoProposal'))
const LoveQuizSection = dynamic(() => import('@/components/LoveQuiz'))
const RelationshipTimerSection = dynamic(() => import('@/components/RelationshipTimer'))
const TimelineSection = dynamic(() => import('@/components/Timeline'))
const CoupleWrappedSection = dynamic(() => import('@/components/CoupleWrapped'))
const AchievementsSection = dynamic(() => import('@/components/Achievements'))
const CuriositiesSection = dynamic(() => import('@/components/Curiosities'))

type SectionRow = {
  id?: string
  type: string
  order: number
  // `config` chega como Json do Supabase — tratamos como unknown e fazemos narrowing
  // por tipo de seção dentro de renderSection.
  config: unknown
}

type ExperienceProject = {
  sender_name?: string
  senderName?: string
  recipient_name?: string
  recipientName?: string
  relationship_date?: string | null
  relationshipDate?: string | null
  relationship_city?: string | null
  relationshipCity?: string | null
  theme: string
  project_sections?: SectionRow[]
  sections?: SectionRow[]
}

interface Props {
  project: ExperienceProject
  slug: string
}

// Conversão tolerante para os dois shapes possíveis (snake_case do DB e camelCase do cache).
function normalize(project: ExperienceProject) {
  const sections = project.project_sections ?? project.sections ?? []
  return {
    senderName: project.sender_name ?? project.senderName ?? '',
    recipientName: project.recipient_name ?? project.recipientName ?? '',
    relationshipDate: project.relationship_date ?? project.relationshipDate ?? null,
    relationshipCity: project.relationship_city ?? project.relationshipCity ?? null,
    theme: project.theme,
    sections: [...sections].sort((a, b) => a.order - b.order),
  }
}

function renderSection(
  section: SectionRow,
  slug: string,
  senderName: string,
  recipientName: string,
  relationshipDate: string | null,
  relationshipCity: string | null,
) {
  const config = (section.config && typeof section.config === 'object'
    ? (section.config as Record<string, unknown>)
    : {}) as Record<string, unknown>
  const key = section.id ?? `${section.type}-${section.order}`
  switch (section.type) {
    case 'typewriter_letter':
      return (
        <div key={key} className="glass rounded-2xl p-8">
          <p className="text-pink-300 text-sm uppercase tracking-widest mb-5">Carta</p>
          <TypewriterSection text={String(config.text ?? '')} />
        </div>
      )
    case 'sealed_letter':
      return (
        <SealedLetterSection
          key={key}
          text={String(config.text ?? '')}
          senderName={senderName}
        />
      )
    case 'flip_cards':
      return <FlipCardsSection key={key} cards={(config.cards as []) ?? []} />
    case 'playlist':
      return <PlaylistSection key={key} songs={(config.songs as []) ?? []} slug={slug} />
    case 'photo_gallery':
      return <PhotoGallerySection key={key} photos={(config.photos as string[]) ?? []} />
    case 'harmony_meter':
      return (
        <HarmonyMeterSection
          key={key}
          percent={Number(config.percent ?? 98)}
          senderName={senderName}
          recipientName={recipientName}
        />
      )
    case 'yes_no_proposal':
      return (
        <YesNoSection
          key={key}
          question={String(config.question ?? 'Quer ser meu(minha) namorado(a)?')}
          subtitle={config.subtitle ? String(config.subtitle) : undefined}
          yesLabel={config.yesLabel ? String(config.yesLabel) : undefined}
          noLabel={config.noLabel ? String(config.noLabel) : undefined}
          slug={slug}
        />
      )
    case 'love_quiz':
      return (
        <LoveQuizSection
          key={key}
          questions={(config.questions as []) ?? []}
          slug={slug}
        />
      )
    case 'relationship_timer':
      if (!relationshipDate) return null
      return (
        <RelationshipTimerSection
          key={key}
          relationshipDate={relationshipDate}
          city={relationshipCity ?? undefined}
          title={config.title ? String(config.title) : undefined}
        />
      )
    case 'timeline':
      return (
        <TimelineSection
          key={key}
          milestones={(config.milestones as []) ?? []}
          title={config.title ? String(config.title) : undefined}
        />
      )
    case 'couple_wrapped':
      if (!relationshipDate) return null
      return (
        <CoupleWrappedSection
          key={key}
          relationshipDate={relationshipDate}
          senderName={senderName}
          recipientName={recipientName}
          title={config.title ? String(config.title) : undefined}
        />
      )
    case 'achievements':
      if (!relationshipDate) return null
      return (
        <AchievementsSection
          key={key}
          relationshipDate={relationshipDate}
          title={config.title ? String(config.title) : undefined}
        />
      )
    case 'curiosities':
      if (!relationshipDate) return null
      return (
        <CuriositiesSection
          key={key}
          relationshipDate={relationshipDate}
          city={relationshipCity ?? undefined}
          title={config.title ? String(config.title) : undefined}
        />
      )
    default:
      return null
  }
}

export default function ExperienceContent({ project, slug }: Props) {
  const data = useMemo(() => normalize(project), [project])

  return (
    <main className="min-h-screen flex flex-col items-center bg-romantic-gradient" data-theme={data.theme}>
      <AnalyticsTracker slug={slug} />

      <section className="text-center pt-20 pb-12 px-6 w-full">
        <p className="text-sm uppercase tracking-widest text-pink-400 mb-2">
          Uma mensagem especial para
        </p>
        <h1 className="text-5xl font-bold text-white mb-4">{data.recipientName}</h1>
        <p className="text-pink-200 text-lg">
          de <span className="font-semibold">{data.senderName}</span>
        </p>
      </section>

      <div className="w-full max-w-2xl flex flex-col gap-8 pb-32 px-4">
        {data.sections.map((s) =>
          renderSection(s, slug, data.senderName, data.recipientName, data.relationshipDate, data.relationshipCity),
        )}
      </div>
    </main>
  )
}
