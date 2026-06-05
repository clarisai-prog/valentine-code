// Fonte única (runtime) dos planos de presente e da matriz de recursos.
// Lê das tabelas `planos`/`recursos`/`plano_recursos`/`presente_addons` (server, supabaseAdmin).
// FALLBACK: se a tabela estiver vazia/indisponível (migration 036 ainda não aplicada),
// deriva das constantes de presenteConfig → comportamento idêntico ao atual. Assim o código
// é seguro de deployar antes da migration.
import { unstable_cache } from 'next/cache'
import { supabaseAdmin } from '@/lib/supabase/admin'
import {
  PLANO_PRECOS, PLANO_NOMES, PLANO_LIMITE_FOTOS, PLANO_LIMITE_PLAYLIST,
  PLANO_INCLUI_ADDONS, ADDON_PRECOS,
} from '@/lib/presente/presenteConfig'

export type RecursoKey = 'linha_tempo' | 'ceu_estelar' | 'conexao' | 'momento_final' | 'jornada'
export type RecursoModo = 'off' | 'incluido' | 'upsell'
export const RECURSO_KEYS: RecursoKey[] = ['linha_tempo', 'ceu_estelar', 'conexao', 'momento_final', 'jornada']

export interface Plano {
  tipo: number
  nome: string
  preco: number
  limiteFotos: number
  limitePlaylist: number
  validadeMeses: number
  ativo: boolean
  ordem: number
}

export type PlanoRecursos = Record<RecursoKey, RecursoModo>

const PLANO_MESES_FALLBACK: Record<number, number> = { 1: 3, 2: 6, 3: 12 }

// ── Fallbacks derivados das constantes (espelham o comportamento atual) ───────
function fallbackPlanos(): Plano[] {
  return [1, 2, 3].map((t) => ({
    tipo: t,
    nome: PLANO_NOMES[t] ?? `Plano ${t}`,
    preco: PLANO_PRECOS[t] ?? 0,
    limiteFotos: PLANO_LIMITE_FOTOS[t] ?? 0,
    limitePlaylist: PLANO_LIMITE_PLAYLIST[t] ?? 0,
    validadeMeses: PLANO_MESES_FALLBACK[t] ?? 3,
    ativo: true,
    ordem: t,
  }))
}

function fallbackRecursosModo(tipo: number): PlanoRecursos {
  const inclui = PLANO_INCLUI_ADDONS[tipo] ?? []
  return {
    linha_tempo: 'incluido', // hoje aparece sempre
    ceu_estelar: inclui.includes('ceu_estelar') ? 'incluido' : 'upsell',
    jornada: inclui.includes('jornada') ? 'incluido' : 'upsell',
    momento_final: inclui.includes('momento_final') ? 'incluido' : 'upsell',
    conexao: tipo >= 2 ? 'incluido' : 'off', // hoje = planoTipo>=2
  }
}

function fallbackPrecoUpsell(): Record<RecursoKey, number> {
  return {
    linha_tempo: 0,
    ceu_estelar: ADDON_PRECOS.ceu_estelar,
    conexao: ADDON_PRECOS.ceu_estelar, // sem preço próprio nas constantes; usa ref
    momento_final: ADDON_PRECOS.momento_final,
    jornada: ADDON_PRECOS.jornada,
  }
}

// ── Leitura cacheada (planos/recursos/matriz são quase estáticos) ────────────
export const getPlanos = unstable_cache(
  async (): Promise<Plano[]> => {
    try {
      const { data, error } = await supabaseAdmin()
        .from('planos')
        .select('tipo, nome, preco, limite_fotos, limite_playlist, validade_meses, ativo, ordem')
        .order('ordem')
      if (error || !data || data.length === 0) return fallbackPlanos()
      return data.map((p) => ({
        tipo: p.tipo,
        nome: p.nome,
        preco: Number(p.preco),
        limiteFotos: p.limite_fotos,
        limitePlaylist: p.limite_playlist,
        validadeMeses: p.validade_meses,
        ativo: p.ativo,
        ordem: p.ordem,
      }))
    } catch {
      return fallbackPlanos()
    }
  },
  ['planos:list'],
  { tags: ['planos'], revalidate: 300 },
)

export async function getPlano(tipo: number): Promise<Plano | null> {
  const all = await getPlanos()
  return all.find((p) => p.tipo === tipo) ?? null
}

// matriz completa (Record<tipo, PlanoRecursos>) — cacheada
const getMatriz = unstable_cache(
  async (): Promise<Record<number, PlanoRecursos>> => {
    const out: Record<number, PlanoRecursos> = {}
    try {
      const { data, error } = await supabaseAdmin()
        .from('plano_recursos')
        .select('plano_tipo, recurso, modo')
      if (error || !data || data.length === 0) {
        for (const t of [1, 2, 3]) out[t] = fallbackRecursosModo(t)
        return out
      }
      for (const t of [1, 2, 3]) out[t] = fallbackRecursosModo(t) // base; sobrescreve com DB
      for (const row of data) {
        const t = row.plano_tipo
        if (!out[t]) out[t] = fallbackRecursosModo(t)
        if (RECURSO_KEYS.includes(row.recurso as RecursoKey)) {
          out[t][row.recurso as RecursoKey] = row.modo as RecursoModo
        }
      }
      return out
    } catch {
      for (const t of [1, 2, 3]) out[t] = fallbackRecursosModo(t)
      return out
    }
  },
  ['planos:matriz'],
  { tags: ['planos'], revalidate: 300 },
)

export async function getPlanoRecursos(tipo: number): Promise<PlanoRecursos> {
  const m = await getMatriz()
  return m[tipo] ?? fallbackRecursosModo(tipo)
}

export const getRecursosPreco = unstable_cache(
  async (): Promise<Record<RecursoKey, number>> => {
    try {
      const { data, error } = await supabaseAdmin().from('recursos').select('key, preco_upsell')
      if (error || !data || data.length === 0) return fallbackPrecoUpsell()
      const base = fallbackPrecoUpsell()
      for (const r of data) {
        if (RECURSO_KEYS.includes(r.key as RecursoKey)) base[r.key as RecursoKey] = Number(r.preco_upsell)
      }
      return base
    } catch {
      return fallbackPrecoUpsell()
    }
  },
  ['planos:recursos-preco'],
  { tags: ['planos'], revalidate: 300 },
)

// addons COMPRADOS por presente (não cacheado — muda na compra)
export async function getPresenteAddons(presenteId: string): Promise<Set<RecursoKey>> {
  try {
    const { data } = await supabaseAdmin()
      .from('presente_addons')
      .select('recurso')
      .eq('presente_id', presenteId)
    return new Set((data ?? []).map((r) => r.recurso as RecursoKey))
  } catch {
    return new Set()
  }
}

// Monta o payload de gating (matriz + comprados) p/ injetar no unlock/loadPresenteRaw.
// `comprados` = presente_addons ∪ flags legadas (transição: a tabela pode estar vazia
// antes do backfill da migration 036).
export async function buildRecursosPayload(presente: {
  id: string
  plano_tipo?: number | null
  addon_jogo?: boolean | null
  addon_ceu_estelar?: boolean | null
  addon_momento_final?: boolean | null
}): Promise<{ matriz: PlanoRecursos; comprados: RecursoKey[] }> {
  const tipo = Number(presente.plano_tipo ?? 1)
  const matriz = await getPlanoRecursos(tipo)
  const comprados = await getPresenteAddons(presente.id)
  if (presente.addon_jogo) comprados.add('jornada')
  if (presente.addon_ceu_estelar) comprados.add('ceu_estelar')
  if (presente.addon_momento_final) comprados.add('momento_final')
  return { matriz, comprados: Array.from(comprados) }
}

// ── Helpers ──────────────────────────────────────────────────────────────────
export function recursoAtivo(modo: RecursoModo, comprado: boolean): boolean {
  return modo === 'incluido' || (modo === 'upsell' && comprado)
}

export function rotuloValidade(meses: number): string {
  if (meses % 12 === 0) { const a = meses / 12; return a === 1 ? '1 ano' : `${a} anos` }
  return `${meses} ${meses === 1 ? 'mês' : 'meses'}`
}
