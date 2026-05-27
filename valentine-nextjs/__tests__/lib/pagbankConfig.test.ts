import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock logger para não poluir output de testes
vi.mock('@/lib/logger', () => ({
  logger: {
    child: () => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
  },
}))

describe('pagbankConfig', () => {
  const OLD_ENV = process.env

  beforeEach(() => {
    process.env = { ...OLD_ENV, PAGBANK_TOKEN: 'test-token' }
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    process.env = OLD_ENV
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('deve lançar erro se PAGBANK_TOKEN não está configurado', async () => {
    delete process.env.PAGBANK_TOKEN
    const { updateClubPagSettings } = await import('@/lib/pagamento/pagbankConfig')
    await expect(updateClubPagSettings({})).rejects.toThrow('PAGBANK_TOKEN não configurado')
  })

  it('deve chamar PUT /clubepag/settings com headers corretos', async () => {
    const mockFetch = vi.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve('') })
    vi.stubGlobal('fetch', mockFetch)

    const { updateClubPagSettings } = await import('@/lib/pagamento/pagbankConfig')
    await updateClubPagSettings({ cashback: true })

    expect(mockFetch).toHaveBeenCalledWith(
      'https://sandbox.api.pagseguro.com/clubepag/settings',
      expect.objectContaining({
        method: 'PUT',
        headers: expect.objectContaining({
          'Authorization': 'Bearer test-token',
          'X-API-VERSION': '1.0',
        }),
      })
    )
  })

  it('deve chamar GET /clubepag/settings e retornar dados', async () => {
    const mockResponse = { cashback: true, points: false }
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    })
    vi.stubGlobal('fetch', mockFetch)

    const { getClubPagSettings } = await import('@/lib/pagamento/pagbankConfig')
    const result = await getClubPagSettings()

    expect(mockFetch).toHaveBeenCalledWith(
      'https://sandbox.api.pagseguro.com/clubepag/settings',
      expect.objectContaining({ method: 'GET' })
    )
    expect(result).toEqual(mockResponse)
  })

  it('deve lançar erro se resposta não for ok', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: () => Promise.resolve('Unauthorized'),
    })
    vi.stubGlobal('fetch', mockFetch)

    const { updateClubPagSettings } = await import('@/lib/pagamento/pagbankConfig')
    await expect(updateClubPagSettings({})).rejects.toThrow('PagBank config update failed: 401')
  })
})
