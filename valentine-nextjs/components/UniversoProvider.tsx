'use client'

import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { type ConfigUniverso, getUniverso, UNIVERSOS } from '@/lib/universos'

const UniversoContext = createContext<ConfigUniverso | null>(null)

export function useUniverso(): ConfigUniverso {
  const ctx = useContext(UniversoContext)
  if (!ctx) throw new Error('useUniverso must be used inside <UniversoProvider>')
  return ctx
}

export function useUniversoOptional(): ConfigUniverso | null {
  return useContext(UniversoContext)
}

interface UniversoProviderProps {
  universoId: string
  children: ReactNode
}

export function UniversoProvider({ universoId, children }: UniversoProviderProps) {
  const config = getUniverso(universoId) ?? UNIVERSOS.viagem

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--color-bg', config.paleta.background)
    root.style.setProperty('--color-text-primary', config.paleta.textoPrincipal)
    root.style.setProperty('--color-text-secondary', config.paleta.textoSecundario)
    root.style.setProperty('--color-cards', config.paleta.cards)
    root.style.setProperty('--color-button', config.paleta.botoes)
  }, [config.paleta])

  return (
    <UniversoContext.Provider value={config}>
      {children}
    </UniversoContext.Provider>
  )
}
