import type { Database } from '@/lib/db-types'

export type PresenteRow = Database['public']['Tables']['presentes']['Row']
export type FotoRow = Database['public']['Tables']['fotos']['Row']
export type PlaylistItemRow = Database['public']['Tables']['playlist_items']['Row']
export type LinhaTempoRow = Database['public']['Tables']['linha_tempo']['Row']
export type ConquistaRow = Database['public']['Tables']['conquistas']['Row']
export type PropostaRow = Database['public']['Tables']['propostas']['Row']

export interface ExperienciaData {
  presente: PresenteRow
  fotos: FotoRow[]
  playlist: PlaylistItemRow | null
  linha_tempo: LinhaTempoRow[]
  conquistas: ConquistaRow[]
  proposta: PropostaRow | null
}

export interface ModulosAtivos {
  galeria?: boolean
  playlist?: boolean
  carta_final?: { ativa: boolean; texto: string; assinatura: string }
  flip_cards?: boolean
  curiosidades_data?: boolean
  linha_do_tempo?: boolean
  modo_destino?: boolean
  conquistas?: boolean
  mapa_estrelas?: boolean
  pergunta_personalizada?: {
    ativa: boolean
    pergunta: string
    formato: 'sim_nao' | 'texto_livre' | 'multipla_escolha'
    opcoes: { texto: string }[]
    mensagem_pos: string
  }
  proposta?: boolean
}

export interface ConfigUniverso {
  universo_principal?: string
  universos_secundarios?: string[]
}

export interface MetadadosCasal {
  personalidades?: string[]
  hobbies?: string[]
  nome_pet?: string
  time_futebol?: string
  jogo_favorito?: string
  anime_favorito?: string
  artista_musical?: string
  cidade_encontro?: string
  horario_encontro?: string
}

export interface PlaylistConfig {
  tipo: 'link_unico' | 'playlist_pronta' | 'manual'
  url_original?: string
  spotify_id?: string
  musicas_manuais?: { titulo: string; artista: string; motivo?: string }[]
}
