/**
 * Tipos do domínio presente.
 *
 * - PresenteRow / FotoRow / PlaylistItemRow: aliases das Row types do banco
 * - ExperienciaData: schema v2 normalizado (usado pelo preview e editor)
 */
import type { Database } from '../db-types'

export type PresenteRow      = Database['public']['Tables']['presentes']['Row']
export type FotoRow          = Database['public']['Tables']['fotos']['Row']
export type PlaylistItemRow  = Database['public']['Tables']['playlist_items']['Row']

export interface FotoItem {
  url:           string
  orientacao:    'vertical' | 'horizontal' | 'quadrado'
  papel:         'hero' | 'destaque' | 'galeria' | 'polaroid' | 'fundo'
  momento:       'primeiro_encontro' | 'cotidiano' | 'viagem' | 'especial' | 'familia' | 'conquista'
  pesoEmocional: 1 | 2 | 3
  legenda?:      string | null
}

export interface PlaylistItem {
  titulo:   string
  artista:  string
  motivo:   string
  embedUrl?: string
  capa?:     string
}

export interface LinhaTempoItem {
  titulo:    string
  data:      string  // ISO: "AAAA-MM-DD"
  descricao: string
  icone?:    string
}

export interface ConquistaItem {
  titulo:    string
  descricao: string
  icone?:    string
}

export interface FlipCardItem {
  frente: string
  verso:  string
}

export interface ExperienciaData {
  criador:      { nome: string }
  destinatario: { nome: string; apelido?: string }
  universo:     { principal: string }
  historia: {
    marcaZero:      string
    cidade:         string
    comoConheceram: string
    periodo?:       string
  }
  carta:     { texto: string }
  cartaFinal:{ texto: string; assinatura: string }
  galeria:   { fotos: FotoItem[] }
  playlist:  { items: PlaylistItem[] }
  flipCards: FlipCardItem[]
  linhaTempo: LinhaTempoItem[]
  conquistas: ConquistaItem[]
  extras: {
    destino:      { ativo: boolean; signoCriador: string; signoDestinatario: string }
    mapaEstrelas: { ativo: boolean; data: string }
    jogo:         { ativo: boolean }
    proposta: {
      ativo:     boolean
      texto:     string
      tipo:      'sim_nao' | 'pergunta_personalizada'
      labelSim?: string
      labelNao?: string
      opcoes?:   string[]
    }
  }
  meta: { hash: string }
}
