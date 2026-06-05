'use client'

import { useEffect, useMemo, useRef } from 'react'
import { motion } from 'framer-motion'
import WizardShell from '@/app/criar/_components/WizardShell'
import ChatTranscript from '@/app/criar/_components/chat/ChatTranscript'
import ChatComposer from '@/app/criar/_components/chat/ChatComposer'
import BirthdayPicker from '@/app/criar/_components/fields/BirthdayPicker'
import DateField from '@/app/criar/_components/fields/DateField'
import CityField from '@/app/criar/_components/fields/CityField'
import TextFieldComSkip from '@/app/criar/_components/fields/TextFieldComSkip'
import { useWizardChat } from '@/app/criar/_hooks/useWizardChat'
import { useAstrologia } from '@/hooks/useAstrologia'
import { useOriReacoes } from '@/hooks/useOriReacoes'
import { useProfile } from '@/hooks/useProfile'
import { calcularSigno } from '@/lib/astro/calcularSigno'
import type { ConversationStep } from '@/hooks/useConversationFlow'
import { TOTAL_STEPS, type WizardData } from '@/app/criar/_hooks/useWizard'
import { hojeISO, isMarcoZeroFuturo, isHistoriaValida } from '@/app/criar/_data/historiaValidation'

const MESES_BR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

function formatDateDisplay(iso: string): string {
  if (!iso) return iso
  const [, month, day] = iso.split('-')
  const m = parseInt(month, 10)
  if (!m || !day) return iso
  return `${parseInt(day, 10)} ${MESES_BR[m - 1]}`
}

function formatBirthdayDisplay(mmdd: string): string {
  if (!mmdd) return 'Pular'
  const [mm, dd] = mmdd.split('-')
  const m = parseInt(mm, 10)
  if (!m || !dd) return 'Pular'
  return `${parseInt(dd, 10)} ${MESES_BR[m - 1]}`
}

function countdownInfo(dateStr: string): { text: string } | null {
  if (!dateStr) return null
  const target = new Date(`${dateStr}T00:00:00`)
  const diff = target.getTime() - Date.now()
  if (isNaN(diff) || diff < 0) return null
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return { text: 'Hoje! 🎉' }
  if (days === 1) return { text: 'Amanhã 🌅' }
  return { text: `Em ${days} dias` }
}

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

export default function StepHistoria({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const profile = useProfile()
  const oriBase = useOriReacoes('historia', data.momento_tipo)
  const signoCri = useAstrologia(data.nasc_criador)
  const signoDest = useAstrologia(data.nasc_destinatario)
  const countdown = useMemo(() => countdownInfo(data.data_entrega), [data.data_entrega])

  // Pré-preenche nome/aniversário do criador a partir do perfil (uma vez).
  // Leitura de dado assíncrono → legítimo num Effect; escreve no estado canônico
  // (sem espelho local — os campos derivam de `data`).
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

  // #6 — marco zero não pode ser futuro, exceto em pedido de namoro.
  const hoje = hojeISO()
  const namoroException = data.momento_tipo === 'pedido_especial' && data.momento_subtipo === 'namoro'
  const marcoFuturo = isMarcoZeroFuturo(data.marco_zero_data, data.momento_tipo, data.momento_subtipo, hoje)

  const valid = isHistoriaValida(data, hoje)

  // Perguntas da conversa. A saudação é dobrada na 1ª pergunta (sem step "intro"
  // que dependia de auto-avanço). O "encerramento" é o fechamento sem input.
  const conversationSteps = useMemo<ConversationStep[]>(() => [
    {
      id: 'nome_destinatario',
      oriMessage: `${oriBase} Pra começar: como você chama essa pessoa especial?`,
      validate: (v: string) => v.trim().length >= 2,
      errorMessage: 'Ops, preciso de pelo menos 2 letras para esse nome funcionar 💜',
    },
    { id: 'apelido_destinatario', oriMessage: 'Tem um apelido carinhoso pra ela(ele)?' },
    {
      id: 'marco_zero',
      oriMessage: namoroException ? 'Desde quando vocês se conhecem?' : 'Quando tudo começou entre vocês?',
      validate: (v: string) => v.trim().length > 0,
      errorMessage: 'Preciso saber quando vocês se conheceram para contar essa história 💜',
    },
    {
      id: 'nasc_criador',
      // Aniversário do criador vem do cadastro (profile.nascDiaMes). Quando já existe,
      // o wizard só CONFIRMA (não pergunta de novo); o campo continua editável.
      oriMessage: profile.nascDiaMes
        ? `Confirmando: seu aniversário é ${formatBirthdayDisplay(profile.nascDiaMes)}? 🎂 (toque em Confirmar ou ajuste)`
        : 'Qual é o seu aniversário?',
    },
    { id: 'nasc_destinatario', oriMessage: `E o aniversário de ${data.nome_destinatario || 'quem você ama'}?` },
    { id: 'cidade', oriMessage: 'Onde vocês se conheceram?' },
    { id: 'como_conheceram', oriMessage: 'Conta rapidinho como foi o início…' },
    { id: 'data_entrega', oriMessage: 'Quando você pretende entregar esse presente?' },
    { id: 'encerramento', oriMessage: `Perfeito${data.nome_criador ? ', ' + data.nome_criador.split(' ')[0] : ''}! Sua história tá linda 💜` },
  ], [oriBase, data.nome_destinatario, data.nome_criador, namoroException, profile.nascDiaMes])

  const chat = useWizardChat('historia', conversationSteps, update, data.chat_estado?.historia)
  const { messages, isTyping, error, currentStep, submitAnswer, goToStep, reducedMotion } = chat

  // ── Setters de aniversário (gravam também o signo — antes nunca persistido) ─
  function setNascCriador(mmdd: string) {
    update({ nasc_criador: mmdd, signo_criador: mmdd ? (calcularSigno(mmdd)?.nome ?? '') : '' })
  }
  function setNascDestinatario(mmdd: string) {
    update({ nasc_destinatario: mmdd, signo_destinatario: mmdd ? (calcularSigno(mmdd)?.nome ?? '') : '' })
  }

  const contextTail = data.chat_estado?.momento?.messages?.slice(-2)

  // ── Input da pergunta atual ────────────────────────────────────────────────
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

    switch (currentStep.id) {
      case 'nome_destinatario':
        return wrap(
          <div className="space-y-1.5">
            <TextFieldComSkip
              value={data.nome_destinatario}
              onChange={(v) => update({ nome_destinatario: v })}
              onSubmit={() => submitAnswer(data.nome_destinatario.trim())}
              ariaLabel="Nome da pessoa especial"
              placeholder="Nome da pessoa especial"
              maxLength={100}
              sendLabel="Continuar →"
            />
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Obrigatório — é como a Ori vai se referir a ela(ele).</p>
          </div>
        )

      case 'apelido_destinatario':
        return wrap(
          <div className="space-y-1.5">
            <TextFieldComSkip
              value={data.apelido_destinatario}
              onChange={(v) => update({ apelido_destinatario: v })}
              onSubmit={() => submitAnswer(data.apelido_destinatario.trim() || '(sem apelido)')}
              onSkip={() => { update({ apelido_destinatario: '' }); submitAnswer('Pular') }}
              ariaLabel="Apelido carinhoso"
              placeholder="Ex: Mozão, Amor, Princesa…"
              maxLength={50}
            />
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Opcional — aparece pra ela(ele) na experiência.</p>
          </div>
        )

      case 'marco_zero':
        return wrap(
          <div className="space-y-2.5">
            <DateField
              value={data.marco_zero_data}
              onChange={(v) => update({ marco_zero_data: v })}
              ariaLabel="Data em que vocês se conheceram"
              max={namoroException ? undefined : hoje}
              invalid={marcoFuturo}
              hint={marcoFuturo ? 'Essa data está no futuro. Escolha quando vocês realmente se conheceram.' : 'Obrigatório'}
            />
            <button
              type="button"
              onClick={() => { if (data.marco_zero_data && !marcoFuturo) submitAnswer(formatDateDisplay(data.marco_zero_data)) }}
              disabled={!data.marco_zero_data || marcoFuturo}
              className="w-full rounded-xl py-3 text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:-translate-y-0.5"
              style={{
                backgroundColor: data.marco_zero_data && !marcoFuturo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                color: data.marco_zero_data && !marcoFuturo ? '#FFFFFF' : 'var(--wiz-muted)',
                boxShadow: data.marco_zero_data && !marcoFuturo ? '0 4px 16px rgba(201, 122, 142, 0.35)' : 'none',
              }}
            >
              Confirmar →
            </button>
          </div>
        )

      case 'nasc_criador':
        return wrap(
          <div className="space-y-2.5">
            <BirthdayPicker
              value={data.nasc_criador}
              onChange={setNascCriador}
              ariaLabelMes="Mês do seu aniversário"
              ariaLabelDia="Dia do seu aniversário"
            />
            {signoCri && (
              <div className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium" style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}>
                {signoCri.emoji} {signoCri.nome}
              </div>
            )}
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => { setNascCriador(''); submitAnswer('Pular') }} className="text-xs px-3 py-1.5 rounded-md transition-all hover:opacity-70" style={{ color: 'var(--wiz-muted)' }}>pular</button>
              {data.nasc_criador && (
                <button type="button" onClick={() => submitAnswer(formatBirthdayDisplay(data.nasc_criador))} className="flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5" style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}>Confirmar →</button>
              )}
            </div>
          </div>
        )

      case 'nasc_destinatario':
        return wrap(
          <div className="space-y-2.5">
            <BirthdayPicker
              value={data.nasc_destinatario}
              onChange={setNascDestinatario}
              ariaLabelMes="Mês de aniversário"
              ariaLabelDia="Dia de aniversário"
            />
            {signoDest && (
              <div className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium" style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}>
                {signoDest.emoji} {signoDest.nome}
              </div>
            )}
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => { setNascDestinatario(''); submitAnswer('Pular') }} className="text-xs px-3 py-1.5 rounded-md transition-all hover:opacity-70" style={{ color: 'var(--wiz-muted)' }}>pular</button>
              {data.nasc_destinatario && (
                <button type="button" onClick={() => submitAnswer(formatBirthdayDisplay(data.nasc_destinatario))} className="flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5" style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}>Confirmar →</button>
              )}
            </div>
          </div>
        )

      case 'cidade':
        return wrap(
          <CityField
            value={data.cidade_encontro}
            onChange={(v) => update({ cidade_encontro: v })}
            onSubmit={() => submitAnswer(data.cidade_encontro.trim() || '(sem cidade)')}
            onSkip={() => { update({ cidade_encontro: '' }); submitAnswer('Pular') }}
            ariaLabel="Cidade onde vocês se conheceram"
          />
        )

      case 'como_conheceram':
        return wrap(
          <TextFieldComSkip
            value={data.como_conheceram}
            onChange={(v) => update({ como_conheceram: v })}
            onSubmit={() => submitAnswer(data.como_conheceram.trim() || '(sem história)')}
            onSkip={() => { update({ como_conheceram: '' }); submitAnswer('Pular') }}
            ariaLabel="Como vocês se conheceram"
            placeholder="Conta a história do início…"
            multiline
            maxLength={300}
          />
        )

      case 'data_entrega':
        return wrap(
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <DateField value={data.data_entrega} onChange={(v) => update({ data_entrega: v })} ariaLabel="Data de entrega do presente" min={hoje} />
              </div>
              <button type="button" onClick={() => { update({ data_entrega: '' }); submitAnswer('Pular') }} className="text-xs px-3 py-2 rounded-md transition-all hover:opacity-70" style={{ color: 'var(--wiz-muted)' }}>pular</button>
              <button type="button" onClick={() => submitAnswer(data.data_entrega ? formatDateDisplay(data.data_entrega) : 'Pular')} className="text-xs px-4 py-2 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5" style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}>Confirmar →</button>
            </div>
            {countdown && <p className="text-xs font-medium" style={{ color: 'var(--wiz-rose)' }}>{countdown.text}</p>}
          </div>
        )

      case 'encerramento':
      default:
        return null
    }
  }

  return (
    <WizardShell step={2} totalSteps={TOTAL_STEPS} onBack={onBack} onSaveDraft={onSaveDraft} saving={saving}>
      <div className="flex flex-col h-[calc(100dvh-300px)] min-h-[420px]">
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
        <ChatComposer onAdvance={onNext} canAdvance={valid}>
          {renderInput()}
        </ChatComposer>
      </div>
    </WizardShell>
  )
}
