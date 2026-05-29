'use client'

import { useEffect } from 'react'
import { initMercadoPago, StatusScreen } from '@mercadopago/sdk-react'

interface Props {
  paymentId: string
  publicKey: string
  threeDsInfo?: {
    externalResourceURL?: string | null
    creq?: string | null
  } | null
}

export default function CheckoutStatusScreen({ paymentId, publicKey, threeDsInfo }: Props) {
  useEffect(() => {
    if (publicKey) {
      initMercadoPago(publicKey, { locale: 'pt-BR' })
    }
  }, [publicKey])

  if (!publicKey || !paymentId) return null

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://app.espacoamori.com'

  const initialization: Record<string, unknown> = {
    paymentId,
  }

  // Se houver 3DS challenge, passa additionalInfo para o brick exibir o challenge do banco
  if (threeDsInfo?.externalResourceURL && threeDsInfo?.creq) {
    initialization.additionalInfo = {
      externalResourceURL: threeDsInfo.externalResourceURL,
      creq: threeDsInfo.creq,
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <StatusScreen
        initialization={initialization as { paymentId: string }}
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
          console.log('[CheckoutStatusScreen] Brick pronto')
        }}
        onError={(error) => {
          console.error('[CheckoutStatusScreen] Erro:', error)
        }}
      />
    </div>
  )
}
