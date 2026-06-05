// Detecta "campos em aberto" de um presente (visão do CRIADOR) e monta a mensagem
// de incentivo. Reutilizável: dashboard (card), preview (Visualizar/Revisar) e ativação.
// Módulo puro (sem imports server/client) — pode ser usado em qualquer lugar.

export interface CamposCheckInput {
  comoConheceram: string | null
  cidadeEncontro: string | null
  marcaZeroData: string | null
  totalFotos: number
  totalMusicas: number
  addonCeuEstelar: boolean
  mapaCeuUrl: string | null
}

// Cada item é um campo importante que, vazio, deixa a experiência incompleta.
export function camposEmAberto(d: CamposCheckInput): string[] {
  const faltam: string[] = []
  if (!d.comoConheceram?.trim()) faltam.push('Como vocês se conheceram')
  if (!d.cidadeEncontro?.trim()) faltam.push('Cidade do encontro')
  if (!d.marcaZeroData) faltam.push('Marco inicial (a data em que tudo começou)')
  if (d.totalFotos === 0) faltam.push('Fotos da galeria')
  if (d.totalMusicas === 0) faltam.push('Playlist do casal')
  if (d.addonCeuEstelar && !d.mapaCeuUrl) faltam.push('Gerar o Céu Estelar')
  return faltam
}

// Mensagem calorosa e personalizada com o nome de quem vai receber.
export function mensagemCamposAberto(nomeDestinatario: string): string {
  const nome = nomeDestinatario?.trim() || 'quem você ama'
  return `Cada detalhe que você preenche deixa a surpresa de ${nome} mais emocionante e pessoal. ` +
    `Vale a pena completar antes de enviar — é o que transforma um presente bonito em uma experiência inesquecível. 💜`
}
