'use client'

import type { PresenteContext, TemplateCallbacks } from '../context'

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}

/**
 * Template Base — referência funcional e anotada.
 *
 * Este template demonstra como acessar cada campo do PresenteContext,
 * quando chamar cada callback, e como lidar com casos onde campos são null.
 *
 * Não tem julgamento visual — é apenas código comentado.
 */

export default function TemplateBase({ ctx, callbacks }: Props) {
  // ── Dados das pessoas ────────────────────────────────────────────────────
  const criador = ctx.criador.nome
  const destinatario = ctx.destinatario.nome
  const apelido = ctx.destinatario.apelido

  // ── Universo ─────────────────────────────────────────────────────────────
  const universo = ctx.universo.principal
  const personalidades = ctx.universo.personalidades
  const hobbies = ctx.universo.hobbies

  // ── História ─────────────────────────────────────────────────────────────
  const marcaZero = ctx.historia.marcaZero
  const dataEntrega = ctx.historia.dataEntrega
  const comoConheceram = ctx.historia.comoConheceram
  const cidade = ctx.historia.cidade
  const momentoTipo = ctx.historia.momentoTipo

  // ── Conteúdo principal ───────────────────────────────────────────────────
  const carta = ctx.carta.texto
  const cartaFinal = ctx.cartaFinal.texto
  const galeria = ctx.galeria.fotos
  const playlist = ctx.playlist.items
  const flipCards = ctx.flipCards

  // ── Linha do tempo e conquistas ──────────────────────────────────────────
  const linhaTempo = ctx.linhaTempo
  const conquistas = ctx.conquistas

  // ── Extras ───────────────────────────────────────────────────────────────
  const destino = ctx.extras.destino
  const mapaEstrelas = ctx.extras.mapaEstrelas
  const jogo = ctx.extras.jogo
  const proposta = ctx.extras.proposta
  const momentoFinal = ctx.extras.momentoFinal

  // ── Meta ─────────────────────────────────────────────────────────────────
  const versao = ctx.meta.versao
  const hash = ctx.meta.hash

  return (
    <div className="min-h-screen p-6 space-y-8" style={{ background: '#0d0d0f', color: '#fff' }}>
      <h1 className="text-2xl font-bold">Template Base (referência)</h1>
      <p className="text-white/50 text-sm">Universo: {universo} | Versão: {versao} | Hash: {hash}</p>

      <section>
        <h2 className="text-lg font-semibold mb-2">Pessoas</h2>
        <p>Criador: {criador}</p>
        <p>Destinatário: {destinatario} {apelido && `(${apelido})`}</p>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">Conteúdo</h2>
        {carta && <p>Carta de abertura: {carta.slice(0, 100)}…</p>}
        {cartaFinal && <p>Carta final: {cartaFinal.slice(0, 100)}…</p>}
        {galeria.length > 0 && <p>{galeria.length} fotos na galeria</p>}
        {playlist.length > 0 && <p>{playlist.length} músicas na playlist</p>}
        {flipCards.length > 0 && <p>{flipCards.length} flip cards</p>}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">Linha do tempo</h2>
        {linhaTempo.length === 0 && <p className="text-white/40">Nenhum marco.</p>}
        {linhaTempo.map((m) => (
          <div key={m.data} className="text-sm">
            {m.icone} {m.titulo} — {m.data}
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">Conquistas</h2>
        {conquistas.length === 0 && <p className="text-white/40">Nenhuma conquista.</p>}
        {conquistas.map((c) => (
          <div key={c.titulo} className="text-sm">
            {c.icone} {c.titulo}
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">Extras</h2>
        <p>Destino: {destino.ativo ? 'Ativo' : 'Inativo'} | Signos: {destino.signoCriador ?? '?'} × {destino.signoDestinatario ?? '?'}</p>
        <p>Mapa de estrelas: {mapaEstrelas.ativo ? 'Ativo' : 'Inativo'}</p>
        <p>Jogo: {jogo.ativo ? 'Ativo' : 'Inativo'}</p>
        <p>Momento final: {momentoFinal.ativo ? 'Ativo' : 'Inativo'}</p>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">Proposta / Pergunta</h2>
        {proposta.ativo && !proposta.jaRespondeu && (
          <div className="space-y-2">
            <p>{proposta.texto ?? 'Você aceita?'}</p>
            <div className="flex gap-2">
              <button onClick={callbacks.onAcceitar} className="px-4 py-2 rounded bg-green-600">Sim</button>
              <button onClick={callbacks.onRecusar} className="px-4 py-2 rounded bg-red-600">Não</button>
            </div>
          </div>
        )}
        {proposta.ativo && proposta.jaRespondeu && (
          <p>Já respondido: {proposta.resposta ?? '—'}</p>
        )}
        {!proposta.ativo && <p className="text-white/40">Nenhuma proposta ativa.</p>}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">Responder pergunta personalizada</h2>
        <button
          onClick={() => callbacks.onResponderPergunta('Minha resposta de exemplo')}
          className="px-4 py-2 rounded bg-blue-600"
        >
          Enviar resposta de teste
        </button>
      </section>
    </div>
  )
}
