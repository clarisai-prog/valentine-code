'use client'

import { useMemo } from 'react'
import { getOriReacao } from '@/lib/ori/oriReacoes'
import type { MomentoTipo } from '@/lib/presente/wizardtypes'

type StepId =
  | 'inicio' | 'destino' | 'universo' | 'historia'
  | 'cartas' | 'galeria' | 'playlist' | 'extras' | 'resumo' | 'checkout'

export function useOriReacoes(step: StepId, momentoTipo?: MomentoTipo | ''): string {
  return useMemo(
    () => getOriReacao(step, momentoTipo),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step, momentoTipo],
  )
}
