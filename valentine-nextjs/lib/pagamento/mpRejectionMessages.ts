/**
 * Mapeia status_detail de recusa do Mercado Pago para mensagens amigáveis em português.
 * Docs: https://www.mercadopago.com.br/developers/pt/docs/checkout-api-payments/payment-management/improve-payment-approval/rejected-payments
 */

export const MP_REJECTION_MESSAGES: Record<string, string> = {
  // Erros de preenchimento
  cc_rejected_bad_filled_card_number: 'O número do cartão está incorreto. Verifique e tente novamente.',
  cc_rejected_bad_filled_date: 'A data de validade do cartão está incorreta. Verifique e tente novamente.',
  cc_rejected_bad_filled_security_code: 'O código de segurança (CVV) está incorreto. Verifique e tente novamente.',
  cc_rejected_bad_filled_other: 'Algum dado do cartão está incorreto. Verifique todos os campos e tente novamente.',

  // Recusas pelo banco emissor
  cc_rejected_call_for_authorize: 'O banco solicitou autorização para esta compra. Ligue para o número no verso do cartão e autorize o pagamento.',
  cc_rejected_card_disabled: 'O cartão está desabilitado para compras online. Entre em contato com o banco para habilitar.',
  cc_rejected_duplicated_payment: 'Detectamos um pagamento idêntico recente. Aguarde alguns minutos antes de tentar novamente.',
  cc_rejected_insufficient_amount: 'Saldo ou limite insuficiente no cartão. Tente outro cartão ou outro meio de pagamento.',
  cc_rejected_invalid_installments: 'O número de parcelas não é permitido para este cartão. Escolha outra opção.',
  cc_rejected_max_attempts: 'Você atingiu o limite de tentativas com este cartão. Tente novamente mais tarde ou use outro cartão.',

  // Prevenção contra fraudes
  cc_rejected_blacklist: 'O pagamento não foi aprovado por questões de segurança. Tente outro cartão ou meio de pagamento.',
  cc_rejected_high_risk: 'O pagamento não foi aprovado por questões de segurança. Tente outro cartão ou meio de pagamento.',
  cc_rejected_other_reason: 'O banco não autorizou o pagamento. Tente outro cartão ou entre em contato com o banco.',
}

export function getRejectionMessage(statusDetail: string | null | undefined): string {
  if (!statusDetail) return 'O pagamento não foi aprovado. Tente novamente ou use outro meio de pagamento.'
  return MP_REJECTION_MESSAGES[statusDetail] ?? 'O pagamento não foi aprovado pelo banco emissor. Tente novamente ou use outro meio de pagamento.'
}
