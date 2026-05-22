'use client'

import { useState } from 'react'
import type { ExperienciaData, ConfigUniverso, ModulosAtivos, ConquistaRow } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'

interface Props {
  data: ExperienciaData
  linkHash: string
}

const FALA_ORI: Record<string, string> = {
  relacionamento: 'O universo de vocês foi guardado com muito carinho.',
  pedido_surpresa: 'Uma nova história começa agora.',
}

const CONQUISTAS_PADRAO = [
  { id: 'primeiro_acesso', titulo: '🌟 Abriu o universo', desc: 'Viveu a experiência completa' },
]

const NOME_CONQUISTAS: Record<string, string> = {
  historias: 'Cenas Premiadas', gamer: 'Achievements',
  viagem: 'Carimbos de Memória', musica: 'Discos Desbloqueados',
  evolucao: 'Metas Batidas', futebol: 'Troféus do Time',
  pet: 'Memórias da Família', astros: 'Estrelas Conquistadas',
  anime: 'Arcos Completados', motores: 'Troféus de Pista',
  agro: 'Medalhas do Campo', fe: 'Graças Alcançadas',
}

export default function Tela12Final({ data, linkHash }: Props) {
  const { presente, conquistas } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'
  const temConquistas = (presente.plano_tipo ?? 1) >= 2 && (presente.modulos_ativos as ModulosAtivos)?.conquistas !== false
  const nomeConquistas = universoId ? (NOME_CONQUISTAS[universoId] ?? 'Conquistas') : 'Conquistas'
  const falaOri = FALA_ORI[presente.tipo_presente ?? 'relacionamento'] ?? 'Obrigado por deixar o Ori fazer parte disso.'

  const [mensagem, setMensagem] = useState('')
  const [mensagemEnviada, setMensagemEnviada] = useState(false)
  const [enviandoMsg, setEnviandoMsg] = useState(false)
  const [emailDest, setEmailDest] = useState('')
  const [emailEnviado, setEmailEnviado] = useState(false)
  const [enviandoEmail, setEnviandoEmail] = useState(false)

  async function enviarMensagem() {
    if (!mensagem.trim()) return
    setEnviandoMsg(true)
    try {
      await fetch('/api/mensagens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presente_id: presente.id, texto: mensagem }),
      })
      setMensagemEnviada(true)
    } catch { /* ignore */ } finally {
      setEnviandoMsg(false)
    }
  }

  async function enviarEmail() {
    if (!emailDest.trim()) return
    setEnviandoEmail(true)
    try {
      await fetch(`/api/presente/${presente.id}/email-destinatario`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailDest, link_hash: linkHash }),
      })
      setEmailEnviado(true)
    } catch { /* ignore */ } finally {
      setEnviandoEmail(false)
    }
  }

  const todasConquistas: { titulo: string; desc?: string }[] = [
    ...CONQUISTAS_PADRAO.map((c) => ({ titulo: c.titulo, desc: c.desc })),
    ...conquistas.filter((c) => c.is_personalizada).map((c: ConquistaRow) => ({ titulo: c.titulo_conquista })),
  ]

  return (
    <section
      className="min-h-screen flex flex-col items-center px-6 py-16"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm space-y-8">
        {/* Ori celebrando */}
        <div className="text-center space-y-3">
          <div
            className="w-24 h-24 rounded-full mx-auto flex items-center justify-center text-5xl"
            style={{ background: `${primaryColor}20`, border: `2px solid ${primaryColor}40`, boxShadow: `0 0 30px ${primaryColor}30` }}
          >
            🎉
          </div>
          <p className="text-xl font-bold text-white">{falaOri}</p>
        </div>

        {/* Conquistas */}
        {temConquistas && todasConquistas.length > 0 && (
          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-3 text-center">
              {nomeConquistas}
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {todasConquistas.map((c, i) => (
                <div
                  key={i}
                  className="text-center px-3 py-2 rounded-xl text-xs"
                  style={{ background: `${primaryColor}15`, border: `1px solid ${primaryColor}30`, color: primaryColor }}
                >
                  {c.titulo}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Carta final */}
        {(() => {
          const modulos = (presente.modulos_ativos as ModulosAtivos) ?? {}
          const cartaFinal = modulos.carta_final
          if (!cartaFinal?.ativa || !cartaFinal.texto) return null
          return (
            <div
              className="rounded-2xl p-5"
              style={{ background: `${primaryColor}08`, border: `1px solid ${primaryColor}20` }}
            >
              <p className="text-white/30 text-xs mb-3">Uma última mensagem para você</p>
              <p className="text-white/80 text-sm leading-relaxed italic" style={{ fontFamily: 'Georgia, serif' }}>
                {cartaFinal.texto}
              </p>
              {cartaFinal.assinatura && (
                <p className="text-white/40 text-sm mt-3 text-right italic">{cartaFinal.assinatura}</p>
              )}
            </div>
          )
        })()}

        {/* Mensagem para o criador */}
        <div
          className="rounded-2xl p-5 space-y-3"
          style={{ border: `1px solid ${primaryColor}20` }}
        >
          <p className="text-white/70 text-sm font-medium">
            Envie uma mensagem para {presente.nome_criador}:
          </p>
          <p className="text-white/30 text-xs italic">
            &ldquo;Se você quiser que ele/ela saiba o que você sentiu, pode escrever aqui.&rdquo;
          </p>
          {mensagemEnviada ? (
            <p className="text-sm" style={{ color: primaryColor }}>
              ✓ Ori já entregou sua mensagem. 💌
            </p>
          ) : (
            <>
              <textarea
                rows={3}
                maxLength={500}
                placeholder="O que você sentiu? (pode ser curto)"
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-white/20 focus:outline-none text-sm resize-none"
              />
              <button
                onClick={enviarMensagem}
                disabled={enviandoMsg || !mensagem.trim()}
                className="w-full py-3 rounded-xl font-semibold text-white text-sm transition disabled:opacity-40"
                style={{ background: primaryColor }}
              >
                {enviandoMsg ? 'Enviando…' : 'Enviar mensagem ❤️'}
              </button>
            </>
          )}
        </div>

        {/* Capturar e-mail */}
        <div
          className="rounded-2xl p-5 space-y-3"
          style={{ border: `1px solid ${primaryColor}15` }}
        >
          <p className="text-white/50 text-sm">
            Quer voltar aqui sempre que sentir saudade?
          </p>
          <p className="text-white/30 text-xs italic">
            &ldquo;Deixa seu e-mail. Vou guardar o caminho para você.&rdquo;
          </p>
          {emailEnviado ? (
            <p className="text-sm" style={{ color: primaryColor }}>
              ✓ Guardei. Você pode voltar quando quiser.
            </p>
          ) : (
            <>
              <input
                type="email"
                placeholder="seu@email.com"
                value={emailDest}
                onChange={(e) => setEmailDest(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-white/20 focus:outline-none text-sm"
              />
              <button
                onClick={enviarEmail}
                disabled={enviandoEmail || !emailDest.trim()}
                className="w-full py-3 rounded-xl font-medium text-sm transition disabled:opacity-40"
                style={{ background: `${primaryColor}20`, color: primaryColor }}
              >
                {enviandoEmail ? 'Enviando…' : 'Receber o link no e-mail'}
              </button>
            </>
          )}
        </div>

        {/* CTA aquisição */}
        <div
          className="rounded-2xl p-5 text-center space-y-3"
          style={{ border: `1px solid ${primaryColor}15` }}
        >
          <p className="text-white/50 text-sm">
            Você também pode criar um universo especial para alguém que você ama.
          </p>
          <a
            href="/criar"
            className="block w-full py-3 rounded-xl font-semibold text-white text-sm transition"
            style={{ background: primaryColor }}
          >
            Criar minha surpresa →
          </a>
        </div>

        <p className="text-center text-xs text-white/20 pb-8">
          Espaço AmOri® — Feito com amor
        </p>
      </div>
    </section>
  )
}
