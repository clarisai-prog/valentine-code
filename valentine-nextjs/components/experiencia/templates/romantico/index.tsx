'use client'

import { useState, useMemo } from 'react'
import type { PresenteContext, TemplateCallbacks } from '../context'
import type { ExperienciaData, ConfigUniverso, ModulosAtivos, PlaylistConfig } from '../../types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'
import OriFloating from '../../OriFloating'
import Tela01Abertura from '../../Tela01Abertura'
import Tela02Carta from '../../Tela02Carta'
import Tela03Contador from '../../Tela03Contador'
import Tela04Playlist from '../../Tela04Playlist'
import Tela05Galeria from '../../Tela05Galeria'
import Tela06FlipCards from '../../Tela06FlipCards'
import Tela07LinhaTempo from '../../Tela07LinhaTempo'
import Tela08ModoDestino from '../../Tela08ModoDestino'
import Tela09MapaEstrelas from '../../Tela09MapaEstrelas'
import Tela10Jogo from '../../Tela10Jogo'
import Tela12Final from '../../Tela12Final'

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}

type TelaId =
  | 'tela01' | 'tela02' | 'tela03' | 'tela04' | 'tela05'
  | 'tela06' | 'tela07' | 'tela08' | 'tela09' | 'tela10'
  | 'tela11' | 'tela11b' | 'tela12'

function buildExperienciaData(ctx: PresenteContext): ExperienciaData {
  const configUniverso: ConfigUniverso = {
    universo_principal: ctx.universo.principal,
    universos_secundarios: [],
  }

  const modulosAtivos: ModulosAtivos = {
    galeria: ctx.galeria.fotos.length > 0,
    playlist: ctx.playlist.items.length > 0,
    carta_final: ctx.cartaFinal.texto
      ? { ativa: true, texto: ctx.cartaFinal.texto, assinatura: ctx.cartaFinal.assinatura ?? '' }
      : { ativa: false, texto: '', assinatura: '' },
    flip_cards: ctx.flipCards.length > 0,
    curiosidades_data: false,
    linha_do_tempo: ctx.linhaTempo.length > 0,
    modo_destino: ctx.extras.destino.ativo,
    conquistas: ctx.conquistas.length > 0,
    mapa_estrelas: ctx.extras.mapaEstrelas.ativo,
    pergunta_personalizada: ctx.extras.proposta.ativo
      ? {
          ativa: !ctx.extras.proposta.jaRespondeu,
          pergunta: ctx.extras.proposta.texto ?? '',
          formato: ctx.extras.proposta.tipo === 'pergunta_personalizada' ? 'texto_livre' : 'sim_nao',
          opcoes: ctx.extras.proposta.tipo === 'sim_nao'
            ? [{ texto: 'Sim' }, { texto: 'Não' }]
            : [],
          mensagem_pos: '',
        }
      : { ativa: false, pergunta: '', formato: 'sim_nao', opcoes: [], mensagem_pos: '' },
    proposta: ctx.extras.proposta.ativo && ctx.extras.proposta.tipo === 'sim_nao',
  }

  const presenteMock = {
    id: 'mock-id',
    nome_criador: ctx.criador.nome,
    nome_destinatario: ctx.destinatario.nome,
    apelido_destinatario: ctx.destinatario.apelido,
    config_universo: configUniverso as unknown as import('@/lib/db-types').Json,
    modulos_ativos: modulosAtivos as unknown as import('@/lib/db-types').Json,
    carta_texto: ctx.carta.texto,
    carta_assinatura: '',
    carta_final_texto: ctx.cartaFinal.texto,
    carta_final_assinatura: ctx.cartaFinal.assinatura,
    marco_zero_data: ctx.historia.marcaZero,
    data_especial: null,
    data_especial_tipo: null,
    data_especial_motivo: null,
    signo_criador: ctx.extras.destino.signoCriador,
    signo_destinatario: ctx.extras.destino.signoDestinatario,
    metadados_casal: { personalidades: ctx.universo.personalidades, hobbies: ctx.universo.hobbies } as unknown as import('@/lib/db-types').Json,
    flip_cards_gerados: ctx.flipCards as unknown as import('@/lib/db-types').Json,
    tipo_presente: null,
    plano_tipo: 2,
    link_hash: ctx.meta.hash,
    status_ativo: true,
    // preenche campos obrigatórios do Row com defaults
    usuario_id: '',
    nasc_criador: null,
    nasc_destinatario: null,
    created_at: ctx.meta.criadoEm,
    updated_at: ctx.meta.criadoEm,
    addon_jogo: ctx.extras.jogo.ativo,
    addon_ceu_estelar: ctx.extras.mapaEstrelas.ativo,
    addon_momento_final: ctx.extras.momentoFinal.ativo,
    momento_tipo: ctx.historia.momentoTipo,
    momento_subtipo: null,
    momento_outro_texto: null,
    data_entrega: ctx.historia.dataEntrega,
    como_conheceram: ctx.historia.comoConheceram,
    cidade_encontro: ctx.historia.cidade,
    textos_abertos: {} as unknown as import('@/lib/db-types').Json,
    frase_especial: null,
    titulo_presente: null,
    layout_galeria: 'cartoes',
    mapa_estrelas_url: null,
    progresso_jogo: 0,
    email_destinatario: null,
    primeiro_acesso_em: null,
    ultimo_aviso_aniversario_em: null,
    codigo_protecao: null,
    expira_em: null,
    schema_version: ctx.meta.versao === 'v2' ? 2 : 1,
    status_pagamento: 'PAID',
    momento_final_pergunta: ctx.extras.proposta.texto,
    momento_final_label_sim: null,
    momento_final_label_nao: null,
  } as unknown as import('../../types').PresenteRow

  const fotosMock = ctx.galeria.fotos.map((url, i) => ({
    id: `foto-${i}`,
    presente_id: 'mock-id',
    url_storage: url,
    tipo: 'galeria' as const,
    ordem: i,
    legenda: null,
    created_at: ctx.meta.criadoEm,
  }))

  let playlistMock: import('../../types').PlaylistItemRow | null = null
  if (ctx.playlist.items.length > 0) {
    const primeiro = ctx.playlist.items[0]
    const playlistConfig: PlaylistConfig = {
      tipo: primeiro.urlOriginal ? 'link_unico' : 'manual',
      url_original: primeiro.urlOriginal || undefined,
      musicas_manuais: ctx.playlist.items.map((m) => ({
        titulo: m.titulo,
        artista: m.artista ?? '',
        motivo: '',
      })),
    }
    playlistMock = {
      id: 'playlist-mock',
      presente_id: 'mock-id',
      config: playlistConfig as unknown as import('@/lib/db-types').Json,
      ordem: 0,
      created_at: ctx.meta.criadoEm,
    } as unknown as import('../../types').PlaylistItemRow
  }

  const linhaTempoMock = ctx.linhaTempo.map((m, i) => ({
    id: `lt-${i}`,
    presente_id: 'mock-id',
    titulo_evento: m.titulo,
    data_marco: m.data,
    icone: m.icone,
    ordem: i,
    created_at: ctx.meta.criadoEm,
  }))

  const conquistasMock = ctx.conquistas.map((c, i) => ({
    id: `c-${i}`,
    presente_id: 'mock-id',
    titulo_conquista: c.titulo,
    icone_url: c.icone,
    is_personalizada: true,
    created_at: ctx.meta.criadoEm,
  }))

  let propostaMock: import('../../types').PropostaRow | null = null
  if (ctx.extras.proposta.ativo) {
    propostaMock = {
      id: 'proposta-mock',
      presente_id: 'mock-id',
      pergunta: ctx.extras.proposta.texto ?? 'Você aceita?',
      label_sim: 'Sim',
      label_nao: 'Não',
      msg_sucesso: '',
      created_at: ctx.meta.criadoEm,
    } as unknown as import('../../types').PropostaRow
  }

  return {
    presente: presenteMock,
    fotos: fotosMock as unknown as import('../../types').FotoRow[],
    playlist: playlistMock,
    linha_tempo: linhaTempoMock as unknown as import('../../types').LinhaTempoRow[],
    conquistas: conquistasMock as unknown as import('../../types').ConquistaRow[],
    proposta: propostaMock,
  }
}

export default function TemplateRomantico({ ctx, callbacks }: Props) {
  const data = useMemo(() => buildExperienciaData(ctx), [ctx])

  const universo = UNIVERSOS[ctx.universo.principal as UniversoId] ?? null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'

  const telas = useMemo<TelaId[]>(() => {
    const list: TelaId[] = ['tela01']
    if (ctx.carta.texto) list.push('tela02')
    if (ctx.historia.marcaZero) list.push('tela03')
    if (ctx.playlist.items.length > 0) list.push('tela04')
    if (ctx.galeria.fotos.length > 0) list.push('tela05')
    if (ctx.flipCards.length > 0) list.push('tela06')
    if (ctx.linhaTempo.length > 0) list.push('tela07')
    if (ctx.extras.destino.ativo) list.push('tela08')
    if (ctx.extras.mapaEstrelas.ativo) list.push('tela09')
    if (ctx.extras.jogo.ativo) list.push('tela10')
    if (ctx.extras.proposta.ativo && !ctx.extras.proposta.jaRespondeu) {
      list.push('tela11')
    }
    if (
      ctx.extras.proposta.ativo &&
      ctx.extras.proposta.tipo === 'pergunta_personalizada' &&
      !ctx.extras.proposta.jaRespondeu
    ) {
      list.push('tela11b')
    }
    list.push('tela12')
    return list
  }, [ctx])

  const [telaIdx, setTelaIdx] = useState(0)
  const telaAtual = telas[telaIdx]

  function avancar() {
    setTelaIdx((i) => Math.min(i + 1, telas.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const dots = telas.map((_, i) => ({
    active: i === telaIdx,
    past: i < telaIdx,
  }))

  // Handlers de proposta/pergunta que usam callbacks do template
  async function handleAceitar() {
    await callbacks.onAcceitar()
    avancar()
  }

  async function handleRecusar() {
    await callbacks.onRecusar()
    avancar()
  }

  async function handleResponderPergunta(resposta: string) {
    await callbacks.onResponderPergunta(resposta)
    avancar()
  }

  return (
    <>
      {/* Dot progress bar */}
      <div
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-1.5 py-3"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)' }}
      >
        {dots.map((dot, i) => (
          <div
            key={i}
            className="rounded-full transition-all duration-300"
            style={{
              width: dot.active ? 24 : 8,
              height: 6,
              background: dot.active
                ? primaryColor
                : dot.past
                ? `${primaryColor}60`
                : 'rgba(255,255,255,0.2)',
            }}
          />
        ))}
      </div>

      {/* Telas */}
      {telaAtual === 'tela01' && <Tela01Abertura data={data} onContinuar={avancar} />}
      {telaAtual === 'tela02' && <Tela02Carta data={data} onContinuar={avancar} />}
      {telaAtual === 'tela03' && <Tela03Contador data={data} onContinuar={avancar} />}
      {telaAtual === 'tela04' && <Tela04Playlist data={data} onContinuar={avancar} />}
      {telaAtual === 'tela05' && <Tela05Galeria data={data} onContinuar={avancar} />}
      {telaAtual === 'tela06' && <Tela06FlipCards data={data} onContinuar={avancar} />}
      {telaAtual === 'tela07' && <Tela07LinhaTempo data={data} onContinuar={avancar} />}
      {telaAtual === 'tela08' && <Tela08ModoDestino data={data} onContinuar={avancar} />}
      {telaAtual === 'tela09' && <Tela09MapaEstrelas data={data} onContinuar={avancar} />}
      {telaAtual === 'tela10' && <Tela10Jogo data={data} linkHash={ctx.meta.hash} onContinuar={avancar} />}

      {telaAtual === 'tela11' && (
        <TelaProposta
          ctx={ctx}
          onAceitar={handleAceitar}
          onRecusar={handleRecusar}
          primaryColor={primaryColor}
          background={universo?.paleta.background ?? '#0d0d0f'}
        />
      )}
      {telaAtual === 'tela11b' && (
        <TelaPergunta
          ctx={ctx}
          onResponder={handleResponderPergunta}
          primaryColor={primaryColor}
          background={universo?.paleta.background ?? '#0d0d0f'}
        />
      )}

      {telaAtual === 'tela12' && (
        <Tela12Final data={data} linkHash={ctx.meta.hash} />
      )}

      <OriFloating cor={primaryColor} />
    </>
  )
}

// ── Wrappers de proposta e pergunta que usam callbacks do template ─────────

function TelaProposta({
  ctx,
  onAceitar,
  onRecusar,
  primaryColor,
  background,
}: {
  ctx: PresenteContext
  onAceitar: () => Promise<void>
  onRecusar: () => Promise<void>
  primaryColor: string
  background: string
}) {
  const [respondido, setRespondido] = useState(false)
  const [resposta, setResposta] = useState<'sim' | 'nao' | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [naoPos, setNaoPos] = useState({ x: 0, y: 0 })

  const pergunta = ctx.extras.proposta.texto ?? 'Você aceita?'

  async function responder(r: 'sim' | 'nao') {
    setSalvando(true)
    setResposta(r)
    try {
      if (r === 'sim') await onAceitar()
      else await onRecusar()
    } catch { /* ignore */ } finally {
      setSalvando(false)
      setRespondido(true)
    }
  }

  function escaparNao() {
    setNaoPos({
      x: (Math.random() - 0.5) * 200,
      y: (Math.random() - 0.5) * 200,
    })
  }

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16 overflow-hidden"
      style={{ background }}
    >
      <div className="w-full max-w-sm text-center space-y-8">
        <div
          className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-4xl"
          style={{ background: `${primaryColor}20`, border: `2px solid ${primaryColor}40` }}
        >
          💍
        </div>

        {!respondido ? (
          <>
            <p className="text-xl font-bold text-white leading-relaxed">{pergunta}</p>

            <div className="relative flex flex-col gap-4 items-center">
              <button
                onClick={() => responder('sim')}
                disabled={salvando}
                className="w-full py-5 rounded-2xl font-bold text-white text-xl transition-all hover:scale-105 active:scale-95 shadow-xl"
                style={{ background: primaryColor, boxShadow: `0 8px 30px ${primaryColor}60` }}
              >
                Sim
              </button>

              <button
                onMouseEnter={escaparNao}
                onTouchStart={escaparNao}
                onClick={() => responder('nao')}
                disabled={salvando}
                className="py-3 px-6 rounded-2xl text-white/40 text-sm transition-all duration-200"
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.1)',
                  transform: `translate(${naoPos.x}px, ${naoPos.y}px)`,
                }}
              >
                Não
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <div className="text-6xl">{resposta === 'sim' ? '🎉' : '🥲'}</div>
            <p className="text-xl font-bold text-white">
              {resposta === 'sim'
                ? 'Você disse sim! 💕'
                : 'Tudo bem... Ori ainda está aqui.'}
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02]"
              style={{ background: primaryColor }}
            >
              Continuar ↓
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

function TelaPergunta({
  ctx,
  onResponder,
  primaryColor,
  background,
}: {
  ctx: PresenteContext
  onResponder: (resposta: string) => Promise<void>
  primaryColor: string
  background: string
}) {
  const [respondido, setRespondido] = useState(false)
  const [resposta, setResposta] = useState('')
  const [salvando, setSalvando] = useState(false)

  const pergunta = ctx.extras.proposta.texto ?? 'Uma pergunta especial'
  const formato = ctx.extras.proposta.tipo === 'pergunta_personalizada' ? 'texto_livre' : 'sim_nao'

  async function enviar() {
    if (!resposta.trim()) return
    setSalvando(true)
    try {
      await onResponder(resposta)
    } catch { /* ignore */ } finally {
      setSalvando(false)
      setRespondido(true)
    }
  }

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background }}
    >
      <div className="w-full max-w-sm space-y-8 text-center">
        <div>
          <p className="text-white/40 text-xs uppercase tracking-widest mb-3">Uma pergunta especial</p>
          <p className="text-xl font-bold text-white leading-relaxed">{pergunta}</p>
        </div>

        {!respondido ? (
          <>
            {formato === 'sim_nao' && (
              <div className="grid grid-cols-2 gap-3">
                {['Sim 💚', 'Não 🤍'].map((op) => (
                  <button
                    key={op}
                    onClick={() => setResposta(op.split(' ')[0])}
                    className={`py-4 rounded-2xl font-semibold transition ${
                      resposta === op.split(' ')[0] ? 'text-white' : 'bg-white/5 text-white/50'
                    }`}
                    style={resposta === op.split(' ')[0] ? { background: primaryColor } : undefined}
                  >
                    {op}
                  </button>
                ))}
              </div>
            )}

            {formato === 'texto_livre' && (
              <textarea
                rows={4}
                maxLength={500}
                placeholder="Escreva aqui…"
                value={resposta}
                onChange={(e) => setResposta(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none resize-none"
              />
            )}

            <button
              onClick={enviar}
              disabled={salvando || !resposta}
              className="w-full py-4 rounded-2xl font-semibold text-white transition disabled:opacity-40"
              style={{ background: primaryColor }}
            >
              {salvando ? 'Enviando…' : 'Enviar resposta'}
            </button>
          </>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <p className="text-white/70 text-sm">
              Ori guardou sua resposta com carinho. 💌
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02]"
              style={{ background: primaryColor }}
            >
              Continuar ↓
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
