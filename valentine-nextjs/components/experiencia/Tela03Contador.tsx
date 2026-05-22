'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ExperienciaData, ConfigUniverso, MetadadosCasal } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'
import { getContadorTexto } from '@/lib/contador-textos'
import type { DataEspecialTipo } from '@/lib/contador-textos'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

interface TempoJuntos {
  anos: number; meses: number; dias: number
  horas: number; minutos: number; segundos: number
}

function calcularTempo(dataInicio: Date): TempoJuntos {
  const agora = new Date()
  const diff = agora.getTime() - dataInicio.getTime()
  if (diff < 0) return { anos: 0, meses: 0, dias: 0, horas: 0, minutos: 0, segundos: 0 }
  const anos = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))
  const meses = Math.floor((diff % (1000 * 60 * 60 * 24 * 365.25)) / (1000 * 60 * 60 * 24 * 30.44))
  const dias = Math.floor((diff % (1000 * 60 * 60 * 24 * 30.44)) / (1000 * 60 * 60 * 24))
  const horas = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const segundos = Math.floor((diff % (1000 * 60)) / 1000)
  return { anos, meses, dias, horas, minutos, segundos }
}

// Curiosidades geradas da data_especial
function gerarCuriosidades(data: Date, cidade?: string): { label: string; valor: string }[] {
  const diasSemana = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']
  const estacoes = ['Verão', 'Outono', 'Outono', 'Inverno', 'Inverno', 'Inverno', 'Primavera', 'Primavera', 'Primavera', 'Verão', 'Verão', 'Verão']
  const dia = data.getDay()
  const mes = data.getMonth()
  const diaAno = Math.floor((data.getTime() - new Date(data.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
  const curiosidades = [
    { label: 'Dia da semana', valor: diasSemana[dia] },
    { label: 'Estação', valor: estacoes[mes] },
    { label: 'Dia do ano', valor: `${diaAno}º dia de ${data.getFullYear()}` },
  ]
  if (cidade) curiosidades.push({ label: 'Local', valor: cidade })
  return curiosidades
}

export default function Tela03Contador({ data, onContinuar }: Props) {
  const { presente } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const meta = (presente.metadados_casal as MetadadosCasal) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'
  const moduloNome = universo?.microcopys.contador ?? 'Estamos juntos há'

  const tipoDado: DataEspecialTipo =
    presente.tipo_presente === 'pedido_surpresa' ? 'pedido_namoro' : 'tornamos_casal'
  const textoContador = universoId ? getContadorTexto(universoId, tipoDado) : null

  const temCuriosidades = (presente.plano_tipo ?? 1) >= 2 && (presente.modulos_ativos as Record<string, unknown>)?.curiosidades_data !== false

  const dataBase = useMemo(
    () => presente.marco_zero_data
      ? new Date(presente.marco_zero_data + 'T' + (meta.horario_encontro ?? '12:00:00'))
      : null,
    [presente.marco_zero_data, meta.horario_encontro]
  )

  const [tempo, setTempo] = useState<TempoJuntos | null>(dataBase ? calcularTempo(dataBase) : null)

  useEffect(() => {
    if (!dataBase) return
    const t = setInterval(() => setTempo(calcularTempo(dataBase)), 1000)
    return () => clearInterval(t)
  }, [dataBase])

  const dataFormatada = dataBase
    ? dataBase.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
    : null

  const curiosidades = dataBase ? gerarCuriosidades(dataBase, meta.cidade_encontro) : []

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm space-y-8">
        {textoContador?.is_teaser ? (
          /* Modo teaser — pedido de namoro ou casamento */
          <div className="text-center space-y-6">
            <p className="text-white/40 text-xs uppercase tracking-widest">{moduloNome}</p>
            <p
              className="text-lg leading-relaxed font-light italic"
              style={{ color: primaryColor }}
            >
              {textoContador.frase_abertura}
            </p>
          </div>
        ) : (
          /* Modo normal — relacionamento, aniversário, data especial */
          <>
            <div className="text-center">
              <p className="text-white/40 text-xs uppercase tracking-widest mb-2">{moduloNome}</p>
              {textoContador?.frase_abertura && (
                <p className="text-white/60 text-sm">{textoContador.frase_abertura}</p>
              )}
            </div>

            {tempo ? (
              <div
                className="rounded-2xl p-6 space-y-3"
                style={{ background: `${primaryColor}10`, border: `1px solid ${primaryColor}30` }}
              >
                {[
                  { valor: tempo.anos, label: 'ANO' + (tempo.anos !== 1 ? 'S' : '') },
                  { valor: tempo.meses, label: 'MES' + (tempo.meses !== 1 ? 'ES' : '') },
                  { valor: tempo.dias, label: 'DIA' + (tempo.dias !== 1 ? 'S' : '') },
                  { valor: tempo.horas, label: 'HORA' + (tempo.horas !== 1 ? 'S' : '') },
                  { valor: tempo.minutos, label: 'MINUTO' + (tempo.minutos !== 1 ? 'S' : '') },
                  { valor: tempo.segundos, label: 'SEGUNDO' + (tempo.segundos !== 1 ? 'S' : '') },
                ].map(({ valor, label }) => (
                  <div key={label} className="flex items-baseline justify-between">
                    <span
                      className="text-4xl font-bold tabular-nums"
                      style={{ color: primaryColor }}
                    >
                      {String(valor).padStart(2, '0')}
                    </span>
                    <span className="text-white/40 text-xs tracking-widest">{label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-white/30 text-center text-sm">Data não informada</p>
            )}

            {textoContador?.frase_fechamento && (
              <p className="text-center text-white/50 text-sm italic">
                {textoContador.frase_fechamento}
              </p>
            )}

            {dataFormatada && (
              <div className="text-center space-y-1">
                <p className="text-white/30 text-xs">Desde {dataFormatada}</p>
                {meta.cidade_encontro && (
                  <p className="text-white/20 text-xs">em {meta.cidade_encontro}</p>
                )}
              </div>
            )}
          </>
        )}

        {/* Curiosidades da data (Universo+) */}
        {temCuriosidades && curiosidades.length > 0 && (
          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-3 text-center">
              Curiosidades daquele dia
            </p>
            <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
              {curiosidades.map((c) => (
                <div
                  key={c.label}
                  className="flex-shrink-0 snap-start rounded-xl p-3 min-w-[120px] text-center"
                  style={{ background: `${primaryColor}10`, border: `1px solid ${primaryColor}20` }}
                >
                  <p className="text-white/40 text-xs mb-1">{c.label}</p>
                  <p className="text-white/80 text-sm font-medium">{c.valor}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={onContinuar}
          className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02]"
          style={{ background: primaryColor }}
        >
          Continuar ↓
        </button>
      </div>
    </section>
  )
}
