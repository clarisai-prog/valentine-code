import type { FlipCardItem } from '@/lib/presente/types'

export interface PresenteContext {
  criador:      { nome: string; nascDiaMes: string | null }
  destinatario: { nome: string; apelido: string | null }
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
  playlist:  { items: { titulo: string; artista: string; urlOriginal: string; youtubeId: string | null; thumbUrl: string | null; mensagem: string | null }[] }
  flipCards:  FlipCardItem[]
  linhaTempo: { titulo: string; data: string; icone: string | null }[]
  conquistas: { titulo: string; descricao: string; icone: string | null }[]
  extras: {
    destino:      { ativo: boolean; signoCriador: string | null; signoDestinatario: string | null; score?: number; leitura?: string | null }
    mapaEstrelas: { ativo: boolean; data: string | null; starUrl?: string | null; moonUrl?: string | null }
    jogo:         { ativo: boolean }
    proposta:     { ativo: boolean; texto: string | null; tipo: 'sim_nao' | 'pergunta_personalizada'; jaRespondeu: boolean; resposta: string | null }
    momentoFinal: { ativo: boolean }
  }
  /** Universo selecionado pelo criador. null = estado zero (TEMA_NEUTRO). */
  universo: { principal: string | null }
  meta: { versao: string; hash: string; criadoEm: string }
}

export interface TemplateCallbacks {
  onAceitar:           () => Promise<void>
  onRecusar:           () => Promise<void>
  onResponderPergunta: (resposta: string) => Promise<void>
}

// A normalização do payload do unlock → PresenteContext vive em
// lib/presente/normalize.ts (normalizePresente). Este arquivo guarda só o
// contrato de tipos (PresenteContext / TemplateCallbacks).
