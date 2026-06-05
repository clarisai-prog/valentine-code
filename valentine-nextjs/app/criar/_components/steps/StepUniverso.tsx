'use client'

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WizardShell from '@/app/criar/_components/WizardShell'
import UniverseCard from '@/app/criar/_components/UniverseCard'
import ChatTranscript from '@/app/criar/_components/chat/ChatTranscript'
import ChatComposer from '@/app/criar/_components/chat/ChatComposer'
import { Chip, MoodChip, SectionLabel } from '@/app/criar/_components/fields/Chip'
import { useWizardChat } from '@/app/criar/_hooks/useWizardChat'
import type { ConversationStep } from '@/hooks/useConversationFlow'
import { TOTAL_STEPS, type WizardData, type UniversoId } from '@/app/criar/_hooks/useWizard'
import { UNIVERSOS, UNIVERSO_IDS } from '@/lib/universos/universos-dados'
import { UNIVERSO_DESCRICAO, UNIVERSO_BG, PERSONALIDADES, HOBBIES_PRINCIPAIS, ESTILOS_AMBIENTE } from '@/app/criar/_data/universo'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

export default function StepUniverso({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const principal = data.config_universo.universo_principal
  const valid = principal !== ''
  const m = data.metadados_casal ?? { personalidades: [], hobbies: [] }
  const estiloAtual = m.estilo_ambiente ?? ''

  const conversationSteps = useMemo<ConversationStep[]>(() => {
    const steps: ConversationStep[] = [
      { id: 'intro', oriMessage: 'Agora vamos transformar essa história em um universo. Qual mais tem a cara de vocês?' },
    ]
    if (principal) {
      steps.push({ id: 'confirmacao', oriMessage: 'Que escolha linda 💜 Agora capricha nos detalhes pra deixar com a cara de vocês.' })
    }
    return steps
  }, [principal])

  const chat = useWizardChat('universo', conversationSteps, update, data.chat_estado?.universo)
  const { messages, isTyping, error, currentStepIndex, goToNext, reducedMotion } = chat

  // ── Seleções (dirigidas por evento) ────────────────────────────────────────
  function selectUniverso(id: UniversoId) {
    update({ config_universo: { ...data.config_universo, universo_principal: id } })
    // Revela a confirmação + as seções de detalhe na primeira escolha.
    if (currentStepIndex === 0) goToNext()
  }

  function toggleSecundario(id: UniversoId) {
    if (id === principal) return
    const list = data.config_universo.universos_secundarios ?? []
    const next = list.includes(id)
      ? list.filter((x) => x !== id)
      : list.length < 3 ? [...list, id] : list
    update({ config_universo: { ...data.config_universo, universos_secundarios: next } })
  }

  function togglePersonalidade(p: string) {
    const list = m.personalidades ?? []
    update({ metadados_casal: { ...m, personalidades: list.includes(p) ? list.filter((x) => x !== p) : [...list, p] } })
  }

  function toggleHobby(id: string) {
    const list = m.hobbies ?? []
    update({ metadados_casal: { ...m, hobbies: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] } })
  }

  function setMeta(key: string, val: string) {
    update({ metadados_casal: { ...m, [key]: val } })
  }

  return (
    <WizardShell step={3} totalSteps={TOTAL_STEPS} onBack={onBack} onSaveDraft={onSaveDraft} saving={saving}>
      <div className="space-y-4">
        <ChatTranscript messages={messages} isTyping={isTyping} error={error} reducedMotion={reducedMotion} scroll={false} />

        <div className="pt-2 border-t space-y-6" style={{ borderColor: 'var(--wiz-border)' }}>
          {/* Universo principal */}
          <AnimatePresence>
            {(!principal) && (
              <motion.section
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reducedMotion ? { duration: 0 } : { duration: 0.4 }}
              >
                <SectionLabel>
                  Universo principal <span style={{ color: 'var(--wiz-rose)', fontWeight: 700 }}>*</span>
                </SectionLabel>
                <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
                  {(UNIVERSO_IDS as UniversoId[]).map((id) => (
                    <UniverseCard
                      key={id}
                      emoji={UNIVERSOS[id].emoji}
                      nome={UNIVERSOS[id].nome}
                      descricao={UNIVERSO_DESCRICAO[id]}
                      bgColor={UNIVERSO_BG[id]}
                      selected={false}
                      onSelect={() => selectUniverso(id)}
                    />
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* Detalhes — após escolher o universo principal */}
          <AnimatePresence>
            {principal && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                transition={reducedMotion ? { duration: 0 } : { duration: 0.3 }}
                className="space-y-6 overflow-hidden"
              >
                {/* Universo escolhido — com opção de trocar */}
                <section>
                  <SectionLabel>Universo principal</SectionLabel>
                  <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
                    {(UNIVERSO_IDS as UniversoId[]).map((id) => (
                      <UniverseCard
                        key={id}
                        emoji={UNIVERSOS[id].emoji}
                        nome={UNIVERSOS[id].nome}
                        descricao={UNIVERSO_DESCRICAO[id]}
                        bgColor={UNIVERSO_BG[id]}
                        selected={principal === id}
                        onSelect={() => selectUniverso(id)}
                      />
                    ))}
                  </div>
                </section>

                {/* Secundários */}
                <section>
                  <SectionLabel>
                    Influências secundárias{' '}
                    <span style={{ color: 'var(--wiz-muted)', fontWeight: 400, fontSize: 11 }}>(até 3, opcionais)</span>
                  </SectionLabel>
                  <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))' }}>
                    {(UNIVERSO_IDS as UniversoId[])
                      .filter((id) => id !== principal)
                      .map((id) => (
                        <UniverseCard
                          key={id}
                          emoji={UNIVERSOS[id].emoji}
                          nome={UNIVERSOS[id].nome}
                          descricao=""
                          bgColor={UNIVERSO_BG[id]}
                          selected={data.config_universo.universos_secundarios.includes(id)}
                          isSecundario
                          onSelect={() => toggleSecundario(id)}
                        />
                      ))}
                  </div>
                </section>

                {/* Personalidades */}
                <section>
                  <SectionLabel>Como vocês são juntos?</SectionLabel>
                  <div className="flex flex-wrap gap-2">
                    {PERSONALIDADES.map((p) => (
                      <Chip key={p} label={p} selected={m.personalidades.includes(p)} onClick={() => togglePersonalidade(p)} />
                    ))}
                  </div>
                </section>

                {/* Hobbies */}
                <section>
                  <SectionLabel>
                    Interesses e hobbies{' '}
                    <span style={{ color: 'var(--wiz-muted)', fontWeight: 400, fontSize: 11 }}>(todos que combinam)</span>
                  </SectionLabel>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {HOBBIES_PRINCIPAIS.map((h) => (
                      <Chip key={h.id} label={h.label} selected={m.hobbies.includes(h.id)} onClick={() => toggleHobby(h.id)} />
                    ))}
                  </div>

                  {HOBBIES_PRINCIPAIS
                    .filter((h) => h.drill && m.hobbies.includes(h.id))
                    .map((h) => (
                      <div key={h.id} className="mt-2">
                        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--wiz-muted)' }}>{h.drillLabel}</label>
                        <input
                          type="text"
                          placeholder={h.drillLabel!}
                          maxLength={100}
                          value={(m as unknown as Record<string, unknown>)[h.drill!] as string ?? ''}
                          onChange={(e) => setMeta(h.drill!, e.target.value)}
                          className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none transition-all duration-200"
                          style={{ backgroundColor: 'var(--wiz-input-bg)', borderColor: 'var(--wiz-border)', color: 'var(--wiz-text)' }}
                          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                        />
                      </div>
                    ))}
                </section>

                {/* Estilo de ambiente */}
                <section>
                  <SectionLabel>Qual o clima preferido de vocês?</SectionLabel>
                  <div className="flex flex-wrap gap-2">
                    {ESTILOS_AMBIENTE.map((e) => (
                      <MoodChip
                        key={e.id}
                        emoji={e.emoji}
                        label={e.label}
                        selected={estiloAtual === e.id}
                        onClick={() => setMeta('estilo_ambiente', estiloAtual === e.id ? '' : e.id)}
                      />
                    ))}
                  </div>
                </section>

              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <ChatComposer onAdvance={onNext} canAdvance={valid} />
      </div>
    </WizardShell>
  )
}
