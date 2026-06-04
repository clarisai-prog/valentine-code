/**
 * Config de mapa por universo (cores da Conexão + densidade do céu), editável no
 * admin e persistida na tabela `universo_mapa_config`. Fallback p/ defaults no código
 * se a linha/tabela não existir (tolera rodar antes da migration).
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/db-types'
import type { SkyThemeName } from './skyTheme'

export interface UniversoMapaConfig {
  /** tema base do céu (fundo/estrelas/aro) */
  tema: SkyThemeName
  /** cor da figura do criador na Conexão */
  corCriador: string
  /** cor da figura do destinatário na Conexão */
  corDestinatario: string
  /** teto de magnitude no digital (densidade leve) */
  magDigital: number
  /** teto de magnitude na impressão (densidade rica) */
  magImpressao: number
}

const BASE: UniversoMapaConfig = {
  tema: 'noite',
  corCriador: '#8FB4E8',
  corDestinatario: '#E8973A',
  magDigital: 6.5,
  magImpressao: 8,
}

// Cor representativa por universo (espelha UNIVERSO_CORES do dashboard) → vira a cor
// do destinatário por padrão; o admin pode sobrescrever tudo.
const COR_UNIVERSO: Record<string, string> = {
  romantico: '#C97A8E', cinema: '#E4A853', viagem: '#7BB8E4', gamer: '#A67FE2',
  musica: '#E47BB8', futebol: '#7BE4A0', historias: '#D4A853', astros: '#8B7BE4',
  pet: '#E4B07B', anime: '#E47BA0', evolucao: '#7BE4C8', fe: '#E4D47B',
  motores: '#A0B0C0', agro: '#A0C078',
}

export function defaultConfig(universo?: string | null): UniversoMapaConfig {
  return { ...BASE, corDestinatario: (universo && COR_UNIVERSO[universo]) || BASE.corDestinatario }
}

const THEMES = new Set<SkyThemeName>(['noite', 'espaco', 'creme', 'rose'])

/** Lê o config do universo (admin) com fallback p/ defaults. Nunca lança. */
export async function getUniversoMapaConfig(
  db: SupabaseClient<Database>,
  universo?: string | null
): Promise<UniversoMapaConfig> {
  const fallback = defaultConfig(universo)
  if (!universo) return fallback
  try {
    const { data: row, error } = await db
      .from('universo_mapa_config')
      .select('*')
      .eq('universo', universo)
      .maybeSingle()
    if (error || !row) return fallback
    const tema = row.tema && THEMES.has(row.tema as SkyThemeName) ? (row.tema as SkyThemeName) : fallback.tema
    return {
      tema,
      corCriador: row.cor_criador || fallback.corCriador,
      corDestinatario: row.cor_destinatario || fallback.corDestinatario,
      magDigital: row.mag_digital ?? fallback.magDigital,
      magImpressao: row.mag_impressao ?? fallback.magImpressao,
    }
  } catch {
    return fallback
  }
}
