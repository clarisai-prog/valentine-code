import type { ExperienciaData, FlipCardItem } from '@/lib/presente/types'

export interface PresenteContext {
  criador:      { nome: string; nascDiaMes: string | null }
  destinatario: { nome: string; apelido: string | null }
  universo:     { principal: string; personalidades: string[]; hobbies: string[] }
  historia: {
    marcaZero:      string
    dataEntrega:    string | null
    comoConheceram: string
    cidade:         string
    momentoTipo:    string | null
  }
  carta:     { texto: string; assinatura: string }
  cartaFinal:{ texto: string; assinatura: string }
  galeria:   { fotos: string[] }
  playlist:  { items: { titulo: string; artista: string; urlOriginal: string }[] }
  flipCards:  FlipCardItem[]
  linhaTempo: { titulo: string; data: string; icone: string | null }[]
  conquistas: { titulo: string; descricao: string; icone: string | null }[]
  extras: {
    destino:      { ativo: boolean; signoCriador: string | null; signoDestinatario: string | null }
    mapaEstrelas: { ativo: boolean; data: string | null }
    jogo:         { ativo: boolean }
    proposta:     { ativo: boolean; texto: string | null; tipo: 'sim_nao' | 'pergunta_personalizada'; jaRespondeu: boolean; resposta: string | null }
    momentoFinal: { ativo: boolean }
  }
  meta: { versao: string; hash: string; criadoEm: string }
}

export interface TemplateCallbacks {
  onAceitar:           () => Promise<void>
  onRecusar:           () => Promise<void>
  onResponderPergunta: (resposta: string) => Promise<void>
}

function isExperienciaData(raw: unknown): raw is ExperienciaData {
  if (!raw || typeof raw !== 'object') return false
  const d = raw as Record<string, unknown>
  return (
    typeof (d as Record<string, unknown>).criador === 'object' &&
    typeof (d as Record<string, unknown>).destinatario === 'object' &&
    typeof (d as Record<string, unknown>).universo === 'object' &&
    typeof (d as Record<string, unknown>).historia === 'object' &&
    typeof (d as Record<string, unknown>).carta === 'object' &&
    typeof (d as Record<string, unknown>).cartaFinal === 'object' &&
    typeof (d as Record<string, unknown>).galeria === 'object' &&
    typeof (d as Record<string, unknown>).playlist === 'object' &&
    typeof (d as Record<string, unknown>).flipCards === 'object' &&
    typeof (d as Record<string, unknown>).linhaTempo === 'object' &&
    typeof (d as Record<string, unknown>).conquistas === 'object' &&
    typeof (d as Record<string, unknown>).extras === 'object' &&
    typeof (d as Record<string, unknown>).meta === 'object'
  )
}

export function experienciaDataToContext(raw: unknown): PresenteContext {
  if (!isExperienciaData(raw)) {
    throw new Error('ExperienciaData: shape inesperado recebido da API')
  }
  const data = raw
  return {
    criador:      { nome: data.criador.nome, nascDiaMes: null },
    destinatario: { nome: data.destinatario.nome, apelido: data.destinatario.apelido ?? null },
    universo:     { principal: data.universo.principal, personalidades: [], hobbies: [] },
    historia: {
      marcaZero:      data.historia.marcaZero,
      dataEntrega:    null,
      comoConheceram: data.historia.comoConheceram,
      cidade:         data.historia.cidade,
      momentoTipo:    null,
    },
    carta:     { texto: data.carta.texto, assinatura: '' },
    cartaFinal:{ texto: data.cartaFinal.texto, assinatura: data.cartaFinal.assinatura },
    galeria:   { fotos: data.galeria.fotos.map(f => f.url) },
    playlist:  { items: data.playlist.items.map(m => ({ titulo: m.titulo, artista: m.artista, urlOriginal: '' })) },
    flipCards:  data.flipCards,
    linhaTempo: data.linhaTempo.map(m => ({ titulo: m.titulo, data: m.data, icone: m.icone ?? null })),
    conquistas: data.conquistas.map(c => ({ titulo: c.titulo, descricao: c.descricao, icone: c.icone ?? null })),
    extras: {
      destino:      { ativo: data.extras.destino.ativo, signoCriador: data.extras.destino.signoCriador || null, signoDestinatario: data.extras.destino.signoDestinatario || null },
      mapaEstrelas: { ativo: data.extras.mapaEstrelas.ativo, data: data.extras.mapaEstrelas.data || null },
      jogo:         { ativo: data.extras.jogo.ativo },
      proposta:     { ativo: data.extras.proposta.ativo, texto: data.extras.proposta.texto || null, tipo: data.extras.proposta.tipo, jaRespondeu: false, resposta: null },
      momentoFinal: { ativo: false },
    },
    meta: { versao: 'v2', hash: data.meta.hash, criadoEm: new Date().toISOString() },
  }
}
