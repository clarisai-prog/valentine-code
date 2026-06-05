'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { DEFAULT_WIZARD, migrarWizardDataV1paraV2, presenteRowToWizardData, type WizardData } from '@/lib/presente/wizardtypes'
import { TOTAL_STEPS } from '@/app/criar/_config/steps'

export type { WizardData, UniversoId, MomentoTipo, MomentoSubtipoPedido, MomentoSubtipoData, PlaylistConfig, YoutubeFaixa, MarcoLinha } from '@/lib/presente/wizardtypes'
export { DEFAULT_WIZARD } from '@/lib/presente/wizardtypes'

// Re-export do registry (fonte única). Steps importam TOTAL_STEPS daqui.
export { TOTAL_STEPS }

const DRAFT_KEY = 'amori:rascunho:v2'
const DRAFT_TTL_MS = 30 * 24 * 60 * 60 * 1000 // 30 dias

interface DraftEnvelope {
  schemaVersion: 2
  presenteId: string
  step: number
  data: WizardData
  savedAt: number // timestamp ms
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function deepMerge(base: any, patch: any): any {
  const result = { ...base }
  for (const key of Object.keys(patch)) {
    const v = patch[key]
    if (v !== undefined && v !== null && typeof v === 'object' && !Array.isArray(v) && base[key] !== null && typeof base[key] === 'object' && !Array.isArray(base[key])) {
      result[key] = deepMerge(base[key], v)
    } else if (v !== undefined) {
      result[key] = v
    }
  }
  return result
}

function getDraft(): DraftEnvelope | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as DraftEnvelope
    if (!parsed?.presenteId) return null
    // TTL check
    if (Date.now() - (parsed.savedAt ?? 0) > DRAFT_TTL_MS) {
      localStorage.removeItem(DRAFT_KEY)
      return null
    }
    return parsed
  } catch { return null }
}

function migrateAndLoad(raw: DraftEnvelope): { data: WizardData; step: number; presenteId: string } {
  const rawData = raw.data as unknown as Record<string, unknown>

  let data: WizardData
  if (rawData.schema_version === 2) {
    // v2 — deep merge com DEFAULT para garantir campos novos
    data = deepMerge(DEFAULT_WIZARD, rawData) as WizardData
  } else {
    // v1 legado — migrar
    data = migrarWizardDataV1paraV2(rawData)
  }

  return { data, step: raw.step ?? 1, presenteId: raw.presenteId }
}

export function useWizard() {
  const [step, setStep] = useState(0)
  const [data, setData] = useState<WizardData>(DEFAULT_WIZARD)
  const [presenteId, setPresenteId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Inicia false (igual no servidor) e só checa o localStorage após montar —
  // evita mismatch de hidratação (#418): o modal de rascunho dependia de
  // getDraft() em tempo de render, que retorna null no SSR e o rascunho no client.
  const [hasDraft, setHasDraft] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setHasDraft(getDraft() !== null)
  }, [])

  // Persiste no localStorage sempre que state muda (só após draft criado no DB)
  useEffect(() => {
    if (!presenteId) return
    const timer = setTimeout(() => {
      const envelope: DraftEnvelope = {
        schemaVersion: 2,
        presenteId,
        step,
        data,
        savedAt: Date.now(),
      }
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(envelope))
      } catch {
        // Safari privado ou storage cheio — ignorar silenciosamente
      }
    }, 50)
    return () => clearTimeout(timer)
  }, [data, presenteId, step])

  const update = useCallback((patch: Partial<WizardData>) => {
    setData((prev) => deepMerge(prev, patch) as WizardData)
  }, [])

  const next = useCallback(() => setStep((s) => Math.min(s + 1, TOTAL_STEPS)), [])
  const back = useCallback(() => setStep((s) => Math.max(s - 1, 0)), [])
  const goTo = useCallback((n: number) => setStep(Math.max(0, Math.min(n, TOTAL_STEPS))), [])

  function loadDraft() {
    const saved = getDraft()
    if (!saved) return
    const { data: merged, step: savedStep, presenteId: pid } = migrateAndLoad(saved)
    setData(merged)
    setStep(Math.min(savedStep, TOTAL_STEPS)) // clamp: drafts antigos podem ter step > TOTAL_STEPS
    setPresenteId(pid)
    setHasDraft(false)
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY)
      // Limpar também a chave v1 legada
      localStorage.removeItem('amori:rascunho')
    } catch {
      // localStorage indisponível — não há o que limpar
    }
    setHasDraft(false)
  }

  // Cria o rascunho no banco no Step 0 (antes de Step 1 ser exibido)
  const createDraft = useCallback(async (): Promise<string | null> => {
    setSaving(true)
    setError(null)
    try {
      const res = await fetch('/api/presentes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome_criador: data.nome_criador.trim() || '_rascunho_',
          nome_destinatario: data.nome_destinatario.trim() || '_rascunho_',
          schema_version: 2,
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
  }, [data.nome_criador, data.nome_destinatario])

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
      } catch { /* ignore silently — localStorage tem o estado */ }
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

  // Lê o presenteId do rascunho salvo no localStorage SEM carregá-lo no estado.
  // Usado pela correção #5: ao "começar do zero" precisamos do id para apagar o
  // rascunho antigo no servidor antes de limpar o envelope local.
  const peekDraftId = useCallback((): string | null => getDraft()?.presenteId ?? null, [])

  // Retoma um rascunho a partir do SERVIDOR (não do localStorage) — caminho do
  // botão "Continuar rascunho" do dashboard (`/criar?id=`). Funciona em qualquer
  // navegador/device. Recusa presente já ativo (não é rascunho). Retoma na etapa
  // de História (1ª com dados); o chat reinicia mas os campos já vêm preenchidos.
  const loadFromServer = useCallback(async (id: string): Promise<boolean> => {
    setSaving(true)
    setError(null)
    try {
      const res = await fetch(`/api/presentes/${id}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao carregar o rascunho')
      if (json.presente?.status_ativo) {
        throw new Error('Este presente já foi pago e não pode ser editado pelo assistente.')
      }
      setData(presenteRowToWizardData(json.presente))
      setPresenteId(id)
      setStep(2) // História
      setHasDraft(false)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar o rascunho')
      return false
    } finally {
      setSaving(false)
    }
  }, [])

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
    hasDraft,
    loadDraft,
    loadFromServer,
    clearDraft,
    peekDraftId,
    createDraft,
    autosave,
    saveStep,
    saving,
    error,
    setError,
  }
}

export type UseWizardReturn = ReturnType<typeof useWizard>
