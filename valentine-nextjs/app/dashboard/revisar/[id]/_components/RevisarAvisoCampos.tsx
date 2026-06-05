'use client'

import { useState } from 'react'
import { CamposAbertoBanner, CamposAbertoModal } from '@/app/dashboard/_components/CamposAbertoAviso'
import { mensagemCamposAberto } from '@/lib/presente/camposEmAberto'

// Ilha client p/ o aviso de campos em aberto na tela de Revisão (CreatorReview é
// server). Recebe a lista já calculada (serializável) + o nome do destinatário.
// Informativo: o próprio editor de revisão é onde o criador completa.
export default function RevisarAvisoCampos({ campos, nomeDestinatario }: { campos: string[]; nomeDestinatario: string }) {
  const [open, setOpen] = useState(false)
  if (campos.length === 0) return null
  return (
    <div className="mb-6">
      <CamposAbertoBanner campos={campos} onAbrir={() => setOpen(true)} />
      {open && (
        <CamposAbertoModal
          mensagem={mensagemCamposAberto(nomeDestinatario)}
          campos={campos}
          onCompletar={() => setOpen(false)}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  )
}
