'use client'

// Ato 2 — Nascimento + Mapa (narrativa P4–P5) + campos de alto valor preservados.
// Coleta: aniversários (signos auto) · cidade · como_conheceram (IA) · data_entrega (dashboard).
// Nome/apelido/marco já vieram no Ato 1. Persiste via persistHistoria (no page, ao avançar).
// Espelha o StepHistoria atual; só casca (WizardShellNovo) e copy mudam. Lógica reusada por import.

import { useEffect, useMemo, useRef } from 'react'
import { motion } from 'framer-motion'
import WizardShellNovo from '@/app/criar-novo/_components/WizardShellNovo'
import MapaPolaroid from '@/app/criar-novo/_components/MapaPolaroid'
import ChatTranscript from '@/app/criar/_components/chat/ChatTranscript'
import ChatComposer from '@/app/criar/_components/chat/ChatComposer'
import BirthdayPicker from '@/app/criar/_components/fields/BirthdayPicker'
import DateField from '@/app/criar/_components/fields/DateField'
import CityField from '@/app/criar/_components/fields/CityField'
import TextFieldComSkip from '@/app/criar/_components/fields/TextFieldComSkip'
import { useWizardChat } from '@/app/criar/_hooks/useWizardChat'
import { useAstrologia } from '@/hooks/useAstrologia'
import { useProfile } from '@/hooks/useProfile'
import { calcularSigno } from '@/lib/astro/calcularSigno'
import type { ConversationStep } from '@/hooks/useConversationFlow'
import type { WizardData } from '@/app/criar/_hooks/useWizard'
import { hojeISO, isHistoriaValida } from '@/app/criar/_data/historiaValidation'

const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
function fmtData(iso: string): string {
  if (!iso) return iso
  const [, m, d] = iso.split('-')
  const mi = parseInt(m, 10)
  return mi && d ? `${parseInt(d, 10)} ${MES[mi - 1]}` : iso
}
function fmtBirthday(mmdd: string): string {
  if (!mmdd) return 'Pular'
  const [mm, dd] = mmdd.split('-')
  const m = parseInt(mm, 10)
  return m && dd ? `${parseInt(dd, 10)} ${MES[m - 1]}` : 'Pular'
}
function countdownInfo(dateStr: string): string | null {
  if (!dateStr) return null
  const diff = new Date(`${dateStr}T00:00:00`).getTime() - Date.now()
  if (isNaN(diff) || diff < 0) return null
  const days = Math.ceil(diff / 86_400_000)
  return days === 0 ? 'Hoje' : days === 1 ? 'Amanhã' : `Em ${days} dias`
}

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

export default function AtoHistoria({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const profile = useProfile()
  const signoCri = useAstrologia(data.nasc_criador)
  const signoDest = useAstrologia(data.nasc_destinatario)
  const countdown = useMemo(() => countdownInfo(data.data_entrega), [data.data_entrega])
  const hoje = hojeISO()
  const valid = isHistoriaValida(data, hoje)
  const primeiroNome = data.nome_criador ? data.nome_criador.split(' ')[0] : ''

  // Pré-preenche aniversário do criador a partir do perfil (uma vez).
  const didPrefill = useRef(false)
  useEffect(() => {
    if (profile.loading || didPrefill.current) return
    didPrefill.current = true
    const patch: Partial<WizardData> = {}
    if (!data.nome_criador && profile.fullName) patch.nome_criador = profile.fullName
    if (!data.nasc_criador && profile.nascDiaMes) {
      patch.nasc_criador = profile.nascDiaMes
      patch.signo_criador = calcularSigno(profile.nascDiaMes)?.nome ?? ''
    }
    if (Object.keys(patch).length > 0) update(patch)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.loading, profile.fullName, profile.nascDiaMes])

  const conversationSteps = useMemo<ConversationStep[]>(() => [
    {
      id: 'nasc_criador',
      oriMessage: profile.nascDiaMes
        ? `Pra alinhar as estrelas de vocês: seu aniversário é ${fmtBirthday(profile.nascDiaMes)}? (confirme ou ajuste)`
        : 'Pra eu preparar algo único, qual é o seu aniversário?',
    },
    { id: 'nasc_destinatario', oriMessage: `E o aniversário de ${data.nome_destinatario || 'quem você ama'}?` },
    { id: 'cidade', oriMessage: 'Onde vocês se conheceram?' },
    { id: 'como_conheceram', oriMessage: 'Conta rapidinho como foi o início — isso ajuda a Ori a escrever pra você.' },
    { id: 'data_entrega', oriMessage: 'E quando você pretende entregar esse presente?' },
    { id: 'encerramento', oriMessage: `Perfeito${primeiroNome ? ', ' + primeiroNome : ''}. As estrelas de vocês já estão no lugar ✨` },
  ], [profile.nascDiaMes, data.nome_destinatario, primeiroNome])

  const chat = useWizardChat('historia', conversationSteps, update, data.chat_estado?.historia)
  const { messages, isTyping, error, currentStep, submitAnswer, goToStep, reducedMotion } = chat

  function setNascCriador(mmdd: string) {
    update({ nasc_criador: mmdd, signo_criador: mmdd ? (calcularSigno(mmdd)?.nome ?? '') : '' })
  }
  function setNascDestinatario(mmdd: string) {
    update({ nasc_destinatario: mmdd, signo_destinatario: mmdd ? (calcularSigno(mmdd)?.nome ?? '') : '' })
  }

  const contextTail = data.chat_estado?.momento?.messages?.slice(-2)

  // Polaroid do céu surge depois que a cidade foi respondida (step > cidade) e com o marco zero do Ato 1.
  const stepIdx = currentStep ? conversationSteps.findIndex((s) => s.id === currentStep.id) : conversationSteps.length
  const idxCidade = conversationSteps.findIndex((s) => s.id === 'cidade')
  const mostrarMapa = stepIdx > idxCidade && !!data.marco_zero_data

  function renderInput() {
    if (!currentStep) return null
    const wrap = (node: React.ReactNode) => (
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.4, delay: 0.1 }}
        className="max-w-md"
      >
        {node}
      </motion.div>
    )
    const confirmBtn = (cond: boolean, onClick: () => void) => (
      <button type="button" onClick={onClick} disabled={!cond}
        className="flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-all disabled:opacity-40 hover:-translate-y-0.5"
        style={{ backgroundColor: cond ? 'var(--wiz-rose)' : 'var(--wiz-border)', boxShadow: cond ? '0 4px 16px rgba(201,122,142,0.35)' : 'none' }}>
        Confirmar →
      </button>
    )
    const skipBtn = (onClick: () => void) => (
      <button type="button" onClick={onClick} className="text-xs px-3 py-1.5 rounded-md transition-all hover:opacity-70" style={{ color: 'var(--wiz-muted)' }}>pular</button>
    )

    switch (currentStep.id) {
      case 'nasc_criador':
        return wrap(
          <div className="space-y-2.5">
            <BirthdayPicker value={data.nasc_criador} onChange={setNascCriador} ariaLabelMes="Mês do seu aniversário" ariaLabelDia="Dia do seu aniversário" />
            {signoCri && <div className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium" style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}>{signoCri.emoji} {signoCri.nome}</div>}
            <div className="flex items-center gap-3">
              {skipBtn(() => { setNascCriador(''); submitAnswer('Pular') })}
              {data.nasc_criador && confirmBtn(true, () => submitAnswer(fmtBirthday(data.nasc_criador)))}
            </div>
          </div>
        )
      case 'nasc_destinatario':
        return wrap(
          <div className="space-y-2.5">
            <BirthdayPicker value={data.nasc_destinatario} onChange={setNascDestinatario} ariaLabelMes="Mês de aniversário" ariaLabelDia="Dia de aniversário" />
            {signoDest && <div className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium" style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}>{signoDest.emoji} {signoDest.nome}</div>}
            <div className="flex items-center gap-3">
              {skipBtn(() => { setNascDestinatario(''); submitAnswer('Pular') })}
              {data.nasc_destinatario && confirmBtn(true, () => submitAnswer(fmtBirthday(data.nasc_destinatario)))}
            </div>
          </div>
        )
      case 'cidade':
        return wrap(
          <CityField value={data.cidade_encontro} onChange={(v) => update({ cidade_encontro: v })}
            onSubmit={() => submitAnswer(data.cidade_encontro.trim() || '(sem cidade)')}
            onSkip={() => { update({ cidade_encontro: '' }); submitAnswer('Pular') }}
            ariaLabel="Cidade onde vocês se conheceram" />
        )
      case 'como_conheceram':
        return wrap(
          <TextFieldComSkip value={data.como_conheceram} onChange={(v) => update({ como_conheceram: v })}
            onSubmit={() => submitAnswer(data.como_conheceram.trim() || '(sem história)')}
            onSkip={() => { update({ como_conheceram: '' }); submitAnswer('Pular') }}
            ariaLabel="Como vocês se conheceram" placeholder="Conta a história do início…" multiline maxLength={300} />
        )
      case 'data_entrega':
        return wrap(
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="flex-1"><DateField value={data.data_entrega} onChange={(v) => update({ data_entrega: v })} ariaLabel="Data de entrega do presente" min={hoje} /></div>
              {skipBtn(() => { update({ data_entrega: '' }); submitAnswer('Pular') })}
              <button type="button" onClick={() => submitAnswer(data.data_entrega ? fmtData(data.data_entrega) : 'Pular')} className="text-xs px-4 py-2 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5" style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}>Confirmar →</button>
            </div>
            {countdown && <p className="text-xs font-medium" style={{ color: 'var(--wiz-rose)' }}>{countdown}</p>}
          </div>
        )
      default:
        return null
    }
  }

  return (
    <WizardShellNovo atoIndex={2} onBack={onBack} onSaveDraft={onSaveDraft} saving={saving}>
      <div className="flex flex-col flex-1 min-h-[60dvh] py-2">
        <ChatTranscript
          messages={messages}
          isTyping={isTyping}
          error={error}
          reducedMotion={reducedMotion}
          contextTail={contextTail}
          onEditStep={(stepId) => {
            const idx = conversationSteps.findIndex((s) => s.id === stepId)
            if (idx >= 0) goToStep(idx)
          }}
        />
        {mostrarMapa && (
          <MapaPolaroid cidade={data.cidade_encontro} dataISO={data.marco_zero_data} signo={data.signo_destinatario} />
        )}
        {/* "Continuar" do rodapé só no fechamento — cada campo tem seu botão. */}
        <ChatComposer onAdvance={(!currentStep || currentStep.id === 'encerramento') ? onNext : undefined} canAdvance={valid}>
          {renderInput()}
        </ChatComposer>
      </div>
    </WizardShellNovo>
  )
}
