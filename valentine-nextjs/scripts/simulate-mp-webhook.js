#!/usr/bin/env node
/**
 * Script para simular notificações webhook do Mercado Pago.
 *
 * Uso:
 *   node scripts/simulate-mp-webhook.js [url] [topic] [resourceId]
 *
 * Variáveis de ambiente:
 *   MP_WEBHOOK_SECRET  — chave secreta para assinar o webhook (obrigatória)
 *   MP_ACCESS_TOKEN    — opcional; se fornecida, o script também consulta
 *                        o recurso na API do Mercado Pago após enviar.
 *
 * Exemplos:
 *   # Simular contra o servidor local
 *   MP_WEBHOOK_SECRET=seu_secret node scripts/simulate-mp-webhook.js \
 *     http://localhost:3000/api/mercadopago/webhook \
 *     order ord_01ABCDEF1234567890
 *
 *   # Simular contra webhook.site
 *   MP_WEBHOOK_SECRET=seu_secret node scripts/simulate-mp-webhook.js \
 *     https://webhook.site/abcd-1234 \
 *     payment 999999999
 */

import crypto from 'crypto'

const secret = process.env.MP_WEBHOOK_SECRET || ''
if (!secret) {
  console.error('❌ Defina MP_WEBHOOK_SECRET antes de executar.')
  process.exit(1)
}

const targetUrl = process.argv[2] || 'http://localhost:3000/api/mercadopago/webhook'
const topic = process.argv[3] || 'order'
const resourceId = process.argv[4] || `ord_${Date.now()}`

const notificationId = crypto.randomUUID()
const ts = String(Math.floor(Date.now() / 1000))
const xRequestId = crypto.randomUUID()

// Normalizar data.id se vier de query param (alfanumérico → minúsculas)
const isQueryParam = /^[a-zA-Z0-9]+$/.test(resourceId)
const normalizedId = isQueryParam ? resourceId.toLowerCase() : resourceId

// Template: id:<data.id>;request-id:<x-request-id>;ts:<ts>;
const manifest = `id:${normalizedId};request-id:${xRequestId};ts:${ts};`
const v1 = crypto.createHmac('sha256', secret).update(manifest).digest('hex')
const xSignature = `ts=${ts},v1=${v1}`

const body = {
  id: notificationId,
  live_mode: false,
  type: topic,
  date_created: new Date().toISOString(),
  user_id: 2025701502,
  api_version: 'v1',
  action: `${topic}.updated`,
  data: { id: resourceId },
}

async function send() {
  const url = new URL(targetUrl)
  // Mercado Pago envia data.id e type como query params
  url.searchParams.set('data.id', resourceId)
  url.searchParams.set('type', topic)

  console.log('🚀 Enviando webhook simulado')
  console.log('   URL     :', url.toString())
  console.log('   Topic   :', topic)
  console.log('   Resource:', resourceId)
  console.log('   x-req-id:', xRequestId)
  console.log('   x-sig   :', xSignature)
  console.log('   Body    :', JSON.stringify(body, null, 2))

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-signature': xSignature,
      'x-request-id': xRequestId,
    },
    body: JSON.stringify(body),
  })

  const responseText = await res.text()
  console.log('\n📬 Resposta do receptor')
  console.log('   Status :', res.status, res.statusText)
  console.log('   Body   :', responseText)

  if (!res.ok) {
    console.error('\n⚠️  O receptor retornou status de erro. Verifique os logs do servidor.')
    process.exit(1)
  }
}

send().catch((err) => {
  console.error('❌ Falha ao enviar webhook:', err)
  process.exit(1)
})
