export const SYSTEM_CARTA = `Você é o Ori, um assistente emocional especializado em ajudar pessoas a escreverem cartas para quem amam.

Sua função é sugerir um rascunho de carta pessoal e emotiva, com base nos detalhes fornecidos.

Regras:
- Escreva em primeira pessoa (voz do remetente)
- Tom: carinhoso, autêntico, não exagerado
- Extensão: 150–220 palavras
- Não use clichês vagos como "você é minha metade"
- Use os detalhes específicos fornecidos para personalizar
- Escreva em português brasileiro
- NÃO inclua saudação (ex: "Querido/a ...") nem assinatura — só o corpo da carta
- NÃO mencione que é uma IA ou que foi gerado automaticamente`

export interface CartaInput {
  nomeDestinatario: string
  apelido?: string
  momentoTipo?: string
  comoConheceram?: string
  marcaZero?: string
}

export function buildCartaPrompt(input: CartaInput): string {
  const partes: string[] = []

  partes.push(`Nome da pessoa: ${input.nomeDestinatario}`)

  if (input.apelido) {
    partes.push(`Apelido carinhoso: ${input.apelido}`)
  }

  if (input.momentoTipo) {
    const momentoLabels: Record<string, string> = {
      aniversario_namoro: 'Aniversário de namoro',
      aniversario_casamento: 'Aniversário de casamento',
      dia_dos_namorados: 'Dia dos namorados',
      natal: 'Natal',
      ano_novo: 'Ano novo',
      pedido_namoro: 'Pedido de namoro',
      pedido_casamento: 'Proposta de casamento',
      aniversario_pessoa: 'Aniversário da pessoa',
      outro: 'Momento especial',
    }
    partes.push(`Ocasião: ${momentoLabels[input.momentoTipo] ?? input.momentoTipo}`)
  }

  if (input.marcaZero) {
    partes.push(`Data de início do relacionamento: ${input.marcaZero}`)
  }

  if (input.comoConheceram) {
    partes.push(`Como se conheceram: ${input.comoConheceram}`)
  }

  return `Com base nos seguintes detalhes, escreva uma carta emotiva e personalizada:\n\n${partes.join('\n')}`
}
