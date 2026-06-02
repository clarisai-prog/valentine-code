import { test, expect } from '@playwright/test'

/**
 * Smoke tests — verificam que o servidor está respondendo e headers de segurança estão presentes.
 * Estes testes rodam sem auth e sem banco — apenas HTTP.
 */

test.describe('Smoke — rotas públicas', () => {
  test('home page carrega com status 200', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)
  })

  test('página de criação carrega', async ({ page }) => {
    const response = await page.goto('/create')
    expect(response?.status()).toBe(200)
  })

  test('página de login carrega', async ({ page }) => {
    const response = await page.goto('/auth/login')
    expect(response?.status()).toBe(200)
  })

  test('página de registro carrega', async ({ page }) => {
    const response = await page.goto('/auth/register')
    expect(response?.status()).toBe(200)
  })
})

test.describe('Smoke — endpoint de saúde', () => {
  test('GET /api/health retorna healthy com estrutura correta', async ({ request }) => {
    const res = await request.get('/api/health')
    expect(res.status()).toBe(200)

    const body = await res.json()
    expect(body).toMatchObject({
      status: 'healthy',
      checks: {
        db: { status: 'ok' },
      },
    })
    expect(typeof body.uptime_s).toBe('number')
    expect(typeof body.version).toBe('string')
    expect(typeof body.timestamp).toBe('string')
  })
})

test.describe('Smoke — headers de segurança', () => {
  test('resposta da home tem headers de segurança obrigatórios', async ({ request }) => {
    const res = await request.get('/')
    const headers = res.headers()

    expect(headers['x-frame-options']).toBe('DENY')
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['content-security-policy']).toBeTruthy()
    expect(headers['referrer-policy']).toBeTruthy()
  })
})

test.describe('Smoke — endpoints protegidos', () => {
  test('GET /api/presentes sem auth retorna 401', async ({ request }) => {
    const res = await request.get('/api/presentes')
    expect(res.status()).toBe(401)
  })

  test('GET /api/dashboard sem auth retorna 401', async ({ request }) => {
    const res = await request.get('/api/dashboard')
    expect(res.status()).toBe(401)
  })

  test('GET /api/auth/me sem auth retorna authenticated false', async ({ request }) => {
    const res = await request.get('/api/auth/me')
    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(body.authenticated).toBe(false)
  })
})

test.describe('Smoke — rate limiting público', () => {
  test('POST /api/acceptance em slug inexistente retorna 404 (não 500)', async ({ request }) => {
    const res = await request.post('/api/acceptance', {
      data: { slug: 'slug-que-nao-existe-abc123', answer: 'yes' },
    })
    // Deve ser 404 (presente não encontrado) ou 400 (validação), nunca 500
    expect(res.status()).toBeLessThan(500)
  })
})
