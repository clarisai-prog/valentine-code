import { withApi, jsonOk } from '@/lib/apiHandler'
import { getPlanos, getPlanoRecursos, getRecursosPreco, type PlanoRecursos } from '@/lib/presente/planosService'

export const runtime = 'nodejs'

// Catálogo público de planos + matriz de recursos + preços de upsell. Lido pelo
// client (checkout/drawer/wizard) só p/ EXIBIÇÃO — o checkout recalcula no servidor.
export const GET = withApi('planos.list', async () => {
  const planos = await getPlanos()
  const precos = await getRecursosPreco()
  const matriz: Record<number, PlanoRecursos> = {}
  for (const p of planos) matriz[p.tipo] = await getPlanoRecursos(p.tipo)
  return jsonOk({ planos, matriz, precos })
})
