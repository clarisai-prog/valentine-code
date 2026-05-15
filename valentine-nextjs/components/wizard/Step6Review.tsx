'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { WizardData } from '@/hooks/useWizard'
import { useAuth } from '@/hooks/useAuth'
import WizardShell from './WizardShell'

interface Props {
  data: WizardData
  onBack: () => void
  submit: () => Promise<string | null>
  submitting: boolean
  error: string | null
}

const THEME_EMOJI: Record<string, string> = {
  rose: '🌹', purple: '💜', sepia: '🍂', dark: '🌙', garden: '🌸',
}

export default function Step6Review({ data, onBack, submit, submitting, error }: Props) {
  const router = useRouter()
  const { authenticated, linkSlug } = useAuth()
  const [done, setDone] = useState(false)
  const [slug, setSlug] = useState<string | null>(null)
  const [origin, setOrigin] = useState('')

  useEffect(() => {
    setOrigin(typeof window !== 'undefined' ? window.location.origin : '')
  }, [])

  const sections = [
    data.letterText.trim() &&
      `${data.letterType === 'typewriter_letter' ? 'Carta digitada' : 'Carta lacrada'}`,
    data.photos.length > 0 && `${data.photos.length} foto(s)`,
    data.songs.length > 0 && `${data.songs.length} música(s)`,
    data.sections.harmonyMeter && `Compatibilidade ${data.sections.harmonyPercent}%`,
    data.sections.yesNo && 'Proposta',
    data.sections.quiz && 'Quiz',
  ].filter(Boolean)

  async function handleSubmit() {
    const result = await submit()
    if (result) {
      setSlug(result)
      setDone(true)
      // Auto-link: se o usuário criou estando logado, fixa a propriedade.
      if (authenticated) {
        linkSlug(result).catch(() => null)
      }
    }
  }

  async function copyLink() {
    if (!slug) return
    const url = `${origin}/p/${slug}`
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // browsers sem permissão de clipboard — usa fallback prompt
      window.prompt('Copie o link:', url)
    }
  }

  if (done && slug) {
    const url = `${origin}/p/${slug}`
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <div className="glass rounded-2xl p-10 w-full max-w-md">
          <div className="text-7xl mb-4" aria-hidden>💌</div>
          <h2 className="text-3xl font-bold text-white mb-2">Pronto!</h2>
          <p className="text-pink-300 mb-6">Sua experiência foi criada</p>

          {!authenticated && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 mb-4 text-amber-200 text-xs">
              Crie uma conta para gerenciar este projeto no dashboard.
            </div>
          )}

          <div className="bg-white/10 rounded-xl px-4 py-3 mb-6 break-all">
            <p className="text-pink-300 text-xs mb-1">Seu link:</p>
            <p className="text-white text-sm font-mono">{url || '...'}</p>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={copyLink}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-full font-semibold transition"
            >
              Copiar link
            </button>
            <button
              onClick={() => router.push(`/p/${slug}`)}
              className="border border-white/20 text-white/70 hover:text-white px-6 py-3 rounded-full transition"
            >
              Ver experiência
            </button>
            {!authenticated && (
              <button
                onClick={() => router.push(`/auth?next=/dashboard`)}
                className="text-white/40 hover:text-white text-sm transition"
              >
                Criar conta e gerenciar →
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <WizardShell
      step={6} totalSteps={6}
      title="Revisar e publicar"
      subtitle="Confira o resumo antes de criar."
      onBack={onBack}
      onNext={handleSubmit}
      nextLabel="Criar experiência"
      loading={submitting}
    >
      <div className="flex flex-col gap-4">
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-pink-500/30 flex items-center justify-center text-xl" aria-hidden>👤</div>
            <div>
              <p className="text-white font-medium">{data.senderName}</p>
              <p className="text-white/40 text-sm">→ {data.recipientName}</p>
            </div>
            <span className="ml-auto text-xl" aria-hidden>{THEME_EMOJI[data.theme]}</span>
          </div>

          <div className="border-t border-white/10 pt-3">
            <p className="text-white/50 text-xs uppercase tracking-wide mb-2">Seções incluídas</p>
            {sections.length > 0 ? (
              <ul className="flex flex-col gap-1">
                {sections.map((s, i) => (
                  <li key={i} className="text-white/70 text-sm">• {s as string}</li>
                ))}
              </ul>
            ) : (
              <p className="text-white/30 text-sm">Nenhuma seção adicionada</p>
            )}
          </div>
        </div>

        {error && (
          <div role="alert" className="bg-red-500/20 border border-red-500/40 rounded-xl px-4 py-3">
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}
      </div>
    </WizardShell>
  )
}
