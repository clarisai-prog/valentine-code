import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { rateLimit } from '@/lib/rateLimit'
import { logger } from '@/lib/logger'

const SERVICE_ID  = process.env.EMAILJS_SERVICE_ID
const TEMPLATE_ID = process.env.EMAILJS_TEMPLATE_ID
const PUBLIC_KEY  = process.env.EMAILJS_PUBLIC_KEY
const PRIVATE_KEY = process.env.EMAILJS_PRIVATE_KEY

export async function POST(req: NextRequest) {
  // Rate limit: 5 e-mails por IP por hora — evita uso como relay de spam
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const rl = rateLimit(`email:${ip}`, 5, 60 * 60 * 1000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Limite de envios atingido. Tente novamente em 1 hora.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
    )
  }

  try {
    if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY || !PRIVATE_KEY) {
      return NextResponse.json(
        { error: 'EmailJS não configurado. Adicione as vars no .env.local' },
        { status: 501 }
      )
    }

    const { to_email, to_name, from_name, message, project_url } = await req.json()

    if (!to_email || !to_name || !from_name || !message || !project_url) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    // Validação básica de e-mail
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(to_email)) {
      return NextResponse.json({ error: 'E-mail inválido' }, { status: 400 })
    }

    const emailRes = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: PUBLIC_KEY,
        accessToken: PRIVATE_KEY,
        template_params: {
          to_email,
          to_name:   String(to_name).slice(0, 80),
          from_name: String(from_name).slice(0, 80),
          message:   String(message).slice(0, 500),
          project_url: String(project_url).slice(0, 300),
        },
      }),
    })

    if (!emailRes.ok) {
      const err = await emailRes.text()
      logger.error('email', 'EmailJS error', err)
      return NextResponse.json({ error: 'Falha ao enviar e-mail', details: err }, { status: 502 })
    }

    logger.info('email', `E-mail enviado para ${to_email}`)
    return NextResponse.json({ success: true })
  } catch (err: any) {
    logger.error('email', 'Erro interno', err.message)
    return NextResponse.json({ error: 'Erro interno', details: err.message }, { status: 500 })
  }
}
