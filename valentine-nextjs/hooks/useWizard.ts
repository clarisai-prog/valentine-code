'use client'

import { useState, useCallback, useRef } from 'react'

export type UniversoId =
  | 'viagem' | 'historias' | 'gamer' | 'musica' | 'evolucao'
  | 'futebol' | 'pet' | 'astros' | 'anime' | 'motores' | 'agro' | 'fe'

export type PlaylistConfig =
  | { tipo: 'link_unico'; url_original: string }
  | { tipo: 'playlist_pronta'; url_original: string; spotify_id?: string }
  | { tipo: 'manual'; musicas_manuais: { titulo: string; artista: string; motivo?: string }[] }

export interface MarcoLinha {
  data_marco: string
  titulo_evento: string
  foto_url?: string | null
  icone?: string | null
}

export interface WizardData {
  // Step 1 — Casal
  nome_criador: string
  nome_destinatario: string
  nasc_criador: string        // MM-DD
  nasc_destinatario: string   // MM-DD
  signo_criador: string
  signo_destinatario: string
  marco_zero_data: string     // YYYY-MM-DD
  tipo_presente: 'relacionamento' | 'pedido_surpresa' | ''
  email_destinatario: string

  // Step 2 — Universo
  config_universo: {
    universo_principal: UniversoId | ''
    universos_secundarios: UniversoId[]
  }
  metadados_casal: {
    personalidades: string[]
    hobbies: string[]
    time_futebol?: string
    nome_pet?: string
    jogo_favorito?: string
    anime_favorito?: string
    veiculo?: string
    titulo_livro?: string
    lugar_viagem?: string
    artista_musical?: string
  }

  // Step 3 — Memórias e Fotos
  textos_abertos: {
    como_conheceram: string
    momento_marcante?: string
    ama_na_pessoa?: string
    torna_diferente?: string
    apelidos?: string[]
  }
  fotos_ids: string[]
  layout_galeria: 'cartoes' | 'stories'
  playlist: PlaylistConfig | null

  // Step 4 — Carta
  carta_texto: string
  carta_assinatura: string

  // Step 5 — Revisão
  modulos_ativos: {
    galeria: boolean
    playlist: boolean
    carta_final: { ativa: boolean; texto: string; assinatura: string }
    flip_cards: boolean
    curiosidades_data: boolean
    linha_do_tempo: boolean
    modo_destino: boolean
    conquistas: boolean
    mapa_estrelas: boolean
    pergunta_personalizada: {
      ativa: boolean
      pergunta: string
      formato: 'sim_nao' | 'texto_livre' | 'multipla_escolha'
      opcoes: { texto: string }[]
      mensagem_pos: string
    }
    proposta: boolean
  }
  linha_tempo: MarcoLinha[]
  conquistas_personalizadas: { titulo_conquista: string }[]
  proposta: { pergunta: string; label_sim: string; label_nao: string; msg_sucesso: string }

  // Step 6 — Checkout
  plano_tipo: 1 | 2 | 3
}

const DEFAULT_MODULOS: WizardData['modulos_ativos'] = {
  galeria: true,
  playlist: true,
  carta_final: { ativa: true, texto: '', assinatura: '' },
  flip_cards: true,
  curiosidades_data: true,
  linha_do_tempo: false,
  modo_destino: true,
  conquistas: false,
  mapa_estrelas: false,
  pergunta_personalizada: {
    ativa: false,
    pergunta: '',
    formato: 'texto_livre',
    opcoes: [],
    mensagem_pos: '',
  },
  proposta: false,
}

const DEFAULT: WizardData = {
  nome_criador: '',
  nome_destinatario: '',
  nasc_criador: '',
  nasc_destinatario: '',
  signo_criador: '',
  signo_destinatario: '',
  marco_zero_data: '',
  tipo_presente: 'relacionamento',
  email_destinatario: '',
  config_universo: { universo_principal: '', universos_secundarios: [] },
  metadados_casal: { personalidades: [], hobbies: [] },
  textos_abertos: { como_conheceram: '' },
  fotos_ids: [],
  layout_galeria: 'cartoes',
  playlist: null,
  carta_texto: '',
  carta_assinatura: '',
  modulos_ativos: DEFAULT_MODULOS,
  linha_tempo: [],
  conquistas_personalizadas: [],
  proposta: { pergunta: '', label_sim: 'Sim!', label_nao: 'Ainda não...', msg_sucesso: '' },
  plano_tipo: 2,
}

export const TOTAL_STEPS = 6

export function useWizard() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<WizardData>(DEFAULT)
  const [presenteId, setPresenteId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const update = useCallback((patch: Partial<WizardData>) => {
    setData((prev) => ({ ...prev, ...patch }))
  }, [])

  const next = useCallback(() => setStep((s) => Math.min(s + 1, TOTAL_STEPS)), [])
  const back = useCallback(() => setStep((s) => Math.max(s - 1, 1)), [])
  const goTo = useCallback((n: number) => setStep(n), [])

  const createDraft = useCallback(async (): Promise<string | null> => {
    setSaving(true)
    setError(null)
    try {
      const res = await fetch('/api/presentes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome_criador: data.nome_criador.trim(),
          nome_destinatario: data.nome_destinatario.trim(),
          nasc_criador: data.nasc_criador || null,
          nasc_destinatario: data.nasc_destinatario || null,
          signo_criador: data.signo_criador || null,
          signo_destinatario: data.signo_destinatario || null,
          marco_zero_data: data.marco_zero_data || null,
          tipo_presente: data.tipo_presente || null,
          email_destinatario: data.email_destinatario || null,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao criar rascunho')
      const id = json.presente?.id as string
      setPresenteId(id)
      return id
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar')
      return null
    } finally {
      setSaving(false)
    }
  }, [data])

  const autosave = useCallback((patch: Partial<WizardData>, id?: string) => {
    const pid = id ?? presenteId
    if (!pid) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      try {
        await fetch(`/api/presentes/${pid}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        })
      } catch {
        // ignore autosave errors silently
      }
    }, 3000)
  }, [presenteId])

  const saveStep = useCallback(async (patch: Record<string, unknown>, id?: string): Promise<boolean> => {
    const pid = id ?? presenteId
    if (!pid) return false
    setSaving(true)
    setError(null)
    try {
      const res = await fetch(`/api/presentes/${pid}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao salvar')
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar')
      return false
    } finally {
      setSaving(false)
    }
  }, [presenteId])

  return {
    step,
    totalSteps: TOTAL_STEPS,
    data,
    update,
    next,
    back,
    goTo,
    presenteId,
    setPresenteId,
    createDraft,
    autosave,
    saveStep,
    saving,
    error,
    setError,
  }
}
