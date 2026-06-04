/**
 * Helpers server-side compartilhados pela geração do céu (digital) e pela
 * exportação de impressão: shape do cache, geocoding e resolução de coords.
 * Mantém o contrato `mapa_estrelas_url` que o `normalize` já lê (campos extras
 * são ignorados por ele → não fere a regra C1 de não tocar normalize/context).
 */
import type { SkyThemeName } from './skyTheme'

export const SP_FALLBACK = { lat: -23.5505, lon: -46.6333 }

export interface SkyCache {
  /** URL pública do SVG do céu (formato novo) */
  stars?: string
  /** URL pública do SVG da Conexão Celestial (2 discos dos signos) */
  conexao?: string
  /** tema com que o SVG foi gerado (p/ detectar troca) */
  theme?: SkyThemeName
  /** coords resolvidas na geração (evita geocodar de novo no export) */
  lat?: number
  lon?: number
  /** legado AstronomyAPI (URL do PNG da lua) */
  moon?: string
}

export function parseSkyCache(raw: string | null | undefined): SkyCache | null {
  if (!raw) return null
  try {
    const p = JSON.parse(raw) as SkyCache
    if (p && typeof p === 'object') return p
  } catch {
    if (typeof raw === 'string' && raw.startsWith('http')) return { stars: raw } // legado URL direta
  }
  return null
}

/**
 * Cache-hit só p/ o nosso formato v3 (tem `theme`), independente da extensão
 * (.svg antigo ou .png transparente novo). URLs antigas da AstronomyAPI/placeholder
 * (sem `theme`) = miss → regeram no formato atual.
 */
export function isV3Cache(cache: SkyCache | null): cache is SkyCache & { stars: string } {
  return !!cache?.stars && cache.theme != null
}

export async function geocodeCidade(cidade: string): Promise<{ lat: number; lon: number } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cidade)}&format=json&limit=1`,
      { headers: { 'User-Agent': 'EspacoAmori/1.0 adm.clarisai@gmail.com' } }
    )
    const json = (await res.json()) as Array<{ lat: string; lon: string }>
    if (json?.length) return { lat: parseFloat(json[0].lat), lon: parseFloat(json[0].lon) }
  } catch (err) {
    console.error('geocodeCidade error:', err)
  }
  return null
}

/** Reusa coords do cache; senão geocodifica; senão São Paulo. */
export async function resolveCoords(
  cache: SkyCache | null,
  cidade: string
): Promise<{ lat: number; lon: number }> {
  if (cache?.lat != null && cache?.lon != null) return { lat: cache.lat, lon: cache.lon }
  if (cidade) {
    const geo = await geocodeCidade(cidade)
    if (geo) return geo
  }
  return SP_FALLBACK
}

/**
 * Extrai o path do Storage de uma URL pública do Supabase, p/ apagar órfãos.
 * Ex.: `…/storage/v1/object/public/<bucket>/astronomy/<id>/sky-x.svg` → `astronomy/<id>/sky-x.svg`
 */
export function storagePathFromPublicUrl(url: string, bucket: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`
  const i = url.indexOf(marker)
  return i === -1 ? null : url.slice(i + marker.length)
}
