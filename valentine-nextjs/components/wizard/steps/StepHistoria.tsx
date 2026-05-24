'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WizardShell from '@/components/wizard/WizardShell'
import { useAstrologia } from '@/hooks/useAstrologia'
import { useOriReacoes } from '@/hooks/useOriReacoes'
import { useProfile } from '@/hooks/useProfile'
import { TOTAL_STEPS, type WizardData } from '@/hooks/useWizard'

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  saving?: boolean
}

const REACOES_COMO_CONHECERAM = [
  'As melhores histórias quase sempre começam sem aviso…',
  'Então foi aí que tudo começou.',
  'Que início bonito de se imaginar.',
  'Parece que o universo sabia o que estava fazendo.',
  'Cada detalhe importa mais do que parece.',
]

function countdownInfo(dateStr: string): { text: string; urgency: 'proximo' | 'breve' | 'futuro' | null } | null {
  if (!dateStr) return null
  const target = new Date(`${dateStr}T00:00:00`)
  const now = new Date()
  const diff = target.getTime() - now.getTime()
  if (isNaN(diff) || diff < 0) return null
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return { text: 'Hoje! 🎉', urgency: 'proximo' }
  if (days === 1) return { text: 'Amanhã 🌅', urgency: 'proximo' }
  if (days < 7) return { text: `Em ${days} dias`, urgency: 'proximo' }
  if (days <= 30) return { text: `Em ${days} dias`, urgency: 'breve' }
  return { text: `Em ${days} dias`, urgency: 'futuro' }
}

function oriReacaoCountdown(urgency: 'proximo' | 'breve' | 'futuro'): string {
  switch (urgency) {
    case 'proximo':
      return 'Então está chegando… vamos deixar tudo pronto.'
    case 'breve':
      return 'Ainda dá tempo de caprichar em cada detalhe.'
    case 'futuro':
      return 'Temos espaço para construir algo incrível.'
  }
}

const inputClass = 'w-full rounded-xl px-4 py-3 text-sm outline-none transition-all'
const fieldStyle: React.CSSProperties = {
  backgroundColor: 'var(--wiz-input-bg)',
  border: '1.5px solid var(--wiz-border)',
  color: 'var(--wiz-text)',
}

export default function StepHistoria({ data, update, onNext, onBack, saving }: Props) {
  const profile = useProfile()

  // Selects de aniversário — derivados do formato MM-DD armazenado no wizard
  const [criMes, setCriMes] = useState(() => data.nasc_criador?.split('-')[0] ?? '')
  const [criDia, setCriDia] = useState(() => data.nasc_criador?.split('-')[1] ?? '')
  const [destMes, setDestMes] = useState(() => data.nasc_destinatario?.split('-')[0] ?? '')
  const [destDia, setDestDia] = useState(() => data.nasc_destinatario?.split('-')[1] ?? '')

  function handleCriMes(mes: string) {
    setCriMes(mes)
    update({ nasc_criador: mes && criDia ? `${mes}-${criDia}` : '' })
  }
  function handleCriDia(dia: string) {
    setCriDia(dia)
    update({ nasc_criador: criMes && dia ? `${criMes}-${dia}` : '' })
  }
  function handleDestMes(mes: string) {
    setDestMes(mes)
    update({ nasc_destinatario: mes && destDia ? `${mes}-${destDia}` : '' })
  }
  function handleDestDia(dia: string) {
    setDestDia(dia)
    update({ nasc_destinatario: destMes && dia ? `${destMes}-${dia}` : '' })
  }

  const signoDest = useAstrologia(data.nasc_destinatario)
  const signoCri = useAstrologia(data.nasc_criador)

  const [comoConheceramCount, setComoConheceramCount] = useState(0)
  const [savedProfileMsg, setSavedProfileMsg] = useState(false)
  const [marcoTouched, setMarcoTouched] = useState(false)

  // Pré-preencher do perfil ao carregar (executa uma única vez)
  const didPrefill = useRef(false)
  useEffect(() => {
    if (profile.loading || didPrefill.current) return
    didPrefill.current = true
    const patch: Partial<WizardData> = {}
    if (!data.nome_criador && profile.fullName) patch.nome_criador = profile.fullName
    if (!data.nasc_criador && profile.nascDiaMes) {
      patch.nasc_criador = profile.nascDiaMes
      const [mm = '', dd = ''] = profile.nascDiaMes.split('-')
      setCriMes(mm)
      setCriDia(dd)
    }
    if (Object.keys(patch).length > 0) update(patch)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.loading, profile.fullName, profile.nascDiaMes])

  // Reação rotativa ao como_conheceram
  useEffect(() => {
    if (!data.como_conheceram || data.como_conheceram.length < 10) return
    const idx = data.como_conheceram.length % REACOES_COMO_CONHECERAM.length
    setComoConheceramCount(idx)
  }, [data.como_conheceram])

  const countdown = useMemo(() => countdownInfo(data.data_entrega), [data.data_entrega])

  // Construir mensagem Ori
  const oriBase = useOriReacoes('historia', data.momento_tipo)
  const oriMsg = useMemo(() => {
    const parts: string[] = [oriBase]
    if (data.como_conheceram && data.como_conheceram.length >= 10) {
      parts.push(REACOES_COMO_CONHECERAM[comoConheceramCount])
    }
    if (countdown?.urgency) {
      parts.push(oriReacaoCountdown(countdown.urgency))
    }
    return parts.join(' ')
  }, [oriBase, comoConheceramCount, countdown, data.como_conheceram])

  const valid =
    data.nome_destinatario.trim().length >= 2 &&
    data.marco_zero_data.trim().length > 0

  // Salvar no perfil se nome_criador ou nasc_criador foram editados
  async function handleNext() {
    if (profile.email && (data.nome_criador !== profile.fullName || data.nasc_criador !== profile.nascDiaMes)) {
      try {
        await fetch('/api/auth/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            full_name: data.nome_criador || undefined,
            nasc_dia_mes: data.nasc_criador || undefined,
          }),
        })
        setSavedProfileMsg(true)
        setTimeout(() => setSavedProfileMsg(false), 3000)
      } catch { /* ignore */ }
    }
    onNext()
  }

  return (
    <WizardShell
      step={2}
      totalSteps={TOTAL_STEPS}
      oriMessage={oriMsg}
      onNext={handleNext}
      onBack={onBack}
      nextDisabled={!valid}
      saving={saving}
      nextLabel="Continuar →"
    >
      <h2
        className="font-bold mb-6"
        style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.5rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
      >
        A{' '}
        <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
          história
        </span>{' '}
        de vocês
      </h2>

      <div className="space-y-5">
        {/* Bloco A — Criador (pré-preenchido do perfil) */}
        <div
          className="rounded-xl p-4 space-y-4"
          style={{ background: 'rgba(201,122,142,0.06)', border: '1px dashed var(--wiz-border)' }}
        >
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--wiz-muted)' }}>
            Sobre você
          </p>

          <div>
            <label id="label-nome-criador" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
              Seu nome
            </label>
            <input
              type="text"
              placeholder="Como você se chama?"
              maxLength={100}
              value={data.nome_criador}
              onChange={(e) => update({ nome_criador: e.target.value })}
              className={inputClass}
              style={fieldStyle}
              aria-describedby="label-nome-criador"
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
              Seu aniversário <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
            </label>
            <div className="flex gap-2">
              <select
                value={criMes}
                onChange={(e) => handleCriMes(e.target.value)}
                className={inputClass}
                style={fieldStyle}
                aria-label="Mês do seu aniversário"
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
              >
                <option value="">Mês</option>
                {MESES.map((m, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{m}</option>
                ))}
              </select>
              <select
                value={criDia}
                onChange={(e) => handleCriDia(e.target.value)}
                className={inputClass + ' w-24'}
                style={fieldStyle}
                aria-label="Dia do seu aniversário"
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
              >
                <option value="">Dia</option>
                {Array.from({ length: 31 }, (_, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>
                ))}
              </select>
            </div>
            {signoCri && (
              <div
                className="mt-1.5 flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium"
                style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
              >
                {signoCri.emoji} {signoCri.nome}
              </div>
            )}
          </div>

          <AnimatePresence>
            {savedProfileMsg && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs"
                style={{ color: 'var(--wiz-rose)' }}
              >
                Perfil atualizado ✓
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Bloco B — Destinatário */}
        <div
          className="rounded-xl p-4 space-y-4"
          style={{ background: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
        >
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--wiz-muted)' }}>
            Quem vai receber
          </p>

          {/* Nome */}
          <div>
            <label id="label-nome-dest" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
              Nome completo <span style={{ color: 'var(--wiz-rose)' }}>*</span>
            </label>
            <input
              type="text"
              placeholder="Nome da pessoa especial"
              maxLength={100}
              value={data.nome_destinatario}
              onChange={(e) => update({ nome_destinatario: e.target.value })}
              className={inputClass}
              style={fieldStyle}
              aria-required="true"
              aria-invalid={data.nome_destinatario.trim().length < 2}
              aria-describedby="label-nome-dest erro-nome-dest"
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
            />
            {data.nome_destinatario.trim().length > 0 && data.nome_destinatario.trim().length < 2 && (
              <p id="erro-nome-dest" className="text-xs mt-1" role="alert" style={{ color: 'var(--wiz-rose)' }}>
                Digite pelo menos 2 caracteres.
              </p>
            )}
          </div>

          {/* Apelido */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
              Apelido carinhoso <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
            </label>
            <input
              type="text"
              placeholder="Ex: Mozão, Amor, Princesa..."
              maxLength={50}
              value={data.apelido_destinatario}
              onChange={(e) => update({ apelido_destinatario: e.target.value })}
              className={inputClass}
              style={fieldStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
            />
          </div>

          {/* Data nascimento destinatário */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
              Aniversário <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
            </label>
            <div className="flex gap-2">
              <select
                value={destMes}
                onChange={(e) => handleDestMes(e.target.value)}
                className={inputClass}
                style={fieldStyle}
                aria-label="Mês de aniversário"
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
              >
                <option value="">Mês</option>
                {MESES.map((m, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{m}</option>
                ))}
              </select>
              <select
                value={destDia}
                onChange={(e) => handleDestDia(e.target.value)}
                className={inputClass + ' w-24'}
                style={fieldStyle}
                aria-label="Dia de aniversário"
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
              >
                <option value="">Dia</option>
                {Array.from({ length: 31 }, (_, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>
                ))}
              </select>
            </div>
            {signoDest && (
              <div
                className="mt-1.5 flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium"
                style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
              >
                {signoDest.emoji} {signoDest.nome}
              </div>
            )}
          </div>

          {/* Datas */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label id="label-marco" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
                Data em que tudo começou <span style={{ color: 'var(--wiz-rose)' }}>*</span>
              </label>
              <input
                type="date"
                className={inputClass}
                style={{ ...fieldStyle, colorScheme: 'light' }}
                value={data.marco_zero_data}
                onChange={(e) => { update({ marco_zero_data: e.target.value }); setMarcoTouched(true) }}
                onBlur={() => setMarcoTouched(true)}
                aria-required="true"
                aria-invalid={marcoTouched && !data.marco_zero_data}
                aria-describedby="label-marco erro-marco"
              />
              {marcoTouched && !data.marco_zero_data && (
                <p id="erro-marco" className="text-xs mt-1" role="alert" style={{ color: 'var(--wiz-rose)' }}>
                  Selecione a data em que vocês se conheceram.
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
                Data da surpresa <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
              </label>
              <input
                type="date"
                className={inputClass}
                style={{ ...fieldStyle, colorScheme: 'light' }}
                value={data.data_entrega}
                onChange={(e) => update({ data_entrega: e.target.value })}
              />
              {countdown && (
                <p className="text-xs mt-1 font-medium" style={{ color: 'var(--wiz-rose)' }}>
                  {countdown.text}
                </p>
              )}
            </div>
          </div>

          {/* Cidade */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
              Cidade onde se conheceram <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
            </label>
            <input
              type="text"
              placeholder="Ex: São Paulo, Rio de Janeiro..."
              maxLength={100}
              value={data.cidade_encontro}
              onChange={(e) => update({ cidade_encontro: e.target.value })}
              className={inputClass}
              style={fieldStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
            />
          </div>

          {/* Como se conheceram */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
              Como vocês se conheceram? <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
            </label>
            <textarea
              rows={3}
              placeholder="Conta a história do início..."
              maxLength={300}
              value={data.como_conheceram}
              onChange={(e) => update({ como_conheceram: e.target.value })}
              className={inputClass + ' resize-none'}
              style={fieldStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--wiz-muted)' }}>
              {data.como_conheceram.length}/300
            </p>
          </div>
        </div>
      </div>
    </WizardShell>
  )
}
