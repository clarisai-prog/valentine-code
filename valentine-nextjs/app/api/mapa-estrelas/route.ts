import { NextRequest, NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { env } from '@/lib/env'
import { getClientIp } from '@/lib/http'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'

export const maxDuration = 30

// Mapa signo → código IAU de 3 letras para a AstronomyAPI
const SIGNO_CONSTELACAO: Record<string, string> = {
  'áries': 'ari',
  'touro': 'tau',
  'gêmeos': 'gem',
  'câncer': 'cnc',
  'leão': 'leo',
  'virgem': 'vir',
  'libra': 'lib',
  'escorpião': 'sco',
  'sagitário': 'sgr',
  'capricórnio': 'cap',
  'aquário': 'aqr',
  'peixes': 'psc',
}

interface CachedUrls {
  stars: string
  moon: string
}

function parseCacheField(raw: string): CachedUrls | null {
  try {
    const parsed = JSON.parse(raw)
    if (parsed?.stars && parsed?.moon) return parsed as CachedUrls
  } catch {
    // campo antigo era URL direta do star chart
    if (raw.startsWith('http')) return { stars: raw, moon: '' }
  }
  return null
}

// Baixa imagem da AstronomyAPI e salva permanentemente no Supabase Storage.
// Retorna a URL pública do Storage, ou a URL original como fallback.
async function persistirImagem(
  db: ReturnType<typeof supabaseAdmin>,
  tempUrl: string,
  path: string
): Promise<string> {
  try {
    const res = await fetch(tempUrl)
    if (!res.ok) return tempUrl

    const buf = new Uint8Array(await res.arrayBuffer())

    const { error } = await db.storage
      .from(env.SUPABASE_STORAGE_BUCKET)
      .upload(path, buf, {
        contentType: 'image/png',
        upsert: true,
        cacheControl: 'public, max-age=31536000, immutable',
      })

    if (error) {
      console.error('Storage upload error:', error.message)
      return tempUrl // fallback — URL temporária da AstronomyAPI
    }

    const { data } = db.storage
      .from(env.SUPABASE_STORAGE_BUCKET)
      .getPublicUrl(path)

    return data.publicUrl
  } catch (err) {
    console.error('persistirImagem error:', err)
    return tempUrl
  }
}

export const GET = withApi('mapa-estrelas', async (req: NextRequest) => {
  const ip = getClientIp(req)
  // 20 chamadas por IP por hora — protege quota da AstronomyAPI (paga por chamada)
  enforceRateLimit(`mapa-estrelas:ip:${ip}`, 20, 60 * 60 * 1000)

  const presenteId = req.nextUrl.searchParams.get('presente_id')
  if (!presenteId) {
    return NextResponse.json({ error: 'presente_id obrigatório' }, { status: 400 })
  }

  // Rate limit por presente_id — cache já evita chamadas repetidas, mas previne bursts
  enforceRateLimit(`mapa-estrelas:presente:${presenteId}`, 5, 60 * 1000)

  const db = supabaseAdmin()

  const { data: presente, error } = await db
    .from('presentes')
    .select('id, mapa_estrelas_url, marco_zero_data, metadados_casal, cidade_encontro, signo_destinatario, addon_ceu_estelar')
    .eq('id', presenteId)
    .single()

  if (error || !presente) {
    return NextResponse.json({ error: 'Presente não encontrado' }, { status: 404 })
  }

  // Gate: só gera pra quem comprou o add-on (protege a quota paga da AstronomyAPI).
  if (!presente.addon_ceu_estelar) {
    return NextResponse.json({ error: 'Céu Estelar não está ativo neste presente' }, { status: 403 })
  }

  const date = presente.marco_zero_data
  if (!date) {
    return NextResponse.json({ error: 'marco_zero_data obrigatório' }, { status: 400 })
  }

  // Cache hit — retorna ambas as URLs sem chamar a API externa
  if (presente.mapa_estrelas_url) {
    const cached = parseCacheField(presente.mapa_estrelas_url)
    if (cached) {
      return NextResponse.json({ starUrl: cached.stars, moonUrl: cached.moon || null })
    }
  }

  const appId = env.ASTRONOMY_APP_ID
  const appSecret = env.ASTRONOMY_APP_SECRET
  if (!appId || !appSecret) {
    return NextResponse.json({ error: 'AstronomyAPI não configurada' }, { status: 500 })
  }

  const auth = Buffer.from(`${appId}:${appSecret}`).toString('base64')
  const meta = (presente.metadados_casal as Record<string, string> | null) ?? {}
  // Cidade: o wizard grava na coluna flat; metadados_casal é fallback. Lê dos dois.
  const cidade = meta.cidade_encontro || presente.cidade_encontro || ''

  // Geocodifica cidade — fallback para São Paulo se não informada
  let latitude = -23.5505
  let longitude = -46.6333

  if (cidade) {
    const geocodeRes = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cidade)}&format=json&limit=1`,
      { headers: { 'User-Agent': 'AlemDaConta/1.0 adm.clarisai@gmail.com' } }
    )
    const geocodeJson = await geocodeRes.json()
    if (geocodeJson?.length) {
      latitude = parseFloat(geocodeJson[0].lat)
      longitude = parseFloat(geocodeJson[0].lon)
    }
  }

  // Se tem signo do destinatário → mostra a constelação dele/dela
  // Senão → área genérica do céu
  const signoConstelacao = presente.signo_destinatario
    ? SIGNO_CONSTELACAO[presente.signo_destinatario.toLowerCase()]
    : null

  const starChartView = signoConstelacao
    ? { type: 'constellation', parameters: { constellation: signoConstelacao } }
    : {
        type: 'area',
        parameters: {
          position: { equatorial: { rightAscension: 14.83, declination: -15.23 } },
          zoom: 3,
        },
      }

  // Gera star chart e fase da lua em paralelo
  const [starRes, moonRes] = await Promise.allSettled([
    fetch('https://api.astronomyapi.com/api/v2/studio/star-chart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
      body: JSON.stringify({
        style: 'navy',
        observer: { latitude, longitude, date },
        view: starChartView,
      }),
    }),
    fetch('https://api.astronomyapi.com/api/v2/studio/moon-phase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
      body: JSON.stringify({
        format: 'png',
        style: {
          moonStyle: 'default',
          backgroundStyle: 'solid',
          backgroundColor: '#0d0d0f',
          headingColor: '#ffffff',
          textColor: '#ffffff60',
        },
        observer: { latitude, longitude, date },
        view: { type: 'portrait-simple', orientation: 'south-up' },
      }),
    }),
  ])

  let tempStarUrl = ''
  let tempMoonUrl = ''

  if (starRes.status === 'fulfilled' && starRes.value.ok) {
    const json = await starRes.value.json()
    tempStarUrl = json?.data?.imageUrl ?? ''
  } else {
    const txt = starRes.status === 'fulfilled' ? await starRes.value.text() : String(starRes.reason)
    console.error('Star chart error:', txt)
  }

  if (moonRes.status === 'fulfilled' && moonRes.value.ok) {
    const json = await moonRes.value.json()
    tempMoonUrl = json?.data?.imageUrl ?? ''
  } else {
    const txt = moonRes.status === 'fulfilled' ? await moonRes.value.text() : String(moonRes.reason)
    console.error('Moon phase error:', txt)
  }

  if (!tempStarUrl && !tempMoonUrl) {
    return NextResponse.json({ error: 'Erro ao gerar imagens astronômicas' }, { status: 500 })
  }

  // Persiste ambas no Supabase Storage em paralelo
  const ts = Date.now()
  const [starUrl, moonUrl] = await Promise.all([
    tempStarUrl
      ? persistirImagem(db, tempStarUrl, `astronomy/${presenteId}/star-${ts}.png`)
      : Promise.resolve(''),
    tempMoonUrl
      ? persistirImagem(db, tempMoonUrl, `astronomy/${presenteId}/moon-${ts}.png`)
      : Promise.resolve(''),
  ])

  // Salva URLs permanentes no DB
  const cacheValue: CachedUrls = { stars: starUrl, moon: moonUrl }
  await db
    .from('presentes')
    .update({ mapa_estrelas_url: JSON.stringify(cacheValue) })
    .eq('id', presenteId)

  return NextResponse.json({ starUrl: starUrl || null, moonUrl: moonUrl || null })
})
