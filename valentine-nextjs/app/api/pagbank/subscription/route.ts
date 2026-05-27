import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getUserPlanInfo, getActivePlans } from '@/lib/pagamento/subscriptionRepository'

export const runtime = 'nodejs'

// GET /api/pagbank/subscription — plano atual + planos disponíveis
export const GET = withApi('pagbank/subscription', async (_req: NextRequest) => {
  const user = await requireUser()
  const [planInfo, plans] = await Promise.all([
    getUserPlanInfo(user.id),
    getActivePlans(),
  ])
  return jsonOk({ planInfo, plans })
})
