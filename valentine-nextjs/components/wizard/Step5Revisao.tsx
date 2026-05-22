'use client'

import { useState } from 'react'
import WizardShell from './WizardShell'
import type { WizardData } from '@/hooks/useWizard'
import { cn } from '@/lib/utils'
import { UNIVERSOS } from '@/lib/universos'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onNext: () => void
  onBack: () => void
  goTo: (step: number) => void
  saving?: boolean
}

// Plano mínimo por módulo
const PLANO_MINIMO: Record<string, number> = {
  galeria: 1, playlist: 1, carta_final: 1,
  flip_cards: 2, curiosidades_data: 2, linha_do_tempo: 2, modo_destino: 2,
  conquistas: 2, pergunta_personalizada: 2, mapa_estrelas: 3, proposta: 3,
}

const PLANO_NOMES: Record<number, string> = {
  1: 'Essencial', 2: 'Universo', 3: 'Amor Eterno',
}

function ModuloToggle({
  label, ativo, onToggle, locked, lockMsg, children,
}: {
  label: string
  ativo: boolean
  onToggle?: () => void
  locked?: boolean
  lockMsg?: string
  children?: React.ReactNode
}) {
  return (
    <div className={cn('border rounded-xl p-4 transition', ativo && !locked ? 'border-white/20 bg-white/5' : 'border-white/5')}>
      <div className="flex items-center justify-between">
        <span className={cn('text-sm', locked ? 'text-white/30' : 'text-white/80')}>{label}</span>
        {locked ? (
          <span className="text-xs text-white/30 flex items-center gap-1">
            🔒 {lockMsg}
          </span>
        ) : onToggle ? (
          <button
            onClick={onToggle}
            className={cn(
              'w-10 h-5 rounded-full transition relative',
              ativo ? 'bg-pink-500' : 'bg-white/10'
            )}
          >
            <span className={cn(
              'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all',
              ativo ? 'left-5' : 'left-0.5'
            )} />
          </button>
        ) : (
          <span className="text-xs text-white/30">sempre ativo</span>
        )}
      </div>
      {ativo && !locked && children && (
        <div className="mt-3">{children}</div>
      )}
    </div>
  )
}

export default function Step5Revisao({ data, update, presenteId, onNext, onBack, goTo, saving }: Props) {
  const plano = data.plano_tipo
  const m = data.modulos_ativos
  const universo = data.config_universo.universo_principal
    ? UNIVERSOS[data.config_universo.universo_principal]
    : null

  function toggleModulo(key: keyof typeof m) {
    const val = m[key]
    const atual = typeof val === 'boolean' ? val : (val as { ativa: boolean }).ativa
    if (key === 'carta_final') {
      update({ modulos_ativos: { ...m, carta_final: { ...m.carta_final, ativa: !atual } } })
    } else if (key === 'pergunta_personalizada') {
      update({ modulos_ativos: { ...m, pergunta_personalizada: { ...m.pergunta_personalizada, ativa: !atual } } })
    } else {
      update({ modulos_ativos: { ...m, [key]: !atual } })
    }
  }

  const isLocked = (key: string) => plano < (PLANO_MINIMO[key] ?? 1)

  function addMarco() {
    update({ linha_tempo: [...data.linha_tempo, { data_marco: '', titulo_evento: '' }] })
  }

  function updateMarco(i: number, patch: Partial<WizardData['linha_tempo'][0]>) {
    const next = [...data.linha_tempo]
    next[i] = { ...next[i], ...patch }
    update({ linha_tempo: next })
  }

  function removeMarco(i: number) {
    update({ linha_tempo: data.linha_tempo.filter((_, idx) => idx !== i) })
  }

  function addConquista() {
    if (data.conquistas_personalizadas.length >= 5) return
    update({ conquistas_personalizadas: [...data.conquistas_personalizadas, { titulo_conquista: '' }] })
  }

  const [loadingSugestaoFinal, setLoadingSugestaoFinal] = useState(false)

  async function sugestaoCartaFinal() {
    if (!presenteId) return
    setLoadingSugestaoFinal(true)
    try {
      const res = await fetch('/api/wizard/sugestao-carta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presente_id: presenteId, tipo: 'final' }),
      })
      const json = await res.json()
      if (res.ok && json.sugestao) {
        update({ modulos_ativos: { ...m, carta_final: { ...m.carta_final, texto: json.sugestao } } })
      }
    } finally {
      setLoadingSugestaoFinal(false)
    }
  }

  return (
    <WizardShell
      step={5}
      totalSteps={6}
      oriMessage="Já encontrei detalhes suficientes para criar o universo de vocês. Veja o que preparamos."
      onNext={onNext}
      onBack={onBack}
      nextLabel="Criar meu universo →"
      saving={saving}
    >
      <h2 className="text-xl font-bold text-white mb-6">Revisão e módulos</h2>

      <div className="space-y-6">
        {/* Resumo */}
        <div className="bg-white/5 rounded-xl p-4 space-y-2 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-white/50">Para</span>
            <span className="text-white font-medium">{data.nome_destinatario || '—'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-white/50">De</span>
            <span className="text-white font-medium">{data.nome_criador || '—'}</span>
          </div>
          {universo && (
            <div className="flex justify-between items-center">
              <span className="text-white/50">Universo</span>
              <span className="text-white font-medium">{universo.emoji} {universo.nome}</span>
            </div>
          )}
          <div className="flex justify-between items-center">
            <span className="text-white/50">Carta</span>
            <span className="text-white font-medium">{data.carta_texto ? '✅ Lacrada' : '—'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-white/50">Fotos</span>
            <span className="text-white font-medium">{data.fotos_ids.length} foto(s)</span>
          </div>
          <button
            onClick={() => goTo(1)}
            className="text-xs text-pink-400 hover:text-pink-300 mt-1"
          >
            ✏️ Editar dados
          </button>
        </div>

        {/* Módulos */}
        <div>
          <p className="text-sm text-white/60 mb-3">
            Módulos da experiência
            <span className="text-white/30 text-xs ml-1">Plano: {PLANO_NOMES[plano]}</span>
          </p>

          <div className="space-y-2">
            {/* Sempre ativos */}
            <ModuloToggle label="Carta de abertura" ativo={true}>
              <p className="text-xs text-white/30">Sempre lacrada na abertura da experiência.</p>
            </ModuloToggle>

            <ModuloToggle label="Contador ao vivo" ativo={true}>
              <p className="text-xs text-white/30">Conta o tempo desde {data.marco_zero_data || 'a data escolhida'}.</p>
            </ModuloToggle>

            {/* Toggleáveis — todos os planos */}
            <ModuloToggle
              label="Galeria de fotos"
              ativo={m.galeria}
              onToggle={() => toggleModulo('galeria')}
            />

            <ModuloToggle
              label="Playlist"
              ativo={m.playlist}
              onToggle={() => toggleModulo('playlist')}
            />

            <ModuloToggle
              label="Carta final"
              ativo={m.carta_final.ativa}
              onToggle={() => toggleModulo('carta_final')}
            >
              <button
                onClick={sugestaoCartaFinal}
                disabled={loadingSugestaoFinal}
                className="w-full bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-lg py-2 text-sm mb-2"
              >
                {loadingSugestaoFinal ? '✦ Gerando…' : '✦ Sugestão do Ori'}
              </button>
              <textarea
                rows={5}
                maxLength={5000}
                placeholder="Texto de encerramento da experiência…"
                value={m.carta_final.texto}
                onChange={(e) => update({ modulos_ativos: { ...m, carta_final: { ...m.carta_final, texto: e.target.value } } })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition resize-none"
              />
              <input
                type="text"
                maxLength={100}
                placeholder="Assinatura (opcional)"
                value={m.carta_final.assinatura}
                onChange={(e) => update({ modulos_ativos: { ...m, carta_final: { ...m.carta_final, assinatura: e.target.value } } })}
                className="w-full mt-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
              />
            </ModuloToggle>

            {/* Plano 2+ */}
            <ModuloToggle
              label="Flip Cards (Fragmentos)"
              ativo={m.flip_cards}
              onToggle={isLocked('flip_cards') ? undefined : () => toggleModulo('flip_cards')}
              locked={isLocked('flip_cards')}
              lockMsg={`Plano ${PLANO_NOMES[2]}`}
            />

            <ModuloToggle
              label="Curiosidades da data"
              ativo={m.curiosidades_data}
              onToggle={isLocked('curiosidades_data') ? undefined : () => toggleModulo('curiosidades_data')}
              locked={isLocked('curiosidades_data')}
              lockMsg={`Plano ${PLANO_NOMES[2]}`}
            />

            <ModuloToggle
              label="Medidor de compatibilidade"
              ativo={m.modo_destino}
              onToggle={isLocked('modo_destino') ? undefined : () => toggleModulo('modo_destino')}
              locked={isLocked('modo_destino')}
              lockMsg={`Plano ${PLANO_NOMES[2]}`}
            />

            <ModuloToggle
              label="Linha do tempo"
              ativo={m.linha_do_tempo}
              onToggle={isLocked('linha_do_tempo') ? undefined : () => toggleModulo('linha_do_tempo')}
              locked={isLocked('linha_do_tempo')}
              lockMsg={`Plano ${PLANO_NOMES[2]}`}
            >
              <div className="space-y-2">
                {data.linha_tempo.map((marco, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Data (ex: Jun 2022)"
                      maxLength={30}
                      value={marco.data_marco}
                      onChange={(e) => updateMarco(i, { data_marco: e.target.value })}
                      className="w-28 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Evento"
                      maxLength={200}
                      value={marco.titulo_evento}
                      onChange={(e) => updateMarco(i, { titulo_evento: e.target.value })}
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none"
                    />
                    <button onClick={() => removeMarco(i)} className="text-white/30 hover:text-red-400 text-xs px-1">×</button>
                  </div>
                ))}
                {data.linha_tempo.length < 10 && (
                  <button onClick={addMarco} className="text-xs text-pink-400 hover:text-pink-300">
                    + Adicionar marco
                  </button>
                )}
              </div>
            </ModuloToggle>

            <ModuloToggle
              label="Conquistas"
              ativo={m.conquistas}
              onToggle={isLocked('conquistas') ? undefined : () => toggleModulo('conquistas')}
              locked={isLocked('conquistas')}
              lockMsg={`Plano ${PLANO_NOMES[2]}`}
            >
              <div className="space-y-2">
                {data.conquistas_personalizadas.map((c, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ex: Primeira viagem juntos"
                      maxLength={200}
                      value={c.titulo_conquista}
                      onChange={(e) => {
                        const next = [...data.conquistas_personalizadas]
                        next[i] = { titulo_conquista: e.target.value }
                        update({ conquistas_personalizadas: next })
                      }}
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none"
                    />
                    <button
                      onClick={() => update({ conquistas_personalizadas: data.conquistas_personalizadas.filter((_, idx) => idx !== i) })}
                      className="text-white/30 hover:text-red-400 text-xs px-1"
                    >×</button>
                  </div>
                ))}
                {data.conquistas_personalizadas.length < 5 && (
                  <button onClick={addConquista} className="text-xs text-pink-400 hover:text-pink-300">
                    + Adicionar conquista personalizada
                  </button>
                )}
              </div>
            </ModuloToggle>

            <ModuloToggle
              label="Pergunta personalizada"
              ativo={m.pergunta_personalizada.ativa}
              onToggle={isLocked('pergunta_personalizada') ? undefined : () => {
                if (m.proposta) return // mutuamente exclusivo
                toggleModulo('pergunta_personalizada')
              }}
              locked={isLocked('pergunta_personalizada')}
              lockMsg={`Plano ${PLANO_NOMES[2]}`}
            >
              <input
                type="text"
                placeholder="Qual é a sua pergunta?"
                maxLength={500}
                value={m.pergunta_personalizada.pergunta}
                onChange={(e) => update({ modulos_ativos: { ...m, pergunta_personalizada: { ...m.pergunta_personalizada, pergunta: e.target.value } } })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none mb-2"
              />
              <div className="flex gap-2 mb-2">
                {(['sim_nao', 'texto_livre', 'multipla_escolha'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => update({ modulos_ativos: { ...m, pergunta_personalizada: { ...m.pergunta_personalizada, formato: f } } })}
                    className={cn(
                      'text-xs px-2 py-1 rounded-lg transition',
                      m.pergunta_personalizada.formato === f ? 'bg-pink-500 text-white' : 'bg-white/5 text-white/40'
                    )}
                  >
                    {f === 'sim_nao' ? 'Sim/Não' : f === 'texto_livre' ? 'Texto livre' : 'Múltipla escolha'}
                  </button>
                ))}
              </div>
            </ModuloToggle>

            {/* Plano 3 */}
            <ModuloToggle
              label="Mapa estelar"
              ativo={m.mapa_estrelas}
              onToggle={isLocked('mapa_estrelas') ? undefined : () => toggleModulo('mapa_estrelas')}
              locked={isLocked('mapa_estrelas')}
              lockMsg={`Plano ${PLANO_NOMES[3]}`}
            />

            <ModuloToggle
              label="Proposta Sim/Não 💍"
              ativo={m.proposta}
              onToggle={isLocked('proposta') ? undefined : () => {
                if (!m.proposta && m.pergunta_personalizada.ativa) {
                  update({ modulos_ativos: { ...m, proposta: true, pergunta_personalizada: { ...m.pergunta_personalizada, ativa: false } } })
                } else {
                  toggleModulo('proposta')
                }
              }}
              locked={isLocked('proposta')}
              lockMsg={`Plano ${PLANO_NOMES[3]}`}
            >
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Pergunta da proposta"
                  maxLength={500}
                  value={data.proposta.pergunta}
                  onChange={(e) => update({ proposta: { ...data.proposta, pergunta: e.target.value } })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Botão Sim"
                    maxLength={100}
                    value={data.proposta.label_sim}
                    onChange={(e) => update({ proposta: { ...data.proposta, label_sim: e.target.value } })}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Botão Não (bem-humorado)"
                    maxLength={100}
                    value={data.proposta.label_nao}
                    onChange={(e) => update({ proposta: { ...data.proposta, label_nao: e.target.value } })}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none"
                  />
                </div>
              </div>
            </ModuloToggle>
          </div>
        </div>

        <p className="text-xs text-white/30 text-center">
          Seu rascunho está salvo. Você será redirecionado ao checkout.
        </p>
      </div>
    </WizardShell>
  )
}
