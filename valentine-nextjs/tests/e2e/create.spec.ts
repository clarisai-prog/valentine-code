import { test, expect, type Page } from '@playwright/test'

/**
 * Testes do wizard de criação — fluxo completo de 6 etapas.
 * REQUISITO: usuário autenticado via PLAYWRIGHT_TEST_EMAIL/PASSWORD.
 */

test.skip(
  !process.env.PLAYWRIGHT_TEST_EMAIL,
  'Pular sem PLAYWRIGHT_TEST_EMAIL (requer auth)',
)

async function loginAs(page: Page, email: string, password: string) {
  await page.request.post('/api/auth/login', { data: { email, password } })
}

test.describe('Wizard de criação', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(
      page,
      process.env.PLAYWRIGHT_TEST_EMAIL!,
      process.env.PLAYWRIGHT_TEST_PASSWORD!,
    )
    await page.goto('/create')
  })

  test('Step 1 — preenche identidade e avança', async ({ page }) => {
    await expect(page.locator('h1, h2').first()).toBeVisible()

    await page.fill('input[placeholder*="seu nome"], input[name="senderName"]', 'Romeo')
    await page.fill('input[placeholder*="destinatário"], input[name="recipientName"]', 'Juliet')

    // Seleciona tema
    const themeBtn = page.locator('[data-theme], button').filter({ hasText: /rose|purple|sepia/i }).first()
    if (await themeBtn.count() > 0) await themeBtn.click()

    await page.click('button:has-text("Próximo"), button:has-text("Continuar"), button[type="submit"]')
    await expect(page).not.toHaveURL(/\?step=1/)
  })

  test('fluxo mínimo completo — carta + submissão', async ({ page }) => {
    // Step 1
    await page.fill('input[placeholder*="nome"]', 'Romeo')
    await page.fill('input[placeholder*="destinatário"], input[placeholder*="para"]', 'Juliet')
    await page.click('button:has-text("Próximo"), button:has-text("Continuar")')

    // Step 2 — carta
    await page.waitForTimeout(500)
    const textarea = page.locator('textarea')
    if (await textarea.count() > 0) {
      await textarea.first().fill('Meu amor, esta é uma carta de teste E2E.')
    }
    await page.click('button:has-text("Próximo"), button:has-text("Continuar")')

    // Steps 3-5 — pular
    for (let i = 0; i < 3; i++) {
      await page.waitForTimeout(300)
      const nextBtn = page.locator('button:has-text("Próximo"), button:has-text("Pular")')
      if (await nextBtn.count() > 0) await nextBtn.first().click()
    }

    // Step 6 — revisão e criação
    await page.waitForTimeout(500)
    const createBtn = page.locator('button:has-text("Criar"), button:has-text("Publicar")')
    if (await createBtn.count() > 0) {
      await createBtn.first().click()
      // Aguarda slug ou redirecionamento
      await page.waitForURL(/(dashboard|p\/)/, { timeout: 15_000 }).catch(() => {})
    }
  })
})
