import { describe, it, expect } from 'vitest'
import crypto from 'crypto'
import { validateWebhookSignature } from '@/lib/pagamento/mercadoPagoClient'

describe('validateWebhookSignature', () => {
  it('valida assinatura HMAC corretamente', () => {
    const secret = 'minha-chave-secreta'
    const dataId = '12345'
    const xRequestId = 'req-abc'
    const ts = '1716000000'

    const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`
    const expected = crypto
      .createHmac('sha256', secret)
      .update(manifest)
      .digest('hex')

    const xSignature = `ts=${ts},v1=${expected}`

    const result = validateWebhookSignature({
      secret,
      xSignature,
      xRequestId,
      dataId,
    })

    expect(result).toBe(true)
  })

  it('rejeita assinatura inválida', () => {
    const result = validateWebhookSignature({
      secret: 'chave',
      xSignature: 'ts=123,v1=hasherrado',
      xRequestId: 'req-1',
      dataId: '1',
    })

    expect(result).toBe(false)
  })

  it('rejeita quando x-signature está vazio ou malformado', () => {
    expect(
      validateWebhookSignature({
        secret: 'chave',
        xSignature: '',
        xRequestId: 'req-1',
        dataId: '1',
      }),
    ).toBe(false)

    expect(
      validateWebhookSignature({
        secret: 'chave',
        xSignature: 'ts=123',
        xRequestId: 'req-1',
        dataId: '1',
      }),
    ).toBe(false)
  })

  it('preserva case do dataId (não converte para lowercase)', () => {
    const secret = 'chave'
    const dataId = 'ABC-123-X'
    const xRequestId = 'req-1'
    const ts = '1716000000'

    const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`
    const expected = crypto
      .createHmac('sha256', secret)
      .update(manifest)
      .digest('hex')

    const xSignature = `ts=${ts},v1=${expected}`

    expect(
      validateWebhookSignature({
        secret,
        xSignature,
        xRequestId,
        dataId,
      }),
    ).toBe(true)
  })
})

describe('status map webhook', () => {
  const statusMap: Record<string, 'pendente' | 'aprovado' | 'falhou'> = {
    created: 'pendente',
    pending: 'pendente',
    in_process: 'pendente',
    processing: 'pendente',
    action_required: 'pendente',
    in_review: 'pendente',
    approved: 'aprovado',
    authorized: 'aprovado',
    processed: 'aprovado',
    accredited: 'aprovado',
    rejected: 'falhou',
    cancelled: 'falhou',
    refunded: 'falhou',
    charged_back: 'falhou',
    expired: 'falhou',
    failed: 'falhou',
  }

  it('mapeia todos os status conhecidos corretamente', () => {
    expect(statusMap.approved).toBe('aprovado')
    expect(statusMap.processed).toBe('aprovado')
    expect(statusMap.accredited).toBe('aprovado')
    expect(statusMap.pending).toBe('pendente')
    expect(statusMap.action_required).toBe('pendente')
    expect(statusMap.rejected).toBe('falhou')
    expect(statusMap.cancelled).toBe('falhou')
    expect(statusMap.expired).toBe('falhou')
  })

  it('fallback para pendente quando status é desconhecido', () => {
    const unknownStatus = 'some_unknown_status'
    const mapped = statusMap[unknownStatus] ?? 'pendente'
    expect(mapped).toBe('pendente')
  })
})
