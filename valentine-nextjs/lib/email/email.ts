import 'server-only'
import { Resend } from 'resend'
import { env } from '../env'

const FROM = 'Ori <ori@souori.com>'
const BASE_URL = env.NEXT_PUBLIC_BASE_URL

// Cliente singleton
let _resend: Resend | null = null
function getResend(): Resend {
  if (!_resend) {
    const key = process.env.RESEND_API_KEY
    if (!key) throw new Error('RESEND_API_KEY não configurado')
    _resend = new Resend(key)
  }
  return _resend
}

// ─── Tipos compartilhados ─────────────────────────────────────────────────────

interface SendResult { id: string }

async function send(opts: { to: string; subject: string; html: string }): Promise<SendResult> {
  const { data, error } = await getResend().emails.send({
    from: FROM,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
  })
  if (error) throw new Error(`Resend error: ${error.message}`)
  return { id: data!.id }
}

// ─── Helpers de template ──────────────────────────────────────────────────────

function esc(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function wrap(content: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    body { margin: 0; padding: 0; background: #0a0a0f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #e8e8f0; }
    .container { max-width: 560px; margin: 40px auto; background: #131320; border-radius: 16px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #1a0a2e 0%, #0d2040 100%); padding: 32px 40px 24px; }
    .header-logo { font-size: 13px; letter-spacing: 2px; text-transform: uppercase; color: #8b7fd4; margin-bottom: 8px; }
    .body { padding: 32px 40px; }
    .body p { margin: 0 0 16px; line-height: 1.6; color: #c8c8d8; font-size: 15px; }
    .body strong { color: #f0f0ff; }
    .code-box { background: #1e1e35; border: 1px solid #3d3d6b; border-radius: 8px; padding: 20px 24px; margin: 24px 0; text-align: center; }
    .code-text { font-family: 'Courier New', monospace; font-size: 22px; font-weight: bold; letter-spacing: 4px; color: #b794f4; }
    .code-label { font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: #6b6b9a; margin-top: 6px; }
    .link-box { background: #0d1a30; border: 1px solid #2a4070; border-radius: 8px; padding: 16px 20px; margin: 16px 0; word-break: break-all; font-size: 13px; color: #7ab4f5; }
    .button { display: inline-block; background: linear-gradient(135deg, #7c3aed, #3b82f6); color: #fff !important; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; margin: 8px 8px 8px 0; }
    .divider { border: none; border-top: 1px solid #1e1e35; margin: 24px 0; }
    .footer { padding: 20px 40px 28px; font-size: 12px; color: #4a4a6a; text-align: center; }
    .quote { border-left: 3px solid #7c3aed; padding: 12px 16px; background: #1a1a30; border-radius: 0 8px 8px 0; margin: 16px 0; font-style: italic; color: #b8b8d8; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="header-logo">Espaço AmOri</div>
    </div>
    <div class="body">${content}</div>
    <div class="footer">
      Espaço AmOri · <a href="${BASE_URL}" style="color:#6b6b9a;">${new URL(BASE_URL).hostname}</a><br/>
      Você recebe este e-mail porque criou um presente na plataforma.
    </div>
  </div>
</body>
</html>`
}

// ─── Admin — Redefinição de senha (disparada pelo painel) ─────────────────────

export async function sendPasswordReset(params: {
  email: string
  actionLink: string
}): Promise<void> {
  const html = wrap(`
    <p>Recebemos um pedido para redefinir a senha da sua conta no Espaço AmOri.</p>
    <p>Clique no botão abaixo para criar uma nova senha:</p>
    <a href="${esc(params.actionLink)}" class="button">Redefinir senha →</a>
    <p style="font-size:13px;color:#6b6b9a;">Se você não solicitou, pode ignorar este e-mail com segurança.</p>
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Ori, o Guardião das Memórias</p>
  `)
  await send({ to: params.email, subject: 'Redefinição de senha — Espaço AmOri', html })
}

// ─── Admin — Mensagem direta do painel ────────────────────────────────────────

export async function sendAdminCustomEmail(params: {
  to: string
  subject: string
  message: string
}): Promise<void> {
  // Preserva quebras de linha do texto digitado pelo admin
  const safeBody = esc(params.message).replace(/\n/g, '<br/>')
  const html = wrap(`
    <p>${safeBody}</p>
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Equipe Espaço AmOri</p>
  `)
  await send({ to: params.to, subject: params.subject, html })
}

// ─── E1 — Confirmação de Pagamento ───────────────────────────────────────────

export async function sendE1ConfirmacaoPagamento(params: {
  criadorEmail: string
  nomeDestinatario: string
  linkHash: string
  codigoProtecao: string
  planoNome: string
}): Promise<void> {
  const link = `${BASE_URL}/p/${esc(params.linkHash)}`
  const html = wrap(`
    <p><strong>Ori</strong> aqui.</p>
    <p>O universo de <strong>${esc(params.nomeDestinatario)}</strong> está pronto — plano <strong>${esc(params.planoNome)}</strong>.</p>
    <p style="margin-bottom:4px;">Seu link:</p>
    <div class="link-box">${link}</div>
    <div class="code-box">
      <div class="code-text">${esc(params.codigoProtecao)}</div>
      <div class="code-label">Código de acesso</div>
    </div>
    <p>Envie o link e o código <strong>separadamente</strong> para manter a surpresa.</p>
    <a href="${BASE_URL}/dashboard" class="button">Acessar meu painel →</a>
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Ori, o Guardião das Memórias</p>
  `)
  await send({
    to: params.criadorEmail,
    subject: `O universo de ${params.nomeDestinatario} está pronto ✨`,
    html,
  })
}

// ─── E2 — Destinatário Abriu ──────────────────────────────────────────────────

export async function sendE2DestinatarioAbriu(params: {
  criadorEmail: string
  nomeDestinatario: string
  presenteId: string
}): Promise<void> {
  const html = wrap(`
    <p>Boa notícia.</p>
    <p><strong>${esc(params.nomeDestinatario)}</strong> acabou de abrir o universo que você criou.</p>
    <div class="quote">Ele/ela está vivendo a experiência agora. 💌</div>
    <a href="${BASE_URL}/dashboard" class="button">Ver painel →</a>
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Ori, o Guardião das Memórias</p>
  `)
  await send({
    to: params.criadorEmail,
    subject: `${params.nomeDestinatario} abriu o universo 💌`,
    html,
  })
}

// ─── E3 — Proposta Respondida ────────────────────────────────────────────────

export async function sendE3PropostaRespondida(params: {
  criadorEmail: string
  nomeDestinatario: string
  resposta: 'sim' | 'nao'
  respondidaEm: string
}): Promise<void> {
  const aceitou = params.resposta === 'sim'
  const subject = aceitou
    ? `${params.nomeDestinatario} disse SIM! 💍`
    : `${params.nomeDestinatario} respondeu à sua proposta`

  const bodyContent = aceitou
    ? `<p>Sim. Ela/ele disse sim.</p>
       <p><strong>${esc(params.nomeDestinatario)}</strong> aceitou sua proposta.</p>
       <div class="quote">Esse momento foi registrado em ${esc(params.respondidaEm)}.</div>`
    : `<p><strong>${esc(params.nomeDestinatario)}</strong> respondeu à sua proposta.</p>
       <p>A resposta foi guardada no seu painel.</p>`

  const html = wrap(`
    ${bodyContent}
    <a href="${BASE_URL}/dashboard" class="button">Ver painel →</a>
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Ori, o Guardião das Memórias</p>
  `)
  await send({ to: params.criadorEmail, subject, html })
}

// ─── E4 — Pergunta Personalizada Respondida ───────────────────────────────────

export async function sendE4PerguntaRespondida(params: {
  criadorEmail: string
  nomeDestinatario: string
  pergunta: string
  resposta: string
}): Promise<void> {
  const html = wrap(`
    <p><strong>${esc(params.nomeDestinatario)}</strong> respondeu à sua pergunta:</p>
    <div class="quote"><em>"${esc(params.pergunta)}"</em></div>
    <p><strong>Resposta:</strong> ${esc(params.resposta)}</p>
    <a href="${BASE_URL}/dashboard" class="button">Ver painel →</a>
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Ori, o Guardião das Memórias</p>
  `)
  await send({
    to: params.criadorEmail,
    subject: `${params.nomeDestinatario} respondeu à sua pergunta`,
    html,
  })
}

// ─── E5 — Mensagem Final Recebida ────────────────────────────────────────────

export async function sendE5MensagemRecebida(params: {
  criadorEmail: string
  nomeDestinatario: string
  texto: string
}): Promise<void> {
  const html = wrap(`
    <p><strong>${esc(params.nomeDestinatario)}</strong> escreveu para você:</p>
    <div class="quote"><em>"${esc(params.texto)}"</em></div>
    <a href="${BASE_URL}/dashboard" class="button">Ver painel →</a>
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Ori, o Guardião das Memórias</p>
  `)
  await send({
    to: params.criadorEmail,
    subject: `${params.nomeDestinatario} te mandou uma mensagem ❤️`,
    html,
  })
}

// ─── E6 — Aviso de Expiração ──────────────────────────────────────────────────

export async function sendE6AvisoExpiracao(params: {
  criadorEmail: string
  nomeDestinatario: string
  expiraEm: string
  planoPreco: number
}): Promise<void> {
  const html = wrap(`
    <p>O universo de <strong>${esc(params.nomeDestinatario)}</strong> expira em <strong>${esc(params.expiraEm)}</strong>.</p>
    <p>Para continuar preservando essas memórias, renove agora.</p>
    <a href="${BASE_URL}/dashboard" class="button">Renovar por R$${esc(String(params.planoPreco))} →</a>
    <a href="${BASE_URL}/#planos" class="button" style="background: #1e1e35; border: 1px solid #3d3d6b;">Ver planos</a>
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Ori, o Guardião das Memórias</p>
  `)
  await send({
    to: params.criadorEmail,
    subject: `O universo de ${params.nomeDestinatario} expira em 15 dias`,
    html,
  })
}

// ─── E7 — Rascunho Abandonado ────────────────────────────────────────────────

export async function sendE7RascunhoAbandonado(params: {
  criadorEmail: string
  nomeDestinatario: string
  presenteId: string
}): Promise<void> {
  const html = wrap(`
    <p>Você começou a criar algo especial para <strong>${esc(params.nomeDestinatario)}</strong>.</p>
    <p>Seu rascunho está salvo e esperando por você. Basta entrar e finalizar.</p>
    <a href="${BASE_URL}/criar?rascunho=${esc(params.presenteId)}" class="button">Continuar de onde parei →</a>
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Ori</p>
  `)
  await send({
    to: params.criadorEmail,
    subject: 'Seu universo está esperando por você',
    html,
  })
}

// ─── E8 — Link para Revisitar (Destinatário) ─────────────────────────────────

export async function sendE8LinkDestinatario(params: {
  destinatarioEmail: string
  linkHash: string
  codigoProtecao: string
}): Promise<void> {
  const link = `${BASE_URL}/p/${esc(params.linkHash)}`
  const html = wrap(`
    <p>Ori guardou esse momento para você.</p>
    <p>Sempre que quiser revisitar, é só clicar:</p>
    <a href="${link}" class="button">Abrir meu universo →</a>
    <div class="link-box">${link}</div>
    <div class="code-box">
      <div class="code-text">${esc(params.codigoProtecao)}</div>
      <div class="code-label">Código de acesso</div>
    </div>
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Ori, o Guardião das Memórias</p>
  `)
  await send({
    to: params.destinatarioEmail,
    subject: 'Seu universo especial está aqui 💌',
    html,
  })
}

// ─── E9 — Aniversário do Destinatário ────────────────────────────────────────

export async function sendE9Aniversario(params: {
  criadorEmail: string
  nomeDestinatario: string
  presenteAtivo: boolean
  presenteId: string
}): Promise<void> {
  const bodyContent = params.presenteAtivo
    ? `<p>Em 15 dias é o aniversário de <strong>${esc(params.nomeDestinatario)}</strong>.</p>
       <p>O universo que você criou para ele/ela ainda está guardado aqui. Que tal renovar esse presente para que ele/ela possa revisitar nessa data especial?</p>
       <a href="${BASE_URL}/dashboard" class="button">Renovar o universo →</a>
       <a href="${BASE_URL}/criar" class="button" style="background: #1e1e35; border: 1px solid #3d3d6b;">Criar nova surpresa →</a>`
    : `<p>O universo de <strong>${esc(params.nomeDestinatario)}</strong> expirou, mas o aniversário dele/ela está chegando em <strong>15 dias</strong>.</p>
       <p>Este pode ser o momento certo para reacender essa história.</p>
       <a href="${BASE_URL}/dashboard" class="button">Reativar o universo →</a>
       <a href="${BASE_URL}/criar" class="button" style="background: #1e1e35; border: 1px solid #3d3d6b;">Criar nova surpresa →</a>`

  const html = wrap(`
    ${bodyContent}
    <hr class="divider"/>
    <p style="font-size:13px;color:#4a4a6a;">— Ori, o Guardião das Memórias</p>
  `)
  await send({
    to: params.criadorEmail,
    subject: `O aniversário de ${params.nomeDestinatario} está chegando 🎂`,
    html,
  })
}
