// Tipos e defaults do Wizard de criação (`app/criar`).
//
// NÃO marcar com 'use client': é um módulo puro de tipos + uma constante + uma
// função pura. A diretiva forçaria o módulo (e tudo que ele importa) para o
// bundle client e criaria uma fronteira server/client desnecessária.
//
// Estrutura: `WizardData` é o NÚCLEO v2 (o que o wizard coleta hoje). A leitura
// de presentes/rascunhos v1 antigos é feita por `migrarWizardDataV1paraV2`, que
// mapeia os campos legados para o núcleo v2 — então o núcleo não precisa carregar
// os campos legados. O contrato de gravação no banco vive em `presenteCreateSchema`
// / `PatchSchema` (rotas), não aqui.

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

export interface MetadadosCasal {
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
  // legado — mantido para compat de leitura
  tipo_relacao?: 'namoro' | 'casamento' | 'amizade' | 'familia' | 'outro'
  apelido?: string
  chamada_diaria?: string
}

// ─── Núcleo v2 (o que o wizard coleta hoje) ──────────────────────────────────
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
  metadados_casal: MetadadosCasal

  // Estado de conversação persistente (sobrevive a voltar/avancar) —
  // vive APENAS no envelope do rascunho em localStorage; não vai a schema de API.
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
}

// ─── Compat v1 — apenas para LEITURA de rascunhos/presentes antigos ───────────
// Forma parcial do dado v1. Consumido só por `migrarWizardDataV1paraV2`, que o
// converte para o núcleo v2 acima. Nenhum step do wizard lê estes campos.
export interface WizardLegacyCompat {
  schema_version?: 1 | undefined
  tipo_presente?: string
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
  carta_texto?: string
  carta_assinatura?: string
  proposta?: { pergunta?: string; label_sim?: string; label_nao?: string; msg_sucesso?: string }
  modulos_ativos?: Record<string, unknown>
  linha_tempo?: MarcoLinha[]
  conquistas_personalizadas?: { titulo_conquista: string }[]
  [key: string]: unknown
}

export function migrarWizardDataV1paraV2(v1: WizardLegacyCompat): WizardData {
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

// Mapeia uma linha de `presentes` (snake_case, vinda do GET /api/presentes/[id])
// de volta para o WizardData — usado para RETOMAR um rascunho do servidor
// (ex.: em outro navegador, onde o localStorage não tem o envelope). É o inverso
// das gravações de `useWizardPersistence`. Campos só de localStorage (chat_estado,
// playlist, fotos) não vêm daqui — o servidor já guarda fotos/playlist em tabelas
// próprias; o chat reinicia (sem transcript) com os dados já preenchidos.
export function presenteRowToWizardData(row: Record<string, unknown>): WizardData {
  const s = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v))
  const d10 = (v: unknown): string => s(v).slice(0, 10) // YYYY-MM-DD
  const semPlaceholder = (v: unknown): string => { const t = s(v); return t === '_rascunho_' ? '' : t }
  const cfg = (row.config_universo as WizardData['config_universo'] | null) ?? null
  const meta = (row.metadados_casal as Partial<WizardData['metadados_casal']> | null) ?? null
  return {
    ...DEFAULT_WIZARD,
    momento_tipo: s(row.momento_tipo) as WizardData['momento_tipo'],
    momento_subtipo: s(row.momento_subtipo),
    momento_outro_texto: s(row.momento_outro_texto),
    nome_criador: semPlaceholder(row.nome_criador),
    nasc_criador: s(row.nasc_criador),
    signo_criador: s(row.signo_criador),
    nome_destinatario: semPlaceholder(row.nome_destinatario),
    apelido_destinatario: s(row.apelido_destinatario),
    nasc_destinatario: s(row.nasc_destinatario),
    signo_destinatario: s(row.signo_destinatario),
    marco_zero_data: d10(row.marco_zero_data),
    data_entrega: d10(row.data_entrega),
    cidade_encontro: s(row.cidade_encontro),
    como_conheceram: s(row.como_conheceram),
    config_universo: {
      universo_principal: (cfg?.universo_principal ?? '') as WizardData['config_universo']['universo_principal'],
      universos_secundarios: Array.isArray(cfg?.universos_secundarios) ? cfg.universos_secundarios : [],
    },
    metadados_casal: {
      ...(meta ?? {}),
      personalidades: Array.isArray(meta?.personalidades) ? meta.personalidades : [],
      hobbies: Array.isArray(meta?.hobbies) ? meta.hobbies : [],
    },
    carta_abertura_texto: s(row.carta_abertura_texto),
    carta_abertura_assinatura: s(row.carta_abertura_assinatura),
    carta_final_texto: s(row.carta_final_texto),
    carta_final_assinatura: s(row.carta_final_assinatura),
    addon_jornada: Boolean(row.addon_jogo),
    addon_ceu_estelar: Boolean(row.addon_ceu_estelar),
    addon_momento_final: Boolean(row.addon_momento_final),
    momento_final_pergunta: s(row.momento_final_pergunta),
    momento_final_label_sim: s(row.momento_final_label_sim) || 'Sim',
    momento_final_label_nao: s(row.momento_final_label_nao) || 'Não',
    plano_tipo: ([1, 2, 3].includes(row.plano_tipo as number) ? (row.plano_tipo as number) : 2) as 1 | 2 | 3,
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
}
