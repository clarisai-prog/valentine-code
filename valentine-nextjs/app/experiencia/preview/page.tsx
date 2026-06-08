import { notFound } from 'next/navigation'
import { mockExperiencia } from '@/lib/presente/mock'
import ExperienciaPreviewClient from './ExperienciaPreviewClient'
import type { ExperienciaData } from '@/lib/presente/types'
import type { PresenteContext } from '@/lib/presente/context'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

function toPresenteContext(data: ExperienciaData): PresenteContext {
  return {
    criador: {
      nome:       data.criador.nome,
      nascDiaMes: null,
    },
    destinatario: {
      nome:    data.destinatario.nome,
      apelido: data.destinatario.apelido ?? null,
    },
    universo: {
      principal:     data.universo.principal,
      personalidades: [],
      hobbies:        [],
    },
    historia: {
      marcaZero:      data.historia.marcaZero,
      dataEntrega:    null,
      comoConheceram: data.historia.comoConheceram,
      cidade:         data.historia.cidade,
      momentoTipo:    null,
    },
    carta:     { texto: data.carta.texto, assinatura: '' },
    cartaFinal:{
      texto:      data.cartaFinal.texto,
      assinatura: data.cartaFinal.assinatura,
    },
    galeria: {
      fotos: data.galeria.fotos.map(f => f.url),
    },
    playlist: {
      // preview: deriva os campos do mock (em produção vem do normalize)
      items: data.playlist.items.map(m => ({
        titulo:      m.titulo,
        artista:     m.artista,
        urlOriginal: m.embedUrl ? `https://www.youtube.com/watch?v=${m.embedUrl}` : '',
        youtubeId:   m.embedUrl ?? null,
        thumbUrl:    m.capa ?? null,
        mensagem:    m.motivo ?? null,
      })),
    },
    flipCards:  data.flipCards,
    linhaTempo: data.linhaTempo.map(m => ({
      titulo: m.titulo,
      data:   m.data,
      icone:  m.icone ?? null,
    })),
    conquistas: data.conquistas.map(c => ({
      titulo:    c.titulo,
      descricao: c.descricao,
      icone:     c.icone ?? null,
    })),
    extras: {
      destino: {
        ativo:             data.extras.destino.ativo,
        signoCriador:      data.extras.destino.signoCriador   || null,
        signoDestinatario: data.extras.destino.signoDestinatario || null,
      },
      mapaEstrelas: {
        ativo: data.extras.mapaEstrelas.ativo,
        data:  data.extras.mapaEstrelas.data || null,
        // preview: placeholder do mapa (em produção é o PNG gerado em /api/mapa-estrelas)
        starUrl: data.extras.mapaEstrelas.ativo ? '/experiencia/ceu-placeholder.svg' : null,
      },
      jogo:         { ativo: data.extras.jogo.ativo },
      proposta: {
        ativo:       data.extras.proposta.ativo,
        texto:       data.extras.proposta.texto || null,
        tipo:        data.extras.proposta.tipo,
        jaRespondeu: false,
        resposta:    null,
      },
      momentoFinal: { ativo: false },
    },
    meta: {
      versao:    'v2',
      hash:      data.meta.hash,
      criadoEm:  new Date().toISOString(),
    },
  }
}

export default function ExperienciaPreviewPage() {
  if (process.env.NODE_ENV !== 'development') notFound()
  const ctx = toPresenteContext(mockExperiencia)
  return <ExperienciaPreviewClient ctx={ctx} />
}
