#!/usr/bin/env tsx
/**
 * Cria os planos recorrentes no PagBank e salva os IDs na tabela `plans`.
 *
 * Pré-requisito: conta PagBank Business + token de produção/sandbox.
 *
 * Uso:
 *   PAGBANK_TOKEN=TOKEN SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *     NODE_ENV=production npx tsx scripts/pagbank-setup.ts
 *
 * Planos criados:
 *   • pro_monthly — R$19,90/mês
 *   • pro_yearly  — R$199,00/ano
 *
 * O plano "gift" (pagamento único) não precisa de cadastro no PagBank —
 * é criado como um Order Pix diretamente no checkout.
 */

import { createClient } from '@supabase/supabase-js'

const BASE_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://api.pagseguro.com'
    : 'https://sandbox.api.pagseguro.com'

const TOKEN = process.env.PAGBANK_TOKEN
if (!TOKEN) {
  console.error('❌ PAGBANK_TOKEN não definido')
  process.exit(1)
}

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function pagbankPost(path: string, body: unknown) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`PagBank ${res.status}: ${JSON.stringify(data)}`)
  return data
}

interface PagBankPlan {
  id: string
  name: string
  status: string
}

const PLANS = [
  {
    supabaseId: 'pro_monthly',
    body: {
      name: 'Valentine Pro — Mensal',
      description: 'Projetos ilimitados, todos os temas, analytics, URL personalizada',
      amount: { value: 1990, currency: 'BRL' },
      interval: { unit: 'MONTH', length: 1 },
      trial_period_duration: 0,
      payment_method: { type: 'CREDIT_CARD' },
    },
  },
  {
    supabaseId: 'pro_yearly',
    body: {
      name: 'Valentine Pro — Anual',
      description: 'Pro completo com desconto anual',
      amount: { value: 19900, currency: 'BRL' },
      interval: { unit: 'YEAR', length: 1 },
      trial_period_duration: 0,
      payment_method: { type: 'CREDIT_CARD' },
    },
  },
]

async function main() {
  console.log(`\n🔧 Configurando planos no PagBank (${BASE_URL})...\n`)

  for (const plan of PLANS) {
    console.log(`\n📦 Plano: ${plan.supabaseId}`)
    try {
      const created = (await pagbankPost('/subscriptions/plans', plan.body)) as PagBankPlan
      console.log(`  ✅ Criado: ${created.id}`)

      const { error } = await supabase
        .from('plans')
        .update({ pagbank_plan_id: created.id })
        .eq('id', plan.supabaseId)

      if (error) console.error(`  ❌ Erro ao salvar no Supabase: ${error.message}`)
      else console.log(`  ✅ pagbank_plan_id salvo no Supabase`)
    } catch (err) {
      console.error(`  ❌ Erro: ${(err as Error).message}`)
    }
  }

  console.log('\n✅ Setup concluído!\n')
  console.log('Próximo passo: configure o webhook no PagBank Dashboard:')
  console.log('  Minha Conta → Notificações → URL: https://<dominio>/api/pagbank/webhook')
  console.log('\nEventos necessários:')
  console.log('  CHARGE_PAID, CHARGE_DECLINED, SUBSCRIPTION_ACTIVATED,')
  console.log('  SUBSCRIPTION_SUSPENDED, SUBSCRIPTION_CANCELED\n')
}

main().catch((err) => {
  console.error('Erro fatal:', err)
  process.exit(1)
})
