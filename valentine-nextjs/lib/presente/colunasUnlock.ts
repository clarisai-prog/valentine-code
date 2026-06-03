/**
 * Fonte única da whitelist de colunas do CONTRATO de presente (safePresente).
 *
 * Antes esta lista vivia duplicada (e divergindo) em:
 *   - app/api/(presente)/presente/unlock/route.ts  (payload do cliente)
 *   - lib/presente/loadPresenteData.ts             (inspeção admin/criador)
 *   - lib/presente/unlockSchema.ts                 (espelho Zod — chaves)
 *
 * Aqui ficam as ~29 colunas que `normalizePresente` consome. Cada consumidor
 * deriva o seu `select` a partir daqui, anexando só o que é exclusivo dele.
 *
 * NUNCA inclui segredos (`codigo_protecao`, `usuario_id`).
 */

export const COLUNAS_CONTRATO = [
  'id',
  'nome_destinatario',
  'nome_criador',
  'status_ativo',
  'primeiro_acesso_em',
  'config_universo',
  'textos_abertos',
  'metadados_casal',
  'como_conheceram',
  'cidade_encontro',
  'addon_momento_final',
  'momento_final_pergunta',
  'momento_final_label_sim',
  'momento_final_label_nao',
  'addon_ceu_estelar',
  'signo_criador',
  'modulos_ativos',
  'destino_resultado',
  // carta_texto (v1) removido do contrato — read-switch concluído (F10). Drop = migration 032.
  'carta_abertura_texto',
  'carta_abertura_assinatura',
  'carta_final_texto',
  'carta_final_assinatura',
  'plano_tipo',
  'data_entrega',
  'marco_zero_data',
  'signo_destinatario',
  'mapa_estrelas_url',
  'progresso_jogo',
] as const

export type ColunaContrato = (typeof COLUNAS_CONTRATO)[number]

/** Monta a string de `.select()` a partir do contrato + colunas extras do consumidor. */
export function colunasSelect(extra: readonly string[] = []): string {
  return [...COLUNAS_CONTRATO, ...extra].join(',\n  ')
}

/**
 * Unlock (fluxo do destinatário): contrato + `expira_em` (usado só no gate de
 * expiração; NÃO é devolvido ao cliente em safePresente).
 */
export const SELECT_UNLOCK = colunasSelect(['expira_em'])

/**
 * Inspeção (loadPresenteRaw — admin/criador): contrato + `link_hash`/`created_at`
 * que o report usa em meta/presenteId. Mesmo escopo seguro do unlock.
 */
export const SELECT_INSPECAO = colunasSelect(['link_hash', 'created_at'])
