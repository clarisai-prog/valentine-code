import { describe, it, expect } from 'vitest'
import type { MercadoPagoOrder, MercadoPagoPayment } from '@/lib/pagamento/mercadoPagoClient'

describe('PIX order parsing', () => {
  it('extrai QR code base64 da resposta da order', () => {
    const order: MercadoPagoOrder = {
      id: 'ord_123',
      status: 'pending',
      status_detail: 'pending_waiting_payment',
      transactions: {
        payments: [
          {
            id: 'pay_123',
            status: 'pending',
            status_detail: 'pending_waiting_payment',
            payment_method: {
              id: 'pix',
              type: 'bank_transfer',
              qr_code: 'pix-code-text',
              qr_code_base64: 'base64string',
              ticket_url: 'https://mp.com/qr',
            },
          },
        ],
      },
    }

    const pixPayment = order.transactions?.payments?.find(
      (p) => p.payment_method?.qr_code || p.payment_method?.qr_code_base64,
    )

    expect(pixPayment?.payment_method?.qr_code).toBe('pix-code-text')
    expect(pixPayment?.payment_method?.qr_code_base64).toBe('base64string')
    expect(pixPayment?.payment_method?.ticket_url).toBe('https://mp.com/qr')
  })

  it('extrai challenge URL para 3DS', () => {
    const order: MercadoPagoOrder = {
      id: 'ord_456',
      status: 'action_required',
      status_detail: 'action_required_3ds',
      transactions: {
        payments: [
          {
            id: 'pay_456',
            status: 'action_required',
            status_detail: 'action_required_3ds',
            payment_method: {
              id: 'master',
              type: 'credit_card',
              transaction_security: {
                url: 'https://3ds.mp.com/challenge',
                validation: 'on_fraud_risk',
                liability_shift: 'required',
                status: 'pending',
              },
            },
          },
        ],
      },
    }

    const firstPayment = order.transactions?.payments?.[0]
    const txSecurity = firstPayment?.payment_method?.transaction_security as Record<string, unknown> | undefined
    const challengeUrl = typeof txSecurity?.url === 'string' ? txSecurity.url : null

    expect(challengeUrl).toBe('https://3ds.mp.com/challenge')
  })

  it('external_reference contém presente_id e pagamento_id', () => {
    const presenteId = '550e8400-e29b-41d4-a716-446655440000'
    const pagamentoId = '660e8400-e29b-41d4-a716-446655440001'
    const externalRef = `presente-${presenteId}-pag-${pagamentoId}`

    expect(externalRef).toContain(presenteId)
    expect(externalRef).toContain(pagamentoId)
    expect(externalRef.startsWith('presente-')).toBe(true)
  })
})
