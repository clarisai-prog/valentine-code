import { NextRequest, NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { requireUser } from '@/lib/auth/auth'
import { env } from '@/lib/env'
import { getClientIp } from '@/lib/http'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { renderSkySvg } from '@/lib/astro/renderSkySvg'
import { renderConnectionSky } from '@/lib/astro/renderConnectionSky'
import { signoToConstelacao } from '@/lib/astro/signos'
import { getUniversoMapaConfig } from '@/lib/astro/universoMapaConfig'
import { SKY_THEMES, type SkyThemeName } from '@/lib/astro/skyTheme'
import {
  SP_FALLBACK,
  geocodeCidade,
  isSvgCache,
  parseSkyCache,
  storagePathFromPublicUrl,
  type SkyCache,
} from '@/lib/astro/skyData'

export const runtime = 'nodejs'
export const maxDuration = 30

// Sobe o SVG no Supabase Storage (bucket público) e devolve a URL pública.
async function persistirSvg(
  db: ReturnType<typeof supabaseAdmin>,
  svg: string,
  path: string
): Promise<string | null> {
  const { error } = await db.storage
    .from(env.SUPABASE_STORAGE_BUCKET)
    .upload(path, new TextEncoder().encode(svg), {
      contentType: 'image/svg+xml',
      upsert: true,
      cacheControl: 'public, max-age=31536000, immutable',
    })
  if (error) {
    console.error('persistirSvg upload error:', error.message)
    return null
  }
  const { data } = db.storage.from(env.SUPABASE_STORAGE_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export const GET = withApi('mapa-estrelas', async (req: NextRequest) => {
  const user = await requireUser()
  const ip = getClientIp(req)
  enforceRateLimit(`mapa-estrelas:ip:${ip}`, 20, 60 * 60 * 1000)

  const presenteId = req.nextUrl.searchParams.get('presente_id')
  if (!presenteId) {
    return NextResponse.json({ error: 'presente_id obrigatório' }, { status: 400 })
  }
  enforceRateLimit(`mapa-estrelas:presente:${presenteId}`, 5, 60 * 1000)

  const themeParam = req.nextUrl.searchParams.get('theme')
  const themeOverride: SkyThemeName | null = themeParam && themeParam in SKY_THEMES ? (themeParam as SkyThemeName) : null
  const force = req.nextUrl.searchParams.get('force') === '1'

  const db = supabaseAdmin()

  const { data: presente, error } = await db
    .from('presentes')
    .select('id, usuario_id, mapa_estrelas_url, marco_zero_data, metadados_casal, cidade_encontro, signo_destinatario, signo_criador, config_universo, addon_ceu_estelar')
    .eq('id', presenteId)
    .single()

  if (error || !presente) {
    return NextResponse.json({ error: 'Presente não encontrado' }, { status: 404 })
  }
  if (presente.usuario_id !== user.id) {
    return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  }
  if (!presente.addon_ceu_estelar) {
    return NextResponse.json({ error: 'Céu Estelar não está ativo neste presente' }, { status: 403 })
  }

  const date = presente.marco_zero_data
  if (!date) {
    return NextResponse.json({ error: 'marco_zero_data obrigatório' }, { status: 400 })
  }

  // Config de mapa do universo (admin): tema, cores da Conexão, densidade.
  const universo =
    ((presente.config_universo as Record<string, unknown> | null)?.universo_principal as string | undefined) ?? null
  const cfg = await getUniversoMapaConfig(db, universo)
  const theme: SkyThemeName = themeOverride ?? cfg.tema

  const cache = parseSkyCache(presente.mapa_estrelas_url)
  const signoDest = signoToConstelacao(presente.signo_destinatario)
  const signoCri = signoToConstelacao(presente.signo_criador)
  const wantsConexao = !!(signoCri && signoDest) // Conexão só existe com os 2 signos

  // Cache hit: SVG nosso, não-forçado, MESMO tema; exige a Conexão só quando ela é possível
  // (senão presentes com 1 signo regenerariam a cada chamada).
  if (!force && isSvgCache(cache) && (cache.theme ?? 'noite') === theme && (!wantsConexao || cache.conexao)) {
    return NextResponse.json({ starUrl: cache.stars, conexaoUrl: cache.conexao ?? null, moonUrl: null })
  }

  const meta = (presente.metadados_casal as Record<string, string> | null) ?? {}
  const cidade = meta.cidade_encontro || presente.cidade_encontro || ''
  // Geocodifica a cidade ATUAL (não reusa cache) → regenerar reflete troca de cidade.
  const geo = cidade ? await geocodeCidade(cidade) : null
  const { lat, lon } = geo ?? SP_FALLBACK

  // 1) Mapa do céu (digital)
  const { svg } = renderSkySvg(
    { dateISO: date, lat, lon, cidade, signoConstelacao: signoDest?.id ?? null, signoLabel: signoDest?.label ?? null },
    { theme, showText: false, magLimit: cfg.magDigital }
  )
  const ts = Date.now()
  const url = await persistirSvg(db, svg, `astronomy/${presenteId}/sky-${ts}.svg`)
  if (!url) {
    return NextResponse.json({ error: 'Erro ao salvar o mapa das estrelas' }, { status: 500 })
  }

  // 2) Conexão Celestial (2 discos dos signos) — só se ambos os signos existem
  let conexaoUrl: string | null = null
  if (signoCri && signoDest) {
    const conexaoSvg = renderConnectionSky(
      { id: signoCri.id, label: signoCri.label },
      { id: signoDest.id, label: signoDest.label },
      { theme, magLimit: cfg.magDigital, corA: cfg.corCriador, corB: cfg.corDestinatario }
    )
    if (conexaoSvg) conexaoUrl = await persistirSvg(db, conexaoSvg, `astronomy/${presenteId}/conexao-${ts}.svg`)
  }

  // Limpa SVGs anteriores (órfãos) — best-effort.
  for (const oldUrl of [cache?.stars, cache?.conexao]) {
    if (oldUrl && oldUrl.includes('.svg') && oldUrl !== url && oldUrl !== conexaoUrl) {
      const oldPath = storagePathFromPublicUrl(oldUrl, env.SUPABASE_STORAGE_BUCKET)
      if (oldPath) await db.storage.from(env.SUPABASE_STORAGE_BUCKET).remove([oldPath]).catch(() => {})
    }
  }

  const cacheValue: SkyCache = { stars: url, conexao: conexaoUrl ?? undefined, theme, lat, lon }
  await db.from('presentes').update({ mapa_estrelas_url: JSON.stringify(cacheValue) }).eq('id', presenteId)

  return NextResponse.json({ starUrl: url, conexaoUrl, moonUrl: null })
})
