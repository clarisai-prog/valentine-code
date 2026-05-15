import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { getUserPlanInfo, getActivePlans } from '@/lib/subscriptionRepository'

export const runtime = 'nodejs'

// GET /api/stripe/subscription — info do plano atual + planos disponíveis
export const GET = withApi('stripe/subscription', async (_req: NextRequest) => {
  const user = await requireUser()
  const [planInfo, plans] = await Promise.all([
    getUserPlanInfo(user.id),
    getActivePlans(),
  ])
  return jsonOk({ planInfo, plans })
})
