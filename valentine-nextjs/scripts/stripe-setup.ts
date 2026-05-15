#!/usr/bin/env tsx
/**
 * Configura produtos e preços no Stripe e sincroniza os stripe_price_id
 * na tabela `plans` do Supabase.
 *
 * Uso:
 *   STRIPE_SECRET_KEY=sk_live_... SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npx tsx scripts/stripe-setup.ts
 *
 * Idempotente: busca produtos/preços existentes pelo metadata antes de criar novos.
 */

import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2025-02-24.acacia' })

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

interface PlanConfig {
  id: string
  name: string
  description: string
  price_brl: number
  interval: Stripe.PriceCreateParams.Recurring['interval'] | null
  interval_count?: number
}

const PLANS: PlanConfig[] = [
  {
    id: 'pro_monthly',
    name: 'Valentine Pro — Mensal',
    description: 'Projetos ilimitados, todos os temas, analytics, URL personalizada',
    price_brl: 19.90,
    interval: 'month',
  },
  {
    id: 'pro_yearly',
    name: 'Valentine Pro — Anual',
    description: 'Projetos ilimitados, todos os temas, analytics, URL personalizada (melhor preço)',
    price_brl: 199.00,
    interval: 'year',
  },
  {
    id: 'gift',
    name: 'Valentine Presente',
    description: 'Até 3 projetos, 3 temas, upload 10MB — pagamento único',
    price_brl: 9.90,
    interval: null,
  },
]

async function findOrCreateProduct(plan: PlanConfig): Promise<string> {
  const existing = await stripe.products.search({
    query: `metadata['plan_id']:'${plan.id}'`,
    limit: 1,
  })
  if (existing.data.length > 0) {
    console.log(`  produto existente: ${existing.data[0].id}`)
    return existing.data[0].id
  }
  const product = await stripe.products.create({
    name: plan.name,
    description: plan.description,
    metadata: { plan_id: plan.id },
  })
  console.log(`  produto criado: ${product.id}`)
  return product.id
}

async function findOrCreatePrice(plan: PlanConfig, productId: string): Promise<string> {
  const existing = await stripe.prices.search({
    query: `metadata['plan_id']:'${plan.id}'`,
    limit: 1,
  })
  if (existing.data.length > 0 && existing.data[0].active) {
    console.log(`  preço existente: ${existing.data[0].id}`)
    return existing.data[0].id
  }

  const priceParams: Stripe.PriceCreateParams = {
    product: productId,
    unit_amount: Math.round(plan.price_brl * 100),
    currency: 'brl',
    metadata: { plan_id: plan.id },
  }

  if (plan.interval) {
    priceParams.recurring = { interval: plan.interval }
  }

  const price = await stripe.prices.create(priceParams)
  console.log(`  preço criado: ${price.id}`)
  return price.id
}

async function main() {
  console.log('\n🔧 Configurando Stripe...\n')

  for (const plan of PLANS) {
    console.log(`\n📦 Plano: ${plan.id}`)
    const productId = await findOrCreateProduct(plan)
    const priceId = await findOrCreatePrice(plan, productId)

    const { error } = await supabase
      .from('plans')
      .update({ stripe_price_id: priceId })
      .eq('id', plan.id)

    if (error) {
      console.error(`  ❌ Erro ao atualizar Supabase: ${error.message}`)
    } else {
      console.log(`  ✅ stripe_price_id salvo no Supabase`)
    }
  }

  console.log('\n✅ Setup concluído!\n')
  console.log('Próximo passo: configure o webhook no Stripe Dashboard apontando para')
  console.log('  https://<seu-dominio>/api/stripe/webhook')
  console.log('\nEventos necessários:')
  console.log('  checkout.session.completed')
  console.log('  customer.subscription.created')
  console.log('  customer.subscription.updated')
  console.log('  customer.subscription.deleted')
  console.log('  customer.subscription.paused')
  console.log('  customer.subscription.resumed')
  console.log('  invoice.payment_failed')
  console.log('  invoice.payment_succeeded\n')
}

main().catch((err) => {
  console.error('Erro fatal:', err)
  process.exit(1)
})
