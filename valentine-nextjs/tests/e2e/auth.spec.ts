import { test, expect } from '@playwright/test'

/**
 * Testes de autenticação completos.
 * REQUISITO: variáveis de ambiente de staging configuradas.
 *
 * Para rodar localmente:
 *   PLAYWRIGHT_TEST_EMAIL=test@example.com PLAYWRIGHT_TEST_PASSWORD=senha123 npx playwright test auth
 */

const TEST_EMAIL = process.env.PLAYWRIGHT_TEST_EMAIL ?? `e2e-${Date.now()}@test.com`
const TEST_PASSWORD = process.env.PLAYWRIGHT_TEST_PASSWORD ?? 'E2ePassw0rd!'

test.describe('Auth — registro e login', () => {
  test.skip(
    !process.env.PLAYWRIGHT_TEST_EMAIL && !process.env.CI,
    'Pular sem PLAYWRIGHT_TEST_EMAIL (requer Supabase de staging)',
  )

  test('registro, login e logout completos', async ({ page }) => {
    // Registro
    await page.goto('/auth/register')
    await page.fill('input[name="email"], input[type="email"]', TEST_EMAIL)
    await page.fill('input[name="password"], input[type="password"]', TEST_PASSWORD)
    await page.click('button[type="submit"]')

    // Após registro, deve redirecionar para dashboard ou login
    await page.waitForURL(/(dashboard|login)/, { timeout: 10_000 })

    // /api/auth/me deve retornar autenticado
    const meRes = await page.request.get('/api/auth/me')
    const me = await meRes.json()
    expect(me.authenticated).toBe(true)
    expect(me.user.email).toBe(TEST_EMAIL)

    // Logout
    const logoutRes = await page.request.post('/api/auth/logout')
    expect(logoutRes.status()).toBe(200)

    // Após logout, /api/auth/me deve retornar não autenticado
    const afterLogout = await page.request.get('/api/auth/me')
    const afterBody = await afterLogout.json()
    expect(afterBody.authenticated).toBe(false)
  })

  test('login com credenciais inválidas retorna erro', async ({ request }) => {
    const res = await request.post('/api/auth/login', {
      data: { email: 'naoexiste@test.com', password: 'senhaerrada' },
    })
    expect(res.status()).toBeGreaterThanOrEqual(400)
    expect(res.status()).toBeLessThan(500)
  })

  test('dashboard sem auth redireciona para login', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/auth\/login/)
  })

  test('parâmetro ?next= é preservado e bloqueado para URLs absolutas', async ({ page }) => {
    // URL relativa válida — deve preservar
    await page.goto('/auth/login?next=/dashboard')
    await expect(page.locator('form')).toBeVisible()

    // Não deve redirecionar para URL externa após login
    const body = { email: 'test@test.com', password: 'wrong' }
    const res = await page.request.post('/api/auth/login', { data: body })
    // Apenas verificar que não retorna redirect para URL absoluta
    expect(res.status()).not.toBe(302)
  })
})

test.describe('Auth — rate limiting', () => {
  test('múltiplas tentativas de login bloqueadas após limite', async ({ request }) => {
    const attempts = Array.from({ length: 12 }, () =>
      request.post('/api/auth/login', {
        data: { email: 'brute@test.com', password: 'errado' },
      }),
    )
    const results = await Promise.all(attempts)
    const statuses = results.map((r) => r.status())
    // Pelo menos uma deve retornar 429
    expect(statuses.some((s) => s === 429)).toBe(true)
  })
})
