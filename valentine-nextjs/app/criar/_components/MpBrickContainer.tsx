'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { CardPayment, StatusScreen } from '@mercadopago/sdk-react'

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
  setMode: (mode: 'cartao' | 'pix') => void
  setPixPaymentId: (id: string) => void
  setOnSubmit: (fn: ((data: CardData) => Promise<void>) | null) => void
  setOnError: (fn: ((err: Error) => void) | null) => void
}

interface Props {
  apiRef: React.RefObject<MpBrickApi | null>
}

export default function MpBrickContainer({ apiRef }: Props) {
  const [visible, setVisible] = useState(false)
  const [amount, setAmount] = useState(0)
  const [mode, setMode] = useState<'cartao' | 'pix'>('cartao')
  const [pixPaymentId, setPixPaymentId] = useState('')
  const onSubmitRef = useRef<((data: CardData) => Promise<void>) | null>(null)
  const onErrorRef = useRef<((err: Error) => void) | null>(null)
  const [brickReady, setBrickReady] = useState(false)

  useEffect(() => {
    // Só monta o Brick após hidratação completa para evitar #418
    const timer = setTimeout(() => setBrickReady(true), 0)
    return () => clearTimeout(timer)
  }, [])

  // Expõe API para o pai via ref
  useEffect(() => {
    const api: MpBrickApi = {
      setAmount: (a) => setAmount(a),
      setVisible: (v) => setVisible(v),
      setMode: (m) => setMode(m),
      setPixPaymentId: (id) => setPixPaymentId(id),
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

  const handleSubmit = useCallback(async (formData: any, additionalData: any) => {
    const token = formData?.token
    if (!token) {
      onErrorRef.current?.(new Error('Token do cartão não recebido'))
      return
    }
    await onSubmitRef.current?.({
      token,
      brand: formData.payment_method_id,
      type: additionalData?.paymentTypeId ?? 'credit_card',
      installments: formData.installments,
      payerEmail: formData.payer?.email,
      payerIdentificationType: formData.payer?.identification?.type,
      payerIdentificationNumber: formData.payer?.identification?.number,
    })
  }, [])

  const handleError = useCallback((err: any) => {
    onErrorRef.current?.(err instanceof Error ? err : new Error(err?.message ?? 'Erro no formulário de cartão'))
  }, [])

  if (!brickReady) return null

  return (
    <div
      suppressHydrationWarning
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
        if (e.target === e.currentTarget && mode === 'cartao') {
          // Clica fora = fecha (apenas cartão; PIX não fecha clicando fora)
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
        {mode === 'cartao' && (
          <>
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
            <div suppressHydrationWarning>
              <CardPayment
                initialization={{ amount }}
                onSubmit={handleSubmit}
                onError={handleError}
              />
            </div>
          </>
        )}

        {mode === 'pix' && pixPaymentId && (
          <div suppressHydrationWarning>
            <StatusScreen
              initialization={{ paymentId: pixPaymentId }}
              onError={handleError}
            />
          </div>
        )}
      </div>
    </div>
  )
}
