import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import type { useRouter } from 'next/navigation'
import { useWizardPersistence } from '@/app/criar/_hooks/useWizardPersistence'
import { DEFAULT_WIZARD, type WizardData } from '@/lib/presente/wizardtypes'
import type { UseWizardReturn } from '@/app/criar/_hooks/useWizard'

// ─────────────────────────────────────────────────────────────────────────────
// useWizardPersistence é o ponto único de gravação do WizardData. Estes testes
// fixam o CONTRATO de mapeamento campo→payload de cada persistX() (a auditoria
// pediu cobertura de mapeamento) e as semânticas: best-effort × gate-autoritativo.
// ─────────────────────────────────────────────────────────────────────────────

type Router = ReturnType<typeof useRouter>

/** saveStep mock; controlamos o retorno por teste (sucesso/falha). */
const saveStep = vi.fn<(patch: Record<string, unknown>, id?: string) => Promise<boolean>>()
const createDraft = vi.fn<() => Promise<string | null>>()
const push = vi.fn()

function makeWizard(
  dataOverrides: Partial<WizardData> = {},
  wizardOverrides: Partial<UseWizardReturn> = {},
): UseWizardReturn {
  const data: WizardData = { ...DEFAULT_WIZARD, ...dataOverrides }
  return {
    step: 2,
    totalSteps: 4,
    data,
    update: vi.fn(),
    next: vi.fn(),
    back: vi.fn(),
    goTo: vi.fn(),
    presenteId: 'pid-123',
    setPresenteId: vi.fn(),
    hasDraft: false,
    loadDraft: vi.fn(),
    clearDraft: vi.fn(),
    peekDraftId: vi.fn(() => null),
    createDraft,
    autosave: vi.fn(),
    saveStep,
    saving: false,
    error: null,
    setError: vi.fn(),
    ...wizardOverrides,
  } as unknown as UseWizardReturn
}

const router = { push } as unknown as Router

function setup(dataOverrides: Partial<WizardData> = {}, wizardOverrides: Partial<UseWizardReturn> = {}) {
  const wizard = makeWizard(dataOverrides, wizardOverrides)
  const { result } = renderHook(() => useWizardPersistence(wizard, router))
  return { wizard, persistence: result.current }
}

beforeEach(() => {
  vi.clearAllMocks()
  saveStep.mockResolvedValue(true)
  createDraft.mockResolvedValue('pid-novo')
  global.fetch = vi.fn().mockResolvedValue({ ok: true } as Response) as typeof fetch
})

describe('persistHistoria — mapeamento + efeitos', () => {
  it('faz trim dos nomes e usa null para opcionais vazios; grava schema_version 2', async () => {
    const { persistence } = setup({
      nome_criador: '  Romeu  ',
      nome_destinatario: '  Julieta  ',
      apelido_destinatario: '   ',
      nasc_criador: '03-15',
      marco_zero_data: '2020-01-01',
      cidade_encontro: '  Verona  ',
      como_conheceram: '',
      momento_tipo: 'comemorar_data',
    })

    const ok = await persistence.persistHistoria()
    expect(ok).toBe(true)

    const [patch, id] = saveStep.mock.calls[0]
    expect(id).toBe('pid-123')
    expect(patch).toMatchObject({
      nome_criador: 'Romeu',
      nome_destinatario: 'Julieta',
      apelido_destinatario: null, // só espaços → null
      nasc_criador: '03-15',
      marco_zero_data: '2020-01-01',
      cidade_encontro: 'Verona',
      como_conheceram: null, // vazio → null
      momento_tipo: 'comemorar_data',
      schema_version: 2,
    })
  })

  it('cria o rascunho quando ainda não há presenteId e usa o id criado', async () => {
    const { persistence } = setup({ nome_destinatario: 'Julieta' }, { presenteId: null })

    await persistence.persistHistoria()

    expect(createDraft).toHaveBeenCalledTimes(1)
    expect(saveStep.mock.calls[0][1]).toBe('pid-novo')
  })

  it('retorna false e não salva se a criação do rascunho falhar', async () => {
    createDraft.mockResolvedValueOnce(null)
    const { persistence } = setup({}, { presenteId: null })

    const ok = await persistence.persistHistoria()

    expect(ok).toBe(false)
    expect(saveStep).not.toHaveBeenCalled()
  })

  it('dispara sync de perfil e geração da linha do tempo em background', async () => {
    const { persistence } = setup({ nome_criador: 'Romeu', nasc_criador: '03-15' })

    await persistence.persistHistoria()

    const urls = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.map((c) => c[0])
    expect(urls).toContain('/api/auth/profile')
    expect(urls).toContain('/api/gerar-linha-do-tempo')
  })
})

describe('persistUniverso — best-effort (não bloqueia)', () => {
  it('mapeia config_universo, metadados, cidade e add-ons Céu/Momento', async () => {
    const { persistence } = setup({
      cidade_encontro: '  Paris  ',
      addon_ceu_estelar: true,
      addon_momento_final: true,
      momento_final_pergunta: 'Casa comigo?',
      momento_final_label_sim: 'Sim!',
      momento_final_label_nao: 'Ainda não',
    })

    await persistence.persistUniverso()

    const [patch] = saveStep.mock.calls[0]
    expect(patch).toMatchObject({
      cidade_encontro: 'Paris',
      addon_ceu_estelar: true,
      addon_momento_final: true,
      momento_final_pergunta: 'Casa comigo?',
      momento_final_label_sim: 'Sim!',
      momento_final_label_nao: 'Ainda não',
    })
    expect(patch).toHaveProperty('config_universo')
    expect(patch).toHaveProperty('metadados_casal')
  })

  it('retorna true MESMO quando o save falha (persistência adiantada, não é gate)', async () => {
    saveStep.mockResolvedValueOnce(false)
    const { persistence } = setup()

    await expect(persistence.persistUniverso()).resolves.toBe(true)
  })

  it('sem presenteId retorna true sem chamar saveStep', async () => {
    const { persistence } = setup({}, { presenteId: null })

    await expect(persistence.persistUniverso()).resolves.toBe(true)
    expect(saveStep).not.toHaveBeenCalled()
  })
})

describe('persistConstrucao — gate autoritativo antes do checkout', () => {
  it('grava cartas + TODOS os add-ons (incluindo addon_jornada)', async () => {
    const { persistence } = setup({
      carta_abertura_texto: 'Oi',
      carta_final_texto: 'Tchau',
      addon_jornada: true,
      addon_ceu_estelar: true,
      addon_momento_final: false,
    })

    await persistence.persistConstrucao()

    const [patch] = saveStep.mock.calls[0]
    expect(patch).toMatchObject({
      carta_abertura_texto: 'Oi',
      carta_final_texto: 'Tchau',
      addon_jornada: true,
      addon_ceu_estelar: true,
      addon_momento_final: false,
    })
  })

  it('retorna false quando o save falha (bloqueia ida ao pagamento)', async () => {
    saveStep.mockResolvedValueOnce(false)
    const { persistence } = setup({ addon_jornada: true })

    await expect(persistence.persistConstrucao()).resolves.toBe(false)
  })

  it('faz POST da playlist quando há playlist configurada', async () => {
    const { persistence } = setup({
      playlist: { tipo: 'youtube', faixas: [] } as unknown as WizardData['playlist'],
    })

    await persistence.persistConstrucao()

    const urls = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.map((c) => c[0])
    expect(urls).toContain('/api/wizard/etapa-1-5/playlist')
  })
})

describe('goToCheckout', () => {
  it('redireciona para /checkout com o presenteId', async () => {
    const { persistence } = setup()

    await persistence.goToCheckout()

    expect(push).toHaveBeenCalledWith('/checkout?presenteId=pid-123')
  })

  it('aborta (não redireciona) sem presenteId', async () => {
    const { persistence } = setup({}, { presenteId: null })

    await persistence.goToCheckout()

    expect(push).not.toHaveBeenCalled()
  })
})
