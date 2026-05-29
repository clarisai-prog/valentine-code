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

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://app.espacoamori.com'

  return (
    <div className="w-full">
      <StatusScreen
        initialization={{
          paymentId,
        }}
        customization={{
          visual: {
            showExternalReference: true,
            texts: {
              ctaReturnLabel: 'Voltar ao Espaço AmOri',
              ctaGeneralErrorLabel: 'Tentar novamente',
              ctaCardErrorLabel: 'Revisar dados do cartão',
            },
          },
          backUrls: {
            return: `${baseUrl}/dashboard`,
            error: `${baseUrl}/checkout`,
          },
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
