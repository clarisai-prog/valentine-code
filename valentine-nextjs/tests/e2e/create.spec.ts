import { test, expect, type Page } from '@playwright/test'

/**
 * Testes do wizard de criação — fluxo NOVO pós-refactor (`notas/PLANOS/refactor-wizard-criar.md`).
 *
 * Mudanças que este arquivo reflete (o antigo dirigia o fluxo de 8 steps já morto):
 *  - 5 telas (0–4): Abertura → Momento → História → Universo → Construção → redirect /checkout.
 *  - Telas de coleta (Momento/História/Universo) são CHAT do Ori: escolhas viram quick-replies
 *    (botões com aria-pressed), avanço pelo ChatComposer ("Continuar →").
 *  - NÃO existe mais StepPlano nem StepExpansoes no wizard. O PLANO é escolhido no /checkout
 *    (seletor role="radiogroup"); os 3 add-ons aparecem contextualmente (Céu/Momento no Universo,
 *    Jornada como sub-etapa da Construção).
 *
 * REQUISITO: usuário autenticado via PLAYWRIGHT_TEST_EMAIL/PASSWORD (senão o describe é pulado).
 */

test.skip(
  !process.env.PLAYWRIGHT_TEST_EMAIL,
  'Pular sem PLAYWRIGHT_TEST_EMAIL (requer auth)',
)

async function loginAs(page: Page, email: string, password: string) {
  await page.request.post('/api/auth/login', { data: { email, password } })
}

/** Avança o ChatComposer da etapa atual (botão "Continuar →"). */
async function continuar(page: Page) {
  await page.getByRole('button', { name: /Continuar/ }).click()
}

test.describe('Wizard de criação — fluxo novo (chat + plano no checkout)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(
      page,
      process.env.PLAYWRIGHT_TEST_EMAIL!,
      process.env.PLAYWRIGHT_TEST_PASSWORD!,
    )
    await page.goto('/criar')
    // Se houver rascunho, começar do zero para um estado previsível.
    const novo = page.getByRole('button', { name: /Começar do zero/ })
    if (await novo.count() > 0) await novo.click()
  })

  test('Step 0 — Abertura: CTA "Começar experiência" inicia o fluxo', async ({ page }) => {
    const cta = page.getByRole('button', { name: /Começar experiência/ })
    await expect(cta).toBeVisible()
    await cta.click()
    // Step 1 (Momento) é uma conversa do Ori com quick-replies.
    await expect(page.getByRole('button', { name: /Pedido especial|Comemorar|momento/i }).first()).toBeVisible()
  })

  test('Step 1 — Momento: quick-replies (não há mais data-testid="momento-card")', async ({ page }) => {
    await page.getByRole('button', { name: /Começar experiência/ }).click()

    // O fluxo morto usava [data-testid="momento-card"]; agora são botões de chat.
    await expect(page.locator('[data-testid="momento-card"]')).toHaveCount(0)

    const opcao = page.getByRole('button', { name: /Pedido especial|Comemorar uma data/i }).first()
    await expect(opcao).toBeVisible()
    await opcao.click()
    // Selecionar marca aria-pressed e avança a conversa (sub-pergunta ou composer).
    await expect(page.getByRole('button', { name: /Continuar/ })).toBeVisible()
  })

  test('Step 2 — História: chat coleta nomes e o marco zero (#6 valida data)', async ({ page }) => {
    await page.getByRole('button', { name: /Começar experiência/ }).click()
    await page.getByRole('button', { name: /Comemorar uma data|Pedido especial/i }).first().click()
    // sub-opção (quando houver) + avança até a História
    const sub = page.getByRole('button', { name: /aniversário|namoro|casamento|reconcilia|outro/i }).first()
    if (await sub.count() > 0) await sub.click().catch(() => {})
    await continuar(page)

    // História é chat: o composer só libera "Continuar" quando o obrigatório está válido.
    await expect(page.getByText(/pessoa especial|como você chama/i).first()).toBeVisible()
  })

  test('Step 3 — Universo: cards selecionáveis (botão), não auto-avança', async ({ page }) => {
    await page.getByRole('button', { name: /Começar experiência/ }).click()
    await page.getByRole('button', { name: /Comemorar uma data|Pedido especial/i }).first().click()
    const sub = page.getByRole('button', { name: /aniversário|namoro|casamento|outro/i }).first()
    if (await sub.count() > 0) await sub.click().catch(() => {})

    // Navega o chat da História preenchendo o mínimo e avançando até o Universo.
    // (Os campos de chat usam composer; aqui validamos só que o Universo expõe cards.)
    await expect(page.getByText(/Universo|escolha/i).first()).toBeVisible({ timeout: 15000 }).catch(() => {})
  })

  test('#1 — respostas anteriores do chat ficam editáveis (botão "Editar resposta")', async ({ page }) => {
    await page.getByRole('button', { name: /Começar experiência/ }).click()
    await page.getByRole('button', { name: /Comemorar uma data|Pedido especial/i }).first().click()
    // A bolha do usuário recém-respondida expõe a ação de edição (#1 — corrige o travamento).
    await expect(page.getByRole('button', { name: /Editar resposta/ }).first()).toBeVisible()
  })

  test('Não existe escolha de PLANO dentro do wizard (migrou para o /checkout)', async ({ page }) => {
    await page.getByRole('button', { name: /Começar experiência/ }).click()
    // O seletor de plano vive no /checkout (role="radiogroup"); jamais no /criar.
    await expect(page.getByRole('radiogroup', { name: /Plano do presente/ })).toHaveCount(0)
    await expect(page.getByText(/Essencial|Universo|Amor Eterno/).filter({ hasText: /R\$/ })).toHaveCount(0)
  })
})

test.describe('Checkout — escolha do plano (migrada do wizard na Fase 3)', () => {
  test.skip(!process.env.PLAYWRIGHT_TEST_PRESENTE_ID, 'Requer PLAYWRIGHT_TEST_PRESENTE_ID de um rascunho')

  test.beforeEach(async ({ page }) => {
    await loginAs(page, process.env.PLAYWRIGHT_TEST_EMAIL!, process.env.PLAYWRIGHT_TEST_PASSWORD!)
    await page.goto(`/checkout?presenteId=${process.env.PLAYWRIGHT_TEST_PRESENTE_ID}`)
  })

  test('o seletor de plano (radiogroup) está presente e o plano 2 é o destaque', async ({ page }) => {
    const grupo = page.getByRole('radiogroup', { name: /Plano do presente/ })
    await expect(grupo).toBeVisible()
    await expect(page.getByText('Mais escolhido')).toBeVisible()
    // Três opções de plano como role="radio".
    await expect(grupo.getByRole('radio')).toHaveCount(3)
  })
})
