import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { withApi } from '@/lib/apiHandler'
import { getClientIp } from '@/lib/http'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { renderSkySvg } from '@/lib/astro/renderSkySvg'
import { signoToConstelacao } from '@/lib/astro/signos'
import { geocodeCidade, SP_FALLBACK } from '@/lib/astro/skyData'

// Preview LEVE do mapa estelar p/ o wizard (Ato 2) — gancho emocional, não a peça final.
// Reusa o motor único (renderSkySvg). SEM gate de addon_ceu_estelar, SEM Storage, SEM PNG/resvg.
// Retorna SVG cru (image/svg+xml). Público + rate-limit. Funciona em localhost (Nominatim grátis).
export const runtime = 'nodejs'
export const maxDuration = 15

const Query = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'data deve ser YYYY-MM-DD'),
  cidade: z.string().trim().max(120).optional(),
  signo: z.string().trim().max(30).optional(),
})

export const GET = withApi('mapa-estrelas-preview', async (req: NextRequest) => {
  const ip = getClientIp(req)
  enforceRateLimit(`mapa-preview:ip:${ip}`, 40, 60 * 60 * 1000)

  const q = Query.parse({
    data: req.nextUrl.searchParams.get('data') ?? undefined,
    cidade: req.nextUrl.searchParams.get('cidade') ?? undefined,
    signo: req.nextUrl.searchParams.get('signo') ?? undefined,
  })

  const geo = q.cidade ? await geocodeCidade(q.cidade) : null
  const { lat, lon } = geo ?? SP_FALLBACK
  const signo = signoToConstelacao(q.signo)

  // Mesma escolha aprovada no /preview-mapa: peça opaca, sem texto (a legenda vive na polaroid CSS).
  const { svg } = renderSkySvg(
    { dateISO: q.data, lat, lon, cidade: q.cidade ?? '', signoConstelacao: signo?.id ?? null, signoLabel: signo?.label ?? null },
    { theme: 'noite', transparent: false, showText: false, magLimit: 6.5 },
  )

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'private, max-age=600',
    },
  })
})
