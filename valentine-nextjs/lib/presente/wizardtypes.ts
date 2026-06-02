'use client'

export type UniversoId =
  | 'viagem' | 'historias' | 'gamer' | 'musica' | 'evolucao'
  | 'futebol' | 'pet' | 'astros' | 'anime' | 'motores' | 'agro' | 'fe'

export type MomentoTipo = 'pedido_especial' | 'comemorar_data' | 'outro' | ''

export type MomentoSubtipoPedido =
  | 'namoro' | 'casamento' | 'desculpas' | 'reconciliacao' | 'surpresa' | 'outro'

export type MomentoSubtipoData =
  | 'aniversario_namoro' | 'mesversario' | 'aniversario_pessoa'
  | 'dia_namorados' | 'primeira_viagem' | 'data_especial' | 'outro'

export interface YoutubeFaixa {
  youtube_id: string
  titulo: string
  artista: string
  thumb_url: string
  mensagem?: string
}

export type PlaylistConfig =
  | { tipo: 'link_unico'; url_original: string }
  | { tipo: 'playlist_pronta'; url_original: string; spotify_id?: string }
  | { tipo: 'manual'; musicas_manuais: { titulo: string; artista: string; motivo?: string }[] }
  | { tipo: 'youtube'; faixas: YoutubeFaixa[] }

export interface MarcoLinha {
  data_marco: string
  titulo_evento: string
  foto_url?: string | null
  icone?: string | null
}

export interface ChatMessage {
  sender: 'ori' | 'user'
  text: string
}

export interface ChatEstado {
  messages: ChatMessage[]
  currentStepIndex: number
  isComplete: boolean
  // Campos extras para steps com lógica customizada
  reactedTo?: string
  encerrado?: boolean
}

export interface WizardData {
  schema_version: 2

  // ETAPA 1 — O Momento
  momento_tipo: MomentoTipo
  momento_subtipo: string
  momento_outro_texto: string

  // ETAPA 2 — A História (Criador — pré-preenchido do perfil)
  nome_criador: string
  nasc_criador: string          // MM-DD
  signo_criador: string

  // ETAPA 2 — A História (Destinatário)
  nome_destinatario: string
  apelido_destinatario: string
  nasc_destinatario: string     // MM-DD
  signo_destinatario: string
  marco_zero_data: string       // YYYY-MM-DD
  data_entrega: string          // YYYY-MM-DD
  cidade_encontro: string       // opcional
  como_conheceram: string       // texto curto, opcional

  // ETAPA 3 — Universo
  config_universo: {
    universo_principal: UniversoId | ''
    universos_secundarios: UniversoId[]
  }
  metadados_casal: {
    personalidades: string[]
    hobbies: string[]
    estilo_ambiente?: string
    time_futebol?: string
    nome_pet?: string
    jogo_favorito?: string
    anime_favorito?: string
    veiculo?: string
    artista_musical?: string
    lugar_viagem?: string
    // legado — mantido para compat
    tipo_relacao?: 'namoro' | 'casamento' | 'amizade' | 'familia' | 'outro'
    apelido?: string
    chamada_diaria?: string
  }

  // Estado de conversação persistente (sobrevive a voltar/avancar)
  chat_estado?: {
    momento?: ChatEstado
    historia?: ChatEstado
    universo?: ChatEstado
  }

  // ETAPA 4 — Construção
  fotos_ids: string[]
  playlist: PlaylistConfig | null
  carta_abertura_texto: string
  carta_abertura_assinatura: string
  carta_final_texto: string
  carta_final_assinatura: string

  // ETAPA 5 — Expansões
  addon_jornada: boolean
  addon_ceu_estelar: boolean
  addon_momento_final: boolean
  momento_final_pergunta: string
  momento_final_label_sim: string
  momento_final_label_nao: string

  // ETAPA 6 — Plano
  plano_tipo: 1 | 2 | 3

  // ── Compat v1 (mantidos para leitura de presentes antigos) ────────────────
  tipo_presente?: 'relacionamento' | 'pedido_surpresa' | ''
  email_destinatario?: string
  textos_abertos?: {
    como_conheceram?: string
    momento_marcante?: string
    ama_na_pessoa?: string
    torna_diferente?: string
    apelidos?: string[]
    apelido_personalizado?: string
  }
  addon_jogo?: boolean
  carta_texto?: string          // legado → mapeado para carta_abertura_texto
  carta_assinatura?: string     // legado → mapeado para carta_abertura_assinatura
  proposta?: {
    pergunta: string
    label_sim: string
    label_nao: string
    msg_sucesso: string
  }
  modulos_ativos?: {
    galeria: boolean
    playlist: boolean
    carta_final: { ativa: boolean; texto?: string; assinatura?: string }
    flip_cards: boolean
    curiosidades_data: boolean
    linha_do_tempo: boolean
    mapa_estrelas: boolean
    conquistas: boolean
    modo_destino?: boolean
    pergunta_personalizada: {
      ativa: boolean
      pergunta: string
      formato: 'sim_nao' | 'texto_livre' | 'multipla_escolha'
      opcoes: { texto: string }[]
      mensagem_pos: string
    }
    proposta: boolean
  }
  linha_tempo?: MarcoLinha[]
  conquistas_personalizadas?: { titulo_conquista: string }[]
}

// ─── v1 para compatibilidade de leitura ──────────────────────────────────────
interface WizardDataV1Partial {
  schema_version?: 1 | undefined
  tipo_presente?: string
  email_destinatario?: string
  textos_abertos?: {
    como_conheceram?: string
    momento_marcante?: string
    ama_na_pessoa?: string
  }
  modulos_ativos?: Record<string, unknown>
  proposta?: { pergunta?: string; label_sim?: string; label_nao?: string; msg_sucesso?: string }
  addon_jogo?: boolean
  carta_texto?: string
  carta_assinatura?: string
  [key: string]: unknown
}

export function migrarWizardDataV1paraV2(v1: WizardDataV1Partial): WizardData {
  return {
    ...DEFAULT_WIZARD,
    nome_criador: String(v1.nome_criador ?? ''),
    nome_destinatario: String(v1.nome_destinatario ?? ''),
    apelido_destinatario: String((v1.metadados_casal as Record<string, unknown>)?.apelido ?? ''),
    nasc_criador: String(v1.nasc_criador ?? ''),
    nasc_destinatario: String(v1.nasc_destinatario ?? ''),
    signo_criador: String(v1.signo_criador ?? ''),
    signo_destinatario: String(v1.signo_destinatario ?? ''),
    marco_zero_data: String(v1.marco_zero_data ?? ''),
    momento_tipo: '',
    momento_subtipo: '',
    momento_outro_texto: '',
    data_entrega: '',
    cidade_encontro: '',
    como_conheceram: String(v1.textos_abertos?.como_conheceram ?? ''),
    config_universo: (v1.config_universo as WizardData['config_universo']) ?? { universo_principal: '', universos_secundarios: [] },
    metadados_casal: (v1.metadados_casal as WizardData['metadados_casal']) ?? { personalidades: [], hobbies: [] },
    fotos_ids: Array.isArray(v1.fotos_ids) ? v1.fotos_ids as string[] : [],
    playlist: (v1.playlist as WizardData['playlist']) ?? null,
    carta_abertura_texto: String(v1.carta_texto ?? v1.carta_abertura_texto ?? ''),
    carta_abertura_assinatura: String(v1.carta_assinatura ?? v1.carta_abertura_assinatura ?? ''),
    carta_final_texto: '',
    carta_final_assinatura: '',
    addon_jornada: Boolean(v1.addon_jogo ?? false),
    addon_ceu_estelar: false,
    addon_momento_final: false,
    momento_final_pergunta: '',
    momento_final_label_sim: 'Sim',
    momento_final_label_nao: 'Não',
    plano_tipo: ([1, 2, 3].includes(v1.plano_tipo as number) ? v1.plano_tipo : 2) as 1 | 2 | 3,
  }
}

export const DEFAULT_WIZARD: WizardData = {
  schema_version: 2,

  // Etapa 1
  momento_tipo: '',
  momento_subtipo: '',
  momento_outro_texto: '',

  // Etapa 2
  nome_criador: '',
  nasc_criador: '',
  signo_criador: '',
  nome_destinatario: '',
  apelido_destinatario: '',
  nasc_destinatario: '',
  signo_destinatario: '',
  marco_zero_data: '',
  data_entrega: '',
  cidade_encontro: '',
  como_conheceram: '',

  // Etapa 3
  config_universo: { universo_principal: '', universos_secundarios: [] },
  metadados_casal: { personalidades: [], hobbies: [] },

  // Estado de conversação
  chat_estado: {},

  // Etapa 4
  fotos_ids: [],
  playlist: null,
  carta_abertura_texto: '',
  carta_abertura_assinatura: '',
  carta_final_texto: '',
  carta_final_assinatura: '',

  // Etapa 5
  addon_jornada: false,
  addon_ceu_estelar: false,
  addon_momento_final: false,
  momento_final_pergunta: '',
  momento_final_label_sim: 'Sim',
  momento_final_label_nao: 'Não',

  // Etapa 6
  plano_tipo: 2,

  // Compat v1
  tipo_presente: 'relacionamento',
  email_destinatario: '',
  textos_abertos: { como_conheceram: '' },
  addon_jogo: false,
  carta_texto: '',
  carta_assinatura: '',
  proposta: { pergunta: '', label_sim: 'Sim! 💖', label_nao: 'Ainda não...', msg_sucesso: '' },
  modulos_ativos: {
    galeria: true,
    playlist: true,
    carta_final: { ativa: true, texto: '', assinatura: '' },
    flip_cards: true,
    curiosidades_data: true,
    linha_do_tempo: false,
    mapa_estrelas: false,
    conquistas: false,
    modo_destino: true,
    pergunta_personalizada: {
      ativa: false,
      pergunta: '',
      formato: 'texto_livre',
      opcoes: [],
      mensagem_pos: '',
    },
    proposta: false,
  },
  linha_tempo: [],
  conquistas_personalizadas: [],
}
