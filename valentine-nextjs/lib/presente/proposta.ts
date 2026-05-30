import 'server-only'
import { supabaseAdmin } from '@/lib/supabase/admin'

/**
 * Materializa/atualiza a proposta sim/não de um presente (conteúdo do Momento
 * Final) na tabela `propostas`. Idempotente por `presente_id` (1 proposta por
 * presente). Preserva a resposta do destinatário ao atualizar (só mexe na
 * config). É o ponto que dá vida à tabela `propostas` a partir do que o wizard
 * coleta em `momento_final_*` — ver normalize (gate addon_momento_final).
 */
export async function upsertPropostaSimNao(
  presenteId: string,
  data: { pergunta: string; labelSim?: string | null; labelNao?: string | null },
): Promise<void> {
  const db = supabaseAdmin()
  // Nota: a tabela `propostas` não tem coluna `tipo` (só sim/não por design).
  const row = {
    pergunta: data.pergunta,
    label_sim: data.labelSim || 'Sim',
    label_nao: data.labelNao || 'Não',
  }

  const { data: existing } = await db
    .from('propostas')
    .select('id')
    .eq('presente_id', presenteId)
    .maybeSingle()

  if (existing) {
    await db.from('propostas').update(row).eq('presente_id', presenteId)
  } else {
    await db.from('propostas').insert({ presente_id: presenteId, ...row })
  }
}
