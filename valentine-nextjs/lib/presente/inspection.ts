/**
 * Tipos da etapa de Preview/Inspeção de Dados.
 *
 * O `InspectionReport` descreve a jornada de cada campo nos 4 checkpoints
 * (banco → unlock → ctx → tela). É a fonte da matriz de tráfego mostrada
 * no painel admin e da view amigável do criador.
 *
 * Ver plano: notas/PLANOS/preview-inspecao-dados.md
 */

export type Checkpoint = 'banco' | 'unlock' | 'ctx' | 'tela'

export type FieldStatus =
  | 'ok' // chega íntegro e (quando aplicável) é consumido
  | 'degradado' // chega, mas perde campos (ex.: foto vira só url)
  | 'vazio' // trafega mas chegava '' por bug de chave (corrigido no normalize)
  | 'ausente' // não existe / vazio no banco
  | 'descartado' // existe e chega ao unlock, mas o mapper não surfaça (feature inativa)

export interface FieldJourney {
  campo: string // ex.: "linhaTempo[].titulo"
  origem: string // tabela/coluna de origem
  existeNoBanco: boolean
  chegouAoUnlock: boolean
  chegouAoCtx: boolean
  consumidoPelaTela: boolean
  status: FieldStatus
  observacao?: string // ex.: "corrigido: lê titulo_evento (era m.titulo)"
}

export interface InspectionReport {
  presenteId: string
  universo: string
  statusGeral: 'valido' | 'parcial' | 'invalido'
  contratoOk: boolean // o payload passou no schema Zod? (selo "Contrato OK")
  prontoParaPublicar: boolean // contratoOk E nenhum OBRIGATÓRIO ausente (selo "Pronto p/ publicar")
  errosContrato: string[] // mensagens do Zod quando contratoOk = false
  obrigatorios: FieldJourney[]
  derivados: FieldJourney[]
  entregaveis: FieldJourney[] // os módulos, em nível macro
  ausentes: string[] // campos com status 'ausente'
  geradoEm: string
}

/**
 * Campos OBRIGATÓRIOS para um presente ser publicável — base (todo universo) +
 * extras por universo. Usado pelo `statusGeral`/`prontoParaPublicar`.
 * (R2) Ex.: o universo `musica` exige a playlist; sem ela o presente não fecha.
 * Estender aqui conforme a regra de produto de cada universo.
 */
const OBRIGATORIOS_BASE = ['carta.texto', 'galeria.fotos', 'historia.marcaZero', 'universo.principal']
const OBRIGATORIOS_POR_UNIVERSO: Record<string, string[]> = {
  musica: ['playlist.items'],
}
export function obrigatoriosPara(universo: string): string[] {
  return [...OBRIGATORIOS_BASE, ...(OBRIGATORIOS_POR_UNIVERSO[universo] ?? [])]
}

/**
 * Manifesto estático: quais caminhos do `PresenteContext` cada Tela realmente
 * consome hoje. Derivado por grep `ctx.*` em app/p/[slug]/_components/templates/.
 * Tudo que NÃO está aqui = não é renderizado por nenhuma tela no MVP atual.
 *
 * Atualizar este mapa sempre que uma tela nova passar a ler um campo.
 */
export const TEMPLATE_FIELD_USAGE: Record<string, true> = {
  'criador.nome': true,
  'destinatario.nome': true,
  'universo.principal': true,
  'carta.texto': true,
  'carta.assinatura': true,
  'cartaFinal.texto': true,
  'cartaFinal.assinatura': true,
  'galeria.fotos': true,
  'historia.marcaZero': true,
  'extras.proposta.ativo': true,
  'extras.proposta.texto': true,
}

export function isConsumidoPelaTela(campo: string): boolean {
  return TEMPLATE_FIELD_USAGE[campo] === true
}
