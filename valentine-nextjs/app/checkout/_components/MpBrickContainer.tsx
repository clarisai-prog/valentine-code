'use client'

import { useState, useEffect, useRef, useCallback, type ComponentProps } from 'react'
import { CardPayment } from '@mercadopago/sdk-react'

type CardPaymentOnSubmit = NonNullable<ComponentProps<typeof CardPayment>['onSubmit']>
type CardPaymentFormData = Parameters<CardPaymentOnSubmit>[0]

interface CardData {
  token?: string
  brand?: string
  type?: string
  installments?: number
  payerEmail?: string
  payerIdentificationType?: string
  payerIdentificationNumber?: string
}

export interface MpBrickApi {
  setAmount: (amount: number) => void
  setVisible: (visible: boolean) => void
  setPayerEmail: (email: string) => void
  setOnSubmit: (fn: ((data: CardData) => Promise<void>) | null) => void
  setOnError: (fn: ((err: Error) => void) | null) => void
}

interface Props {
  apiRef: React.RefObject<MpBrickApi | null>
}

export default function MpBrickContainer({ apiRef }: Props) {
  const [visible, setVisible] = useState(false)
  const [amount, setAmount] = useState(0)
  const [payerEmail, setPayerEmail] = useState('')
  const onSubmitRef = useRef<((data: CardData) => Promise<void>) | null>(null)
  const onErrorRef = useRef<((err: Error) => void) | null>(null)

  // Expõe API para o pai via ref
  useEffect(() => {
    const api: MpBrickApi = {
      setAmount: (a) => setAmount(a),
      setVisible: (v) => setVisible(v),
      setPayerEmail: (e) => setPayerEmail(e),
      setOnSubmit: (fn) => { onSubmitRef.current = fn },
      setOnError: (fn) => { onErrorRef.current = fn },
    }
    if (apiRef && 'current' in apiRef) {
      (apiRef as React.MutableRefObject<MpBrickApi | null>).current = api
    }
    return () => {
      if (apiRef && 'current' in apiRef) {
        (apiRef as React.MutableRefObject<MpBrickApi | null>).current = null
      }
    }
  }, [apiRef])

  const handleSubmit = useCallback(async (formData: CardPaymentFormData) => {
    const data = formData as unknown as Record<string, unknown>
    const token = data?.token
    if (!token) {
      onErrorRef.current?.(new Error('Token do cartão não recebido'))
      return
    }
    const payer = data.payer as Record<string, unknown> | undefined
    const identification = payer?.identification as Record<string, unknown> | undefined
    await onSubmitRef.current?.({
      token: token as string,
      brand: data.payment_method_id as string | undefined,
      type: 'credit_card',
      installments: data.installments as number | undefined,
      payerEmail: payer?.email as string | undefined,
      payerIdentificationType: identification?.type as string | undefined,
      payerIdentificationNumber: identification?.number as string | undefined,
    })
  }, [])

  const handleError = useCallback((err: unknown) => {
    const message = err instanceof Error ? err.message : (err as { message?: string })?.message ?? 'Erro no formulário de cartão'
    onErrorRef.current?.(new Error(message))
  }, [])

  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        zIndex: visible ? 50 : -1,
        pointerEvents: visible ? 'auto' : 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.2s',
        overflowY: 'auto',
        backgroundColor: 'rgba(245, 237, 224, 0.98)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '4rem',
        paddingBottom: '4rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onErrorRef.current?.(new Error('__CLOSE_BRICK__'))
        }
      }}
    >
      <div
        className="w-full max-w-md mx-4"
        style={{
          backgroundColor: 'var(--wiz-card)',
          borderRadius: '1rem',
          border: '1px solid var(--wiz-border)',
          padding: '1.5rem',
        }}
      >
        <div className="flex justify-between items-center mb-4">
          <p className="font-semibold text-sm" style={{ color: 'var(--wiz-text)' }}>
            Cartão de crédito ou débito
          </p>
          <button
            onClick={() => onErrorRef.current?.(new Error('__CLOSE_BRICK__'))}
            className="text-lg leading-none"
            style={{ color: 'var(--wiz-muted)' }}
            aria-label="Fechar"
          >
            ×
          </button>
        </div>
        <div>
          {amount > 0 && (
            <CardPayment
              key={amount}
              initialization={{ amount, payer: { email: payerEmail || 'comprador@espacoamori.com' } }}
              customization={{
                visual: {
                  style: {
                    theme: 'flat',
                    customVariables: {
                      baseColor: '#C97A8E',
                      baseColorFirstVariant: '#D4A5B0',
                      baseColorSecondVariant: '#E8C4CE',
                      textPrimaryColor: '#2D2D2D',
                      textSecondaryColor: '#6B6B6B',
                      formBackgroundColor: '#FFFFFF',
                      inputBackgroundColor: '#FAF7F5',
                      successColor: '#22C55E',
                      errorColor: '#EF4444',
                      outlinePrimaryColor: '#C97A8E',
                      outlineSecondaryColor: '#D4A5B0',
                      buttonTextColor: '#FFFFFF',
                      borderRadiusMedium: '12px',
                      borderRadiusSmall: '8px',
                      borderRadiusLarge: '16px',
                      fontSizeMedium: '16px',
                      fontSizeSmall: '14px',
                    },
                  },
                  texts: {
                    formTitle: 'Pagar com cartão',
                    emailSectionTitle: 'Dados de contato',
                    installmentsSectionTitle: 'Parcelamento',
                    cardholderName: {
                      label: 'Nome no cartão',
                      placeholder: 'Como aparece no cartão',
                    },
                    email: {
                      label: 'E-mail',
                      placeholder: 'seu@email.com',
                    },
                    cardholderIdentification: {
                      label: 'Documento',
                    },
                    cardNumber: {
                      label: 'Número do cartão',
                    },
                    expirationDate: {
                      label: 'Validade',
                    },
                    securityCode: {
                      label: 'CVV',
                    },
                    selectInstallments: 'Escolha as parcelas',
                    selectIssuerBank: 'Escolha o banco',
                    formSubmit: 'Pagar agora',
                  },
                },
                paymentMethods: {
                  maxInstallments: 12,
                  minInstallments: 1,
                },
              }}
              onReady={() => {
                console.log('[CardPayment] Brick pronto')
              }}
              onSubmit={handleSubmit}
              onError={handleError}
            />
          )}
        </div>
      </div>
    </div>
  )
}
