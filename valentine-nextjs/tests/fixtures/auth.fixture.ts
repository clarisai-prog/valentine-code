/* eslint-disable react-hooks/rules-of-hooks */
import { test as base, type Page } from '@playwright/test'

export interface AuthFixtures {
  authenticatedPage: Page
}

/**
 * Fixture que injeta uma página com sessão autenticada.
 * Requer PLAYWRIGHT_TEST_EMAIL e PLAYWRIGHT_TEST_PASSWORD.
 */
export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    const email = process.env.PLAYWRIGHT_TEST_EMAIL
    const password = process.env.PLAYWRIGHT_TEST_PASSWORD

    if (!email || !password) {
      throw new Error(
        'PLAYWRIGHT_TEST_EMAIL e PLAYWRIGHT_TEST_PASSWORD devem ser definidos para usar authenticatedPage',
      )
    }

    await page.request.post('/api/auth/login', {
      data: { email, password },
    })

    await use(page)

    // Cleanup: logout após o teste
    await page.request.post('/api/auth/logout').catch(() => {})
  },
})

export { expect } from '@playwright/test'
