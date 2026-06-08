// Registry dos ATOS da pele nova (app/criar-novo).
//
// Espelha a ideia de `app/criar/_config/steps.ts` do wizard atual, mas com a
// narrativa dos especialistas colapsada em 4 atos + abertura. Fonte única da
// ordem/identidade; reusa as MESMAS chaves de persistência de `useWizardPersistence`.
//
// Calibragem de campos (decisão Carol 2026-06-07): "narrativa + preservar alto valor"
// → mantém `como_conheceram` (IA) e `data_entrega` (dashboard) dentro dos atos;
// corta `momento_subtipo` e `metadados_casal`; `apelido` vira micro-pergunta opcional.

export type AtoKey = 'abertura' | 'momento' | 'historia' | 'universo' | 'construcao'

// Chaves de `useWizardPersistence` acionadas ao sair de cada ato.
export type PersistKey = 'historia' | 'universo' | 'construcao'

export interface AtoMeta {
  key: AtoKey
  index: number
  /** Método de persistência rodado ao avançar (undefined = só navega). */
  persist?: PersistKey
  /** Último ato de dados: ao sair, vai pro /checkout-novo em vez de next(). */
  goesToCheckout?: boolean
  /** Ato conversacional (chat do Ori). */
  conversa?: boolean
}

export const ATOS: AtoMeta[] = [
  { key: 'abertura',   index: 0 },
  // Ato 1 — O Momento + Identidade: momento_tipo + nome + marco_zero (+apelido opcional).
  { key: 'momento',    index: 1, conversa: true },
  // Ato 2 — Nascimento + Mapa: aniversários (signos) + cidade + como_conheceram + data_entrega.
  { key: 'historia',   index: 2, conversa: true, persist: 'historia' },
  // Ato 3 — Universo + Proposta: universo_principal + Momento Final (toggle).
  // persistUniverso já grava config_universo + cidade + addons + momento_final (superset).
  { key: 'universo',   index: 3, conversa: true, persist: 'universo' },
  // Ato 4 — A Obra: fotos + playlist + carta (rascunho IA). Persiste tudo e vai ao checkout-novo.
  { key: 'construcao', index: 4, persist: 'construcao', goesToCheckout: true },
]

// Índice máximo (0-based). Fonte única da pele nova.
export const TOTAL_ATOS = ATOS.length - 1

export function atoByIndex(index: number): AtoMeta {
  return ATOS[Math.max(0, Math.min(index, TOTAL_ATOS))]
}
