import { supabaseAdmin } from '@/lib/supabase/admin'
import { UNIVERSOS } from '@/lib/universos/universos-dados'
import { defaultConfig, type UniversoMapaConfig } from '@/lib/astro/universoMapaConfig'
import AdminMapaUniversosForm, { type UniversoRow } from './_components/AdminMapaUniversosForm'

export const dynamic = 'force-dynamic'

interface ConfigRow {
  universo: string
  tema?: string | null
  cor_criador?: string | null
  cor_destinatario?: string | null
  mag_digital?: number | null
  mag_impressao?: number | null
}

export default async function AdminMapaEstrelas() {
  // Lê os configs salvos (tabela pode não existir ainda → cai nos defaults).
  let saved: Record<string, ConfigRow> = {}
  try {
    const db = supabaseAdmin() as unknown as {
      from: (t: string) => { select: (c: string) => Promise<{ data: ConfigRow[] | null }> }
    }
    const { data } = await db.from('universo_mapa_config').select('*')
    saved = Object.fromEntries((data ?? []).map((r) => [r.universo, r]))
  } catch {
    saved = {}
  }

  const universos: UniversoRow[] = (Object.keys(UNIVERSOS) as (keyof typeof UNIVERSOS)[]).map((id) => {
    const def: UniversoMapaConfig = defaultConfig(id as string)
    const row = saved[id as string]
    return {
      id: id as string,
      nome: UNIVERSOS[id].nome,
      tema: (row?.tema as UniversoMapaConfig['tema']) ?? def.tema,
      corCriador: row?.cor_criador ?? def.corCriador,
      corDestinatario: row?.cor_destinatario ?? def.corDestinatario,
      magDigital: row?.mag_digital ?? def.magDigital,
      magImpressao: row?.mag_impressao ?? def.magImpressao,
    }
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Mapa de Estrelas — por universo</h1>
      <p className="text-[var(--color-text-muted)] text-sm mb-8">
        Cores da Conexão Celestial (criador/destinatário), tema e densidade do céu de cada universo.
        As mudanças valem nos próximos mapas gerados.
      </p>
      <AdminMapaUniversosForm universos={universos} />
    </div>
  )
}
