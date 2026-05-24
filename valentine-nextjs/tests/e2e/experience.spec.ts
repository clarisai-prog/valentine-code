import { test, expect } from '@playwright/test'

/**
 * Testes da experiência pública /p/[slug].
 * Os testes de slug real requerem um projeto publicado (PLAYWRIGHT_TEST_SLUG).
 */

test.describe('Experiência pública — slug inválido', () => {
  test('slug inexistente retorna página 404', async ({ page }) => {
    const response = await page.goto('/p/slug-nao-existe-xyz-abc-123')
    expect(response?.status()).toBe(404)
  })
})

test.describe('Experiência pública — slug real', () => {
  test.skip(
    !process.env.PLAYWRIGHT_TEST_SLUG,
    'Pular sem PLAYWRIGHT_TEST_SLUG configurado',
  )

  test('página carrega com conteúdo correto', async ({ page }) => {
    await page.goto(`/p/${process.env.PLAYWRIGHT_TEST_SLUG}`)
    await expect(page).not.toHaveURL('/404')
    // Verifica que algum conteúdo de experiência está presente
    await expect(page.locator('main, article, [data-testid="experience"]').first()).toBeVisible()
  })

  test('analytics são disparados na visita', async ({ page }) => {
    const analyticsRequests: string[] = []
    page.on('request', (req) => {
      if (req.url().includes('/api/analytics')) {
        analyticsRequests.push(req.method())
      }
    })

    await page.goto(`/p/${process.env.PLAYWRIGHT_TEST_SLUG}`)
    await page.waitForTimeout(2_000)

    expect(analyticsRequests.length).toBeGreaterThan(0)
  })

  test('acesso bloqueado por CSP — sem iframe embed', async ({ request }) => {
    const res = await request.get(`/p/${process.env.PLAYWRIGHT_TEST_SLUG}`)
    const xfo = res.headers()['x-frame-options']
    const csp = res.headers()['content-security-policy']
    expect(xfo === 'DENY' || csp?.includes("frame-ancestors 'none'")).toBe(true)
  })
})

test.describe('Aceitação (yes/no proposal)', () => {
  test.skip(
    !process.env.PLAYWRIGHT_TEST_SLUG,
    'Pular sem PLAYWRIGHT_TEST_SLUG configurado',
  )

  test('POST acceptance — idempotência via constraint única', async ({ request }) => {
    const slug = process.env.PLAYWRIGHT_TEST_SLUG!

    const first = await request.post('/api/acceptance', {
      data: { slug, answer: 'yes' },
    })
    // 201 (criado) ou 409 (já existe — unique constraint)
    expect([201, 409]).toContain(first.status())

    const second = await request.post('/api/acceptance', {
      data: { slug, answer: 'yes' },
    })
    expect(second.status()).toBe(409)
  })
})
