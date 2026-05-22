'use client'

import { useState } from 'react'
import type { ExperienciaData, ConfigUniverso, ModulosAtivos } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'
import { cn } from '@/lib/utils'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

export default function Tela11bPergunta({ data, onContinuar }: Props) {
  const { presente } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'

  const modulos = (presente.modulos_ativos as ModulosAtivos) ?? {}
  const pg = modulos.pergunta_personalizada

  const [respondido, setRespondido] = useState(false)
  const [resposta, setResposta] = useState('')
  const [opcaoSelecionada, setOpcaoSelecionada] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  if (!pg?.ativa || !pg.pergunta) return null

  async function enviar() {
    if (!pg) return
    const texto = pg.formato === 'multipla_escolha' ? (opcaoSelecionada ?? '') : resposta
    if (!texto.trim()) return
    setSalvando(true)
    try {
      await fetch('/api/respostas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presente_id: presente.id, formato: pg.formato, resposta: texto }),
      })
    } catch { /* ignore */ } finally {
      setSalvando(false)
      setRespondido(true)
    }
  }

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm space-y-8 text-center">
        <div>
          <p className="text-white/40 text-xs uppercase tracking-widest mb-3">Uma pergunta especial</p>
          <p className="text-xl font-bold text-white leading-relaxed">{pg.pergunta}</p>
        </div>

        {!respondido ? (
          <>
            {pg.formato === 'sim_nao' && (
              <div className="grid grid-cols-2 gap-3">
                {['Sim 💚', 'Não 🤍'].map((op) => (
                  <button
                    key={op}
                    onClick={() => { setResposta(op.split(' ')[0]); setRespondido(false) }}
                    className={cn(
                      'py-4 rounded-2xl font-semibold transition',
                      resposta === op.split(' ')[0]
                        ? 'text-white'
                        : 'bg-white/5 text-white/50'
                    )}
                    style={resposta === op.split(' ')[0] ? { background: primaryColor } : undefined}
                  >
                    {op}
                  </button>
                ))}
              </div>
            )}

            {pg.formato === 'texto_livre' && (
              <textarea
                rows={4}
                maxLength={500}
                placeholder="Escreva aqui…"
                value={resposta}
                onChange={(e) => setResposta(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none resize-none"
              />
            )}

            {pg.formato === 'multipla_escolha' && pg.opcoes.length > 0 && (
              <div className="space-y-2">
                {pg.opcoes.map((op) => (
                  <button
                    key={op.texto}
                    onClick={() => setOpcaoSelecionada(op.texto)}
                    className={cn(
                      'w-full py-3 rounded-xl text-sm font-medium transition text-left px-4',
                      opcaoSelecionada === op.texto
                        ? 'text-white'
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    )}
                    style={opcaoSelecionada === op.texto ? { background: primaryColor } : undefined}
                  >
                    {op.texto}
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={enviar}
              disabled={salvando || (!resposta && !opcaoSelecionada)}
              className="w-full py-4 rounded-2xl font-semibold text-white transition disabled:opacity-40"
              style={{ background: primaryColor }}
            >
              {salvando ? 'Enviando…' : 'Enviar resposta'}
            </button>
          </>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <p className="text-white/70 text-sm">
              {pg.mensagem_pos || 'Ori guardou sua resposta com carinho. 💌'}
            </p>
            <button
              onClick={onContinuar}
              className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02]"
              style={{ background: primaryColor }}
            >
              Continuar ↓
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
