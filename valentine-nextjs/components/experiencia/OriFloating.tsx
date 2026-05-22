'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface Props {
  emoji?: string
  mensagem?: string
  cor?: string
}

export default function OriFloating({ emoji = '✦', mensagem, cor = '#ec4899' }: Props) {
  const [mostrarMsg, setMostrarMsg] = useState(false)

  return (
    <div className="fixed bottom-6 right-4 z-50 flex flex-col items-end gap-2">
      {mostrarMsg && mensagem && (
        <div
          className="max-w-[200px] rounded-2xl rounded-br-none px-3 py-2 text-xs text-white/90 shadow-lg animate-fade-in"
          style={{ background: `${cor}dd` }}
        >
          {mensagem}
        </div>
      )}
      <button
        onClick={() => setMostrarMsg((v) => !v)}
        className={cn(
          'w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-xl transition-transform hover:scale-110 active:scale-95',
        )}
        style={{ background: `${cor}30`, border: `2px solid ${cor}60` }}
      >
        {emoji}
      </button>
    </div>
  )
}
