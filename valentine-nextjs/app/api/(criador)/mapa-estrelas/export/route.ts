import { NextRequest, NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { requireUser } from '@/lib/auth/auth'
import { getClientIp } from '@/lib/http'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { renderSkySvg } from '@/lib/astro/renderSkySvg'
import { signoToConstelacao } from '@/lib/astro/signos'
import { getUniversoMapaConfig } from '@/lib/astro/universoMapaConfig'
import { SKY_THEMES, type SkyThemeName } from '@/lib/astro/skyTheme'
import { parseSkyCache, resolveCoords } from '@/lib/astro/skyData'
import { PRINT_FORMATS, isPrintFormat } from '@/lib/astro/printFormats'
import { svgToPdf, svgToPng } from '@/lib/astro/skyExport'

export const runtime = 'nodejs'
export const maxDuration = 60

function slugify(s: string): string {
  // NFD separa o diacrítico; manter só ASCII (cod < 128) tira a marca e preserva a letra base.
  const ascii = s
    .normalize('NFD')
    .split('')
    .filter((ch) => ch.charCodeAt(0) < 128)
    .join('')
  return (
    ascii
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'ceu'
  )
}

function downloadHeaders(contentType: string, displayName: string, length: number): Headers {
  const h = new Headers()
  h.set('Content-Type', contentType)
  h.set('Content-Length', String(length))
  // RFC 5987: nome ASCII de fallback + nome UTF-8 (acentos)
  const ascii = displayName
    .split('')
    .filter((ch) => ch.charCodeAt(0) >= 0x20 && ch.charCodeAt(0) < 0x7f)
    .join('')
  h.set(
    'Content-Disposition',
    `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(displayName)}`
  )
  h.set('Cache-Control', 'private, max-age=0, no-store')
  return h
}

export const GET = withApi('mapa-estrelas-export', async (req: NextRequest) => {
  const user = await requireUser()
  enforceRateLimit(`mapa-export:ip:${getClientIp(req)}`, 30, 60 * 60 * 1000)

  const sp = req.nextUrl.searchParams
  const presenteId = sp.get('presente_id')
  if (!presenteId) return NextResponse.json({ error: 'presente_id obrigatório' }, { status: 400 })
  enforceRateLimit(`mapa-export:presente:${presenteId}`, 10, 60 * 1000)

  const formatParam = sp.get('format')
  if (!isPrintFormat(formatParam)) return NextResponse.json({ error: 'formato inválido' }, { status: 400 })
  const spec = PRINT_FORMATS[formatParam]
  const type = sp.get('type') === 'png' ? 'png' : 'pdf'
  const themeParam = sp.get('theme')
  const themeOverride: SkyThemeName | null = themeParam && themeParam in SKY_THEMES ? (themeParam as SkyThemeName) : null

  const db = supabaseAdmin()
  const { data: presente, error } = await db
    .from('presentes')
    .select('id, usuario_id, nome_criador, nome_destinatario, mapa_estrelas_url, marco_zero_data, metadados_casal, cidade_encontro, signo_destinatario, config_universo, addon_ceu_estelar')
    .eq('id', presenteId)
    .single()

  if (error || !presente) return NextResponse.json({ error: 'Presente não encontrado' }, { status: 404 })
  if (presente.usuario_id !== user.id) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  if (!presente.addon_ceu_estelar)
    return NextResponse.json({ error: 'Céu Estelar não está ativo neste presente' }, { status: 403 })
  const date = presente.marco_zero_data
  if (!date) return NextResponse.json({ error: 'marco_zero_data obrigatório' }, { status: 400 })

  // Config do universo: tema + densidade de IMPRESSÃO (mais densa que o digital).
  const universo =
    ((presente.config_universo as Record<string, unknown> | null)?.universo_principal as string | undefined) ?? null
  const cfg = await getUniversoMapaConfig(db, universo)
  const theme: SkyThemeName = themeOverride ?? cfg.tema

  const cache = parseSkyCache(presente.mapa_estrelas_url)
  const meta = (presente.metadados_casal as Record<string, string> | null) ?? {}
  const cidade = meta.cidade_encontro || presente.cidade_encontro || ''
  const { lat, lon } = await resolveCoords(cache, cidade)
  const signo = signoToConstelacao(presente.signo_destinatario)
  const nomes = [presente.nome_criador, presente.nome_destinatario].filter(Boolean).join(' & ')

  const { svg } = renderSkySvg(
    { dateISO: date, lat, lon, cidade, nomes, signoConstelacao: signo?.id ?? null, signoLabel: signo?.label ?? null },
    { theme, print: true, aspect: spec.aspect, showText: true, fontFamily: 'Cardo', magLimit: cfg.magImpressao }
  )

  const base = `ceu-${slugify(nomes)}-${formatParam}`
  if (type === 'png') {
    const png = svgToPng(svg, spec.pngW)
    return new NextResponse(Uint8Array.from(png), { headers: downloadHeaders('image/png', `${base}.png`, png.length) })
  }
  const pdf = await svgToPdf(svg, spec.ptW, spec.ptH)
  return new NextResponse(Uint8Array.from(pdf), { headers: downloadHeaders('application/pdf', `${base}.pdf`, pdf.length) })
})
