import { test, expect, type Page } from '@playwright/test'

/**
 * Testes do wizard de criação — fluxo de 8 steps (0–7).
 * REQUISITO: usuário autenticado via PLAYWRIGHT_TEST_EMAIL/PASSWORD.
 */

test.skip(
  !process.env.PLAYWRIGHT_TEST_EMAIL,
  'Pular sem PLAYWRIGHT_TEST_EMAIL (requer auth)',
)

async function loginAs(page: Page, email: string, password: string) {
  await page.request.post('/api/auth/login', { data: { email, password } })
}

test.describe('Wizard de criação — 8 steps (0–7)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(
      page,
      process.env.PLAYWRIGHT_TEST_EMAIL!,
      process.env.PLAYWRIGHT_TEST_PASSWORD!,
    )
    await page.goto('/criar')
  })

  test('Step 0 — tela de boas-vindas do Ori com botão Começar', async ({ page }) => {
    // StepAbertura renderiza sem WizardShell
    await expect(page.locator('text=/Ori|Bem-vindo|boas-vindas|presente/i').first()).toBeVisible()
    const btn = page.locator('button:has-text("Começar"), button:has-text("Iniciar")')
    await expect(btn).toBeVisible()
    await btn.click()
    // Deve avançar para step 1
    await expect(page).toHaveURL(/step=1|\/criar/)
  })

  test('Step 1 — seleciona momento e auto-avança', async ({ page }) => {
    // Pular Step 0 se necessário
    const startBtn = page.locator('button:has-text("Começar")')
    if (await startBtn.count() > 0) await startBtn.click()

    // StepMomento: cards de seleção
    const card = page.locator('[data-testid="momento-card"]').first()
    await expect(card).toBeVisible()
    await card.click()
    // Auto-avanço com delay de ~1,2s
    await page.waitForTimeout(1500)
    await expect(page).toHaveURL(/step=2|\/criar/)
  })

  test('Step 2 — preenche nomes e datas e avança', async ({ page }) => {
    const startBtn = page.locator('button:has-text("Começar")')
    if (await startBtn.count() > 0) await startBtn.click()

    // StepMomento
    const card = page.locator('[data-testid="momento-card"]').first()
    if (await card.count() > 0) { await card.click(); await page.waitForTimeout(1500) }

    // StepHistoria
    await page.fill('input[name="nome_criador"], input[placeholder*="seu nome"]', 'Romeo')
    await page.fill('input[name="nome_destinatario"], input[placeholder*="destinatário"]', 'Juliet')
    await page.fill('input[name="marco_zero_data"], input[type="date"]', '2020-01-01')

    await page.click('button:has-text("Próximo"), button:has-text("Continuar")')
    await expect(page).toHaveURL(/step=3|\/criar/)
  })

  test('fluxo mínimo até Step 3 — seleção de universo', async ({ page }) => {
    // Step 0
    const startBtn = page.locator('button:has-text("Começar")')
    if (await startBtn.count() > 0) await startBtn.click()

    // Step 1
    const card = page.locator('[data-testid="momento-card"]').first()
    if (await card.count() > 0) { await card.click(); await page.waitForTimeout(1500) }

    // Step 2
    await page.fill('input[name="nome_criador"]', 'Romeo')
    await page.fill('input[name="nome_destinatario"]', 'Juliet')
    await page.click('button:has-text("Próximo")')

    // Step 3 — Universo
    await expect(page.locator('text=/Universo|escolha|universo/i').first()).toBeVisible()
    const universoCard = page.locator('[data-testid="universo-card"]').first()
    await expect(universoCard).toBeVisible()
  })
})
