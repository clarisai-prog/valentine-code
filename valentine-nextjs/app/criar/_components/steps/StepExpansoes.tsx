'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WizardShell from '@/app/criar/_components/WizardShell'
import { useOriReacoes } from '@/hooks/useOriReacoes'
import { ADDON_PRECOS, } from '@/lib/presente/presenteConfig'
import { TOTAL_STEPS } from '@/app/criar/_hooks/useWizard'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const EXPANSOES = [
  {
    key: 'jornada' as const,
    emoji: '🎮',
    titulo: 'Jornada Jogável',
    preco: ADDON_PRECOS.jornada,
    ori: 'Também posso transformar essa história em uma jornada jogável… onde cada fase desbloqueia pedaços da sua mensagem.',
  },
  {
    key: 'ceu_estelar' as const,
    emoji: '🌠',
    titulo: 'Céu do Primeiro Encontro',
    preco: ADDON_PRECOS.ceu_estelar,
    ori: 'Posso mostrar exatamente como estava o céu na noite em que tudo começou.',
  },
  {
    key: 'momento_final' as const,
    emoji: '💍',
    titulo: 'Momento Final',
    preco: ADDON_PRECOS.momento_final,
    ori: 'E se essa experiência terminasse com uma pergunta impossível de esquecer?',
  },
] as const

export default function StepExpansoes({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const [expAtual, setExpAtual] = useState(0)

  const oriBase = useOriReacoes('extras', data.momento_tipo)
  const exp = EXPANSOES[expAtual]

  // Campos específicos do momento final
  const mostrarMomentoFinalCampos = exp.key === 'momento_final'

  function toggleAtivo() {
    const campo = `addon_${exp.key}` as keyof WizardData
    const val = !(data[campo] as boolean)
    if (exp.key === 'momento_final' && val) {
      // Ao ativar momento final, sugerir pergunta baseada no momento_tipo
      const perguntaDefault = gerarPerguntaDefault(data.momento_tipo, data.momento_subtipo, data.nome_destinatario)
      update({
        [campo]: true,
        momento_final_pergunta: data.momento_final_pergunta || perguntaDefault,
        momento_final_label_sim: data.momento_final_label_sim || 'Sim',
        momento_final_label_nao: data.momento_final_label_nao || 'Não',
      } as Partial<WizardData>)
    } else {
      update({ [campo]: val } as Partial<WizardData>)
    }
  }

  function avancar() {
    if (expAtual < EXPANSOES.length - 1) {
      setExpAtual((p) => p + 1)
    } else {
      onNext()
    }
  }

  function voltar() {
    if (expAtual > 0) {
      setExpAtual((p) => p - 1)
    } else {
      onBack()
    }
  }

  const ativo = data[`addon_${exp.key}` as keyof WizardData] as boolean

  return (
    <WizardShell
      step={5}
      totalSteps={TOTAL_STEPS}
      oriMessage={oriBase}
      onNext={avancar}
      onBack={voltar}
      onSaveDraft={onSaveDraft}
      saving={saving}
      nextLabel={expAtual === EXPANSOES.length - 1 ? 'Continuar para pagamento →' : 'Próxima expansão →'}
    >
      <div className="space-y-6">
        {/* Indicador de progresso das expansões */}
        <div className="flex items-center gap-2">
          {EXPANSOES.map((_, i) => (
            <div
              key={i}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                flex: 1,
                backgroundColor: i <= expAtual ? 'var(--wiz-rose)' : 'var(--wiz-border)',
              }}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={expAtual}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {/* Card da expansão */}
            <div
              className="rounded-2xl p-6 text-center space-y-4"
              style={{
                backgroundColor: 'var(--wiz-card)',
                border: '1.5px solid var(--wiz-border)',
                boxShadow: '0 4px 24px rgba(201,122,142,0.08)',
              }}
            >
              <div className="text-5xl">{exp.emoji}</div>
              <h3
                className="font-display font-bold"
                style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)', color: 'var(--wiz-text)' }}
              >
                {exp.titulo}
              </h3>

              {/* Preview mockup */}
              <PreviewMockup tipo={exp.key} ativo={ativo} data={data} />

              {/* Preço */}
              <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
                Adicionar por <span className="font-semibold" style={{ color: 'var(--wiz-rose-dark)' }}>+R${exp.preco}</span>
              </p>

              {/* Botões de ação */}
              <div className="flex flex-col gap-2.5">
                {ativo ? (
                  <>
                    <div
                      className="rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2"
                      style={{
                        backgroundColor: 'var(--wiz-rose-light)',
                        color: 'var(--wiz-rose-dark)',
                        border: '1.5px solid var(--wiz-rose)',
                      }}
                    >
                      <span>✓</span> Incluído na experiência
                    </div>
                    <button
                      onClick={toggleAtivo}
                      className="text-xs py-2 transition hover:opacity-70"
                      style={{ color: 'var(--wiz-muted)' }}
                    >
                      Remover esta expansão
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={toggleAtivo}
                      className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5"
                      style={{
                        backgroundColor: 'var(--wiz-rose)',
                        boxShadow: '0 4px 16px rgba(201,122,142,0.35)',
                      }}
                    >
                      Adicionar {exp.titulo}
                    </button>
                    <button
                      onClick={avancar}
                      className="text-xs py-2 transition hover:opacity-70"
                      style={{ color: 'var(--wiz-muted)' }}
                    >
                      Talvez depois →
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Campos especiais: Momento Final */}
            {mostrarMomentoFinalCampos && ativo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
                    Pergunta que será feita no final <span style={{ color: 'var(--wiz-rose)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    placeholder="Quer namorar comigo?"
                    value={data.momento_final_pergunta}
                    onChange={(e) => update({ momento_final_pergunta: e.target.value })}
                    className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                    style={{
                      backgroundColor: 'var(--wiz-input-bg)',
                      border: '1.5px solid var(--wiz-border)',
                      color: 'var(--wiz-text)',
                    }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
                      Label do botão &quot;Sim&quot;
                    </label>
                    <input
                      type="text"
                      maxLength={30}
                      placeholder="Sim"
                      value={data.momento_final_label_sim}
                      onChange={(e) => update({ momento_final_label_sim: e.target.value })}
                      className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                      style={{
                        backgroundColor: 'var(--wiz-input-bg)',
                        border: '1.5px solid var(--wiz-border)',
                        color: 'var(--wiz-text)',
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
                      Label do botão &quot;Não&quot;
                    </label>
                    <input
                      type="text"
                      maxLength={30}
                      placeholder="Não"
                      value={data.momento_final_label_nao}
                      onChange={(e) => update({ momento_final_label_nao: e.target.value })}
                      className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                      style={{
                        backgroundColor: 'var(--wiz-input-bg)',
                        border: '1.5px solid var(--wiz-border)',
                        color: 'var(--wiz-text)',
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Campo especial: Céu Estelar — cidade */}
            {exp.key === 'ceu_estelar' && ativo && !data.cidade_encontro && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-3"
              >
                <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
                  Qual cidade vai ser o ponto de partida desse mapa?
                </p>
                <input
                  type="text"
                  placeholder="Cidade onde vocês se conheceram"
                  value={data.cidade_encontro}
                  onChange={(e) => update({ cidade_encontro: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                  style={{
                    backgroundColor: 'var(--wiz-input-bg)',
                    border: '1.5px solid var(--wiz-rose)',
                    color: 'var(--wiz-text)',
                  }}
                />
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </WizardShell>
  )
}

/* ── Preview mockup animado (CSS puro) ─────────────────────────────────────── */

function PreviewMockup({ tipo, ativo, data }: { tipo: string; ativo: boolean; data: WizardData }) {
  // Posições geradas só após montar (init []) — Math.random() em tempo de render
  // diverge entre servidor e client e causava mismatch de hidratação (#418).
  const [starPositions, setStarPositions] = useState<
    { top: string; left: string; duration: number; delay: number }[]
  >([])
  useEffect(() => {
    setStarPositions(
      Array.from({ length: 12 }, () => ({
        top: `${15 + Math.random() * 60}%`,
        left: `${10 + Math.random() * 80}%`,
        duration: 1.5 + Math.random(),
        delay: Math.random(),
      })),
    )
  }, [])

  if (tipo === 'jornada') {
    return (
      <div className="relative h-32 rounded-xl overflow-hidden flex items-end justify-center gap-6 pb-4" style={{ background: 'linear-gradient(180deg, #1a0a10 0%, #2d1b22 100%)' }}>
        {/* Plataformas */}
        <div className="w-12 h-2 rounded-full" style={{ backgroundColor: 'var(--wiz-rose)', opacity: 0.6 }} />
        <div className="w-12 h-2 rounded-full mb-6" style={{ backgroundColor: 'var(--wiz-gold)', opacity: 0.6 }} />
        <div className="w-12 h-2 rounded-full" style={{ backgroundColor: 'var(--wiz-rose)', opacity: 0.6 }} />
        {/* Personagem */}
        <motion.div
          animate={ativo ? { y: [0, -24, 0] } : { y: 0 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-2xl"
        >
          🧑‍🚀
        </motion.div>
        {/* Carta desbloqueando */}
        {ativo && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="absolute top-3 right-3 text-xl"
          >
            💌
          </motion.div>
        )}
      </div>
    )
  }

  if (tipo === 'ceu_estelar') {
    return (
      <div className="relative h-32 rounded-xl overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(180deg, #0d0410 0%, #1a0a1e 100%)' }}>
        {/* Estrelas */}
        {starPositions.map((pos, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white"
            style={{ top: pos.top, left: pos.left }}
            animate={ativo ? { opacity: [0.3, 1, 0.3] } : { opacity: 0.3 }}
            transition={{ duration: pos.duration, repeat: Infinity, delay: pos.delay }}
          />
        ))}
        <div className="text-center z-10">
          <p className="text-[10px] text-white/60">{data.cidade_encontro || 'Cidade do encontro'}</p>
          <p className="text-xs text-white/80">{data.marco_zero_data || 'Data especial'}</p>
        </div>
      </div>
    )
  }

  if (tipo === 'momento_final') {
    return (
      <div className="relative h-32 rounded-xl overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(180deg, #1a0a10 0%, #2d1b22 100%)' }}>
        <div className="text-center space-y-2">
          <p className="text-xs text-white/70 px-4 line-clamp-1">
            {data.momento_final_pergunta || 'A pergunta que mudará tudo…'}
          </p>
          <motion.button
            animate={ativo ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="px-4 py-1.5 rounded-full text-xs font-medium"
            style={{ backgroundColor: 'var(--wiz-rose)', color: '#fff' }}
          >
            {data.momento_final_label_sim || 'Sim'}
          </motion.button>
        </div>
      </div>
    )
  }

  return null
}

function gerarPerguntaDefault(momentoTipo: string, subtipo: string, nome: string): string {
  if (momentoTipo === 'pedido_especial') {
    if (subtipo === 'namoro') return nome ? `Quer namorar comigo, ${nome}?` : 'Quer namorar comigo?'
    if (subtipo === 'casamento') return nome ? `${nome}, quer casar comigo?` : 'Quer casar comigo?'
    if (subtipo === 'desculpas') return 'Me perdoa?'
    if (subtipo === 'reconciliacao') return 'Quer tentar de novo?'
    return nome ? `Tenho algo importante para te perguntar, ${nome}…` : 'Tenho algo importante para te perguntar…'
  }
  if (momentoTipo === 'comemorar_data') {
    return nome ? `${nome}, quer celebrar comigo para sempre?` : 'Quer celebrar comigo para sempre?'
  }
  return nome ? `Tenho uma surpresa para você, ${nome}…` : 'Tenho uma surpresa para você…'
}
