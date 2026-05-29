'use client'

import { useMemo } from 'react'
import { calcularSigno, type InfoSigno } from '@/lib/astrologia/calcularSigno'

export function useAstrologia(nascDiaMes: string): InfoSigno | null {
  return useMemo(() => {
    if (!nascDiaMes) return null
    return calcularSigno(nascDiaMes)
  }, [nascDiaMes])
}
