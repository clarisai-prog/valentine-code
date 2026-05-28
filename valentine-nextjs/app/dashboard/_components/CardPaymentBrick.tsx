'use client'

import { useEffect, useState } from 'react'

export interface CardFormData {
  token: string
  issuer_id: string
  payment_method_id: string
  installments: number
  payer: {
    email: string
    identification: { type: string; number: string }
  }
}

interface Props {
  publicKey: string
  amount: number
  payerEmail?: string
  onSubmit: (data: CardFormData) => Promise<void>
  onError: (error: { message: string }) => void
}

// Inicialização única do SDK — persiste entre re-renders
let mpInitialized = false

export default function CardPaymentBrick({ publicKey, amount, payerEmail, onSubmit, onError }: Props) {
  const [BrickComponent, setBrickComponent] = useState<React.ComponentType<Record<string, unknown>> | null>(null)

  useEffect(() => {
    let cancelled = false

    import('@mercadopago/sdk-react')
      .then(({ initMercadoPago, CardPayment }) => {
        if (cancelled) return
        if (!mpInitialized) {
          initMercadoPago(publicKey, { locale: 'pt-BR' })
          mpInitialized = true
        }
        setBrickComponent(() => CardPayment as React.ComponentType<Record<string, unknown>>)
      })
      .catch(() => {
        if (!cancelled) onError({ message: 'Falha ao carregar formulário de cartão' })
      })

    return () => { cancelled = true }
  }, [publicKey, onError])

  if (!BrickComponent) {
    return (
      <div className="flex items-center justify-center py-10">
        <span className="w-5 h-5 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <BrickComponent
      initialization={{
        amount,
        ...(payerEmail ? { payer: { email: payerEmail } } : {}),
      }}
      customization={{
        paymentMethods: { maxInstallments: 12, minInstallments: 1 },
        visual: {
          hideFormTitle: true,
          style: { theme: 'default' },
        },
      }}
      onSubmit={async (formData: unknown) => {
        if (!formData || typeof formData !== 'object' || !('token' in formData)) {
          onError({ message: 'Dados do cartão inválidos' })
          return
        }
        await onSubmit(formData as CardFormData)
      }}
      onError={(err: { message: string }) => onError(err)}
      onReady={() => {}}
    />
  )
}
