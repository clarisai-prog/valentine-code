'use client'

import { useEffect } from 'react'
import { initMercadoPago, StatusScreen } from '@mercadopago/sdk-react'

interface Props {
  paymentId: string
  publicKey: string
}

export default function StatusScreenBrick({ paymentId, publicKey }: Props) {
  useEffect(() => {
    if (publicKey) {
      initMercadoPago(publicKey, { locale: 'pt-BR' })
    }
  }, [publicKey])

  if (!publicKey || !paymentId) return null

  return (
    <div className="w-full">
      <StatusScreen
        initialization={{
          paymentId,
        }}
        locale="pt-BR"
        onReady={() => {
          console.log('[StatusScreen] Brick pronto')
        }}
        onError={(error) => {
          console.error('[StatusScreen] Erro:', error)
        }}
      />
    </div>
  )
}
