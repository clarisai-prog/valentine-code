import { test, expect } from '@playwright/test'

/**
 * @pending — desbloquear quando TelaDesbloqueioPage for implementada.
 * Estes testes validam a jornada do destinatário.
 */

test.describe.skip('Experiência do destinatário', () => {
  test('tela de desbloqueio renderiza para hash válido', async ({ page }) => {
    await page.goto('/p/teste-hash-123')
    // Se a tela retornar null, este selector falha — forçando a implementação
    await expect(page.locator('[data-testid="desbloqueio-page"]')).toBeVisible()
  })

  test('código errado exibe mensagem de erro', async ({ page }) => {
    await page.goto('/p/teste-hash-123')
    await page.fill('input[name="codigo"], input[placeholder*="código"]', 'ERRADO01')
    await page.click('button:has-text("Desbloquear"), button:has-text("Entrar")')
    await expect(page.locator('text=/incorreto|errado|inválido|tente novamente/i')).toBeVisible()
  })

  test('código correto abre a experiência', async ({ page }) => {
    await page.goto('/p/teste-hash-123')
    await page.fill('input[name="codigo"]', 'CODIGOOK')
    await page.click('button:has-text("Desbloquear")')
    // Após unlock bem-sucedido, templateRouter deve renderizar ao menos uma tela
    await expect(page.locator('[data-testid="tela-abertura"]')).toBeVisible({ timeout: 5000 })
  })
})
