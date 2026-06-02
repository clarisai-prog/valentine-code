// Validações puras da etapa História — extraídas do StepHistoria para serem
// testáveis em isolamento (#6). Sem React, sem efeitos: só lógica de data/string.

import type { MomentoTipo } from '@/lib/presente/wizardtypes'

/** "hoje" em YYYY-MM-DD (UTC). Default dos helpers; injetável nos testes. */
export function hojeISO(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * #6 — O marco zero (quando o casal se conheceu) NÃO pode estar no futuro,
 * EXCETO em pedido de namoro: aí "desde quando se conhecem" pode ser recente e a
 * data de hoje é legítima. A comparação é lexicográfica entre strings ISO
 * (YYYY-MM-DD) — segura porque o formato é zero-padded e ordenável.
 */
export function isMarcoZeroFuturo(
  marcoZeroData: string,
  momentoTipo: MomentoTipo,
  momentoSubtipo: string,
  hoje: string = hojeISO(),
): boolean {
  const namoroException = momentoTipo === 'pedido_especial' && momentoSubtipo === 'namoro'
  return !!marcoZeroData && !namoroException && marcoZeroData > hoje
}

/** Campos que a validação da etapa História inspeciona. */
export interface HistoriaValidavel {
  nome_destinatario: string
  marco_zero_data: string
  momento_tipo: MomentoTipo
  momento_subtipo: string
}

/**
 * Libera o avanço da etapa História: nome do destinatário com ≥ 2 caracteres,
 * marco zero preenchido e não-futuro (#6).
 */
export function isHistoriaValida(data: HistoriaValidavel, hoje: string = hojeISO()): boolean {
  return (
    data.nome_destinatario.trim().length >= 2 &&
    data.marco_zero_data.trim().length > 0 &&
    !isMarcoZeroFuturo(data.marco_zero_data, data.momento_tipo, data.momento_subtipo, hoje)
  )
}
