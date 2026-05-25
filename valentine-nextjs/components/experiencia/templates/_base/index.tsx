'use client'

import { useState, useMemo, useCallback } from 'react'
import type { PresenteContext, TemplateCallbacks } from '../context'
import { UNIVERSOS, type ConfigUniverso, type UniversoId } from '@/lib/universos'
import OriFloating from '../../OriFloating'

// ── Tipos base ─────────────────────────────────────────────────────────────

export interface BaseProps {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}

/** Slot de tela genérico que todo template pode montar. */
export interface TelaSlot {
  id: string
  label: string
  component: React.ComponentType<{ onContinuar: () => void }>
}

// ── Hooks compartilhados ───────────────────────────────────────────────────

/** Retorna a config do universo e cor primária derivada. */
export function useUniversoConfig(universoPrincipal: string) {
  const config = UNIVERSOS[universoPrincipal as UniversoId]
  const primaryColor = config?.paleta?.botoes ?? '#ec4899'
  const background = config?.paleta?.background ?? '#0d0d0f'
  return { config, primaryColor, background }
}

/** Monta a lista de telas dinâmicas baseado no que o criador preencheu. */
export function useSlots(ctx: PresenteContext) {
  return useMemo<string[]>(() => {
    const list: string[] = ['tela01']
    if (ctx.carta.texto) list.push('tela02')
    if (ctx.historia.marcaZero) list.push('tela03')
    if (ctx.playlist.items.length > 0) list.push('tela04')
    if (ctx.galeria.fotos.length > 0) list.push('tela05')
    if (ctx.flipCards.length > 0) list.push('tela06')
    if (ctx.linhaTempo.length > 0) list.push('tela07')
    if (ctx.extras.destino.ativo) list.push('tela08')
    if (ctx.extras.mapaEstrelas.ativo) list.push('tela09')
    if (ctx.extras.jogo.ativo) list.push('tela10')
    if (ctx.extras.proposta.ativo && !ctx.extras.proposta.jaRespondeu) list.push('tela11')
    if (
      ctx.extras.proposta.ativo &&
      ctx.extras.proposta.tipo === 'pergunta_personalizada' &&
      !ctx.extras.proposta.jaRespondeu
    ) {
      list.push('tela11b')
    }
    list.push('tela12')
    return list
  }, [ctx])
}

/** Controle de navegação entre telas. */
export function useTelaNavigation(slots: string[]) {
  const [idx, setIdx] = useState(0)
  const telaAtual = slots[idx]
  const total = slots.length
  const progresso = total > 0 ? ((idx + 1) / total) * 100 : 0

  const avancar = useCallback(() => {
    setIdx((i) => Math.min(i + 1, total - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [total])

  const voltar = useCallback(() => {
    setIdx((i) => Math.max(i - 1, 0))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const irPara = useCallback((id: string) => {
    const target = slots.indexOf(id)
    if (target >= 0) setIdx(target)
  }, [slots])

  return { idx, telaAtual, total, progresso, avancar, voltar, irPara }
}

/** Constrói os dots da barra de progresso. */
export function useDots(total: number, idx: number) {
  return useMemo(() => {
    return Array.from({ length: total }, (_, i) => ({
      active: i === idx,
      past: i < idx,
    }))
  }, [total, idx])
}

// ── Componentes base reutilizáveis ─────────────────────────────────────────

/** Barra de progresso com dots expansíveis. */
export function DotProgress({ dots, primaryColor }: { dots: ReturnType<typeof useDots>; primaryColor: string }) {
  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-1.5 py-3 px-4"
      style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)' }}
    >
      {dots.map((dot, i) => (
        <div
          key={i}
          className="rounded-full transition-all duration-300"
          style={{
            width: dot.active ? 24 : 8,
            height: 6,
            background: dot.active
              ? primaryColor
              : dot.past
                ? `${primaryColor}60`
                : 'rgba(255,255,255,0.2)',
          }}
        />
      ))}
    </div>
  )
}

/** Envolve cada tela com animação de entrada padrão. */
export function TelaWrapper({ children, tag, progresso }: { children: React.ReactNode; tag?: string; progresso: number }) {
  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden" style={{ background: '#0d0d0f' }}>
      {tag && (
        <div className="absolute top-14 left-4 text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.2)' }}>
          {tag}
        </div>
      )}
      <div className="absolute top-14 left-4 right-4 h-[3px] bg-white/10 rounded">
        <div
          className="h-full rounded transition-all duration-500"
          style={{ width: `${progresso}%`, background: 'linear-gradient(90deg, #7c3aed, #f59e0b)' }}
        />
      </div>
      <div className="flex-1 pt-20 pb-28 px-6 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  )
}

/** Botão primário padrão dos templates. */
export function BtnContinuar({ onClick, label = 'Continuar', primaryColor }: { onClick: () => void; label?: string; primaryColor: string }) {
  return (
    <button
      onClick={onClick}
      className="w-full py-5 rounded-2xl font-bold text-white text-lg transition-all hover:scale-105 active:scale-95 shadow-xl"
      style={{ background: primaryColor, boxShadow: `0 8px 30px ${primaryColor}60` }}
    >
      {label}
    </button>
  )
}

/** Ori personagem base — todo template deve ter uma instância flutuante. */
export function OriBase({ cor }: { cor: string }) {
  return <OriFloating cor={cor} />
}

// ── Template Base (referência viva) ────────────────────────────────────────

export default function TemplateBase({ ctx, callbacks }: BaseProps) {
  const { config, primaryColor, background } = useUniversoConfig(ctx.universo.principal)
  const slots = useSlots(ctx)
  const { idx, telaAtual, total, progresso, avancar } = useTelaNavigation(slots)
  const dots = useDots(total, idx)

  return (
    <div style={{ background }}>
      <DotProgress dots={dots} primaryColor={primaryColor} />

      <TelaWrapper tag={`0${idx + 1} / ${telaAtual}`} progresso={progresso}>
        <div className="text-center space-y-6">
          <h1 className="text-2xl font-bold text-white">Template Base</h1>
          <p className="text-white/60 text-sm">Universo: {config.nome}</p>
          <p className="text-white/60 text-sm">Tela atual: {telaAtual}</p>
          <BtnContinuar onClick={avancar} primaryColor={primaryColor} />
        </div>
      </TelaWrapper>

      <OriBase cor={primaryColor} />
    </div>
  )
}
