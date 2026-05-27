import { test, expect } from '@playwright/test'

/**
 * Testes da jornada do destinatário.
 * Validam desbloqueio e renderização da experiência MVP (5 telas).
 */

test.describe('Experiência do destinatário', () => {
  test('tela de desbloqueio renderiza para hash válido', async ({ page }) => {
    await page.goto('/p/teste-hash-123')
    // TelaDesbloqueioPage deve renderizar com data-testid
    await expect(page.locator('[data-testid="desbloqueio-page"]')).toBeVisible()
  })

  test('código errado exibe mensagem de erro', async ({ page }) => {
    await page.goto('/p/teste-hash-123')
    await page.fill('input[name="codigo"], input[placeholder*="código"]', 'ERRADO01')
    await page.click('button:has-text("Desbloquear"), button:has-text("Entrar")')
    await expect(page.locator('text=/incorreto|errado|inválido|tente novamente/i')).toBeVisible()
  })

  test('código correto abre a experiência MVP', async ({ page }) => {
    await page.goto('/p/teste-hash-123')
    await page.fill('input[name="codigo"]', 'CODIGOOK')
    await page.click('button:has-text("Desbloquear")')
    // Após unlock, MvpExperience renderiza ao menos a TelaAbertura
    await expect(page.locator('[data-testid="tela-abertura"]')).toBeVisible({ timeout: 5000 })
  })
})
