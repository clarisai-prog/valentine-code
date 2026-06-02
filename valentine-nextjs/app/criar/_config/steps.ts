// Registry declarativo das etapas do wizard.
//
// Fonte única da ORDEM e da identidade de cada etapa — elimina os números
// mágicos (`step === 2`) e os nomes de handler off-by-one (`handleStep4Next`
// que na verdade era a tela 3) que a auditoria apontou no page.tsx.
//
// Mantém-se SEM imports de componente de propósito: assim `useWizard` pode
// importar `TOTAL_STEPS` daqui sem criar ciclo (os Steps importam de useWizard).
// O page.tsx usa `persist` para saber qual método de `useWizardPersistence`
// roda ao avançar cada etapa.

export type StepKey =
  | 'abertura' | 'momento' | 'historia' | 'universo'
  | 'construcao' | 'expansoes'

// Chaves dos métodos de persistência (em useWizardPersistence) acionados ao sair
// de cada etapa. Etapas sem coleta de dados (abertura, momento) não persistem.
export type PersistKey =
  | 'historia' | 'universo' | 'construcao' | 'expansoes'

export interface WizardStepMeta {
  key: StepKey
  index: number
  /** Método de persistência rodado ao avançar (undefined = só navega). */
  persist?: PersistKey
  /**
   * Última etapa de dados: depois de persistir, avançar não é `next()` — é ir
   * para o /checkout (onde o criador escolhe o plano e paga). Combina com
   * `persist`: a etapa grava seus dados E redireciona.
   */
  goesToCheckout?: boolean
  /** Telas conversacionais (chat do Ori). */
  conversa?: boolean
}

export const WIZARD_STEPS: WizardStepMeta[] = [
  { key: 'abertura',   index: 0 },
  { key: 'momento',    index: 1, conversa: true },
  { key: 'historia',   index: 2, conversa: true, persist: 'historia' },
  { key: 'universo',   index: 3, conversa: true, persist: 'universo' },
  { key: 'construcao', index: 4, persist: 'construcao' },
  // Fase 3: o Plano saiu do wizard (migrou pro /checkout). Expansões é a última
  // etapa de dados: persiste os add-ons E redireciona pro pagamento.
  { key: 'expansoes',  index: 5, persist: 'expansoes', goesToCheckout: true },
]

// Índice máximo (0-based). 6 telas → 5. Fonte única; useWizard importa daqui.
export const TOTAL_STEPS = WIZARD_STEPS.length - 1

export function stepByIndex(index: number): WizardStepMeta {
  return WIZARD_STEPS[Math.max(0, Math.min(index, TOTAL_STEPS))]
}
