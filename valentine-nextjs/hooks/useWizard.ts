'use client'

import { useState, useCallback } from 'react'

export interface WizardData {
  // Step 1 — Identidade
  senderName: string
  recipientName: string
  theme: 'rose' | 'purple' | 'sepia' | 'dark' | 'garden'
  relationshipDate: string   // YYYY-MM-DD ou ''
  relationshipCity: string

  // Step 2 — Carta
  letterType: 'typewriter_letter' | 'sealed_letter'
  letterText: string

  // Step 3 — Fotos
  photos: string[]
  photoMessages: string[]

  // Step 4 — Músicas
  songs: { title: string; artist: string; url: string }[]

  // Step 5 — Seções extras
  sections: {
    harmonyMeter: boolean
    harmonyPercent: number
    yesNo: boolean
    yesNoQuestion: string
    yesNoSubtitle: string
    quiz: boolean
    quizQuestions: { id: string; question: string; options: { emoji: string; label: string }[] }[]
    // Novas seções (sem API externa)
    timer: boolean
    timeline: boolean
    coupleWrapped: boolean
    achievements: boolean
    curiosities: boolean
  }
}

const DEFAULT: WizardData = {
  senderName: '',
  recipientName: '',
  theme: 'rose',
  relationshipDate: '',
  relationshipCity: '',
  letterType: 'typewriter_letter',
  letterText: '',
  photos: [],
  photoMessages: [],
  songs: [],
  sections: {
    harmonyMeter: false,
    harmonyPercent: 98,
    yesNo: false,
    yesNoQuestion: 'Quer ser meu(minha) namorado(a)?',
    yesNoSubtitle: '',
    quiz: false,
    quizQuestions: [],
    timer: false,
    timeline: false,
    coupleWrapped: false,
    achievements: false,
    curiosities: false,
  },
}

const TOTAL_STEPS = 6

export function useWizard() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<WizardData>(DEFAULT)
  const [submitting, setSubmitting] = useState(false)
  const [slug, setSlug] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const update = useCallback((patch: Partial<WizardData>) => {
    setData((prev) => ({ ...prev, ...patch }))
  }, [])

  const next = useCallback(() => setStep((s) => Math.min(s + 1, TOTAL_STEPS)), [])
  const back = useCallback(() => setStep((s) => Math.max(s - 1, 1)), [])
  const goTo = useCallback((n: number) => setStep(n), [])

  const submit = useCallback(async (): Promise<string | null> => {
    setSubmitting(true)
    setError(null)
    try {
      const sections = []

      // Carta (sempre presente)
      sections.push({
        type: data.letterType,
        order: 0,
        config: { text: data.letterText },
      })

      // Galeria de fotos
      if (data.photos.length > 0) {
        const cards = data.photos.map((url, i) => ({
          photoUrl: url,
          message: data.photoMessages[i] ?? '',
        }))
        sections.push({ type: 'flip_cards', order: 1, config: { cards } })
        sections.push({ type: 'photo_gallery', order: 2, config: { photos: data.photos } })
      }

      // Playlist
      if (data.songs.length > 0) {
        sections.push({ type: 'playlist', order: 3, config: { songs: data.songs } })
      }

      // Seções extras
      const { sections: ex } = data
      if (ex.harmonyMeter) {
        sections.push({
          type: 'harmony_meter',
          order: 4,
          config: { percent: ex.harmonyPercent },
        })
      }
      if (ex.yesNo) {
        sections.push({
          type: 'yes_no_proposal',
          order: 5,
          config: { question: ex.yesNoQuestion, subtitle: ex.yesNoSubtitle },
        })
      }
      if (ex.quiz && ex.quizQuestions.length > 0) {
        sections.push({
          type: 'love_quiz',
          order: 6,
          config: { questions: ex.quizQuestions },
        })
      }

      // Seções sem API externa — requerem relationship_date preenchida
      let extraOrder = 7
      if (ex.timer && data.relationshipDate) {
        sections.push({ type: 'relationship_timer', order: extraOrder++, config: {} })
      }
      if (ex.coupleWrapped && data.relationshipDate) {
        sections.push({ type: 'couple_wrapped', order: extraOrder++, config: {} })
      }
      if (ex.achievements && data.relationshipDate) {
        sections.push({ type: 'achievements', order: extraOrder++, config: {} })
      }
      if (ex.curiosities && data.relationshipDate) {
        sections.push({ type: 'curiosities', order: extraOrder++, config: {} })
      }
      if (ex.timeline) {
        sections.push({ type: 'timeline', order: extraOrder++, config: { milestones: [] } })
      }

      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: data.senderName.trim(),
          recipientName: data.recipientName.trim(),
          theme: data.theme,
          sections,
          media: {
            photos: data.photos,
            songs: data.songs,
          },
          relationshipDate: data.relationshipDate || undefined,
          relationshipCity: data.relationshipCity.trim() || undefined,
        }),
      })

      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao criar projeto')

      setSlug(json.slug)
      return json.slug
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar projeto')
      return null
    } finally {
      setSubmitting(false)
    }
  }, [data])

  return {
    step,
    totalSteps: TOTAL_STEPS,
    data,
    update,
    next,
    back,
    goTo,
    submit,
    submitting,
    slug,
    error,
  }
}
