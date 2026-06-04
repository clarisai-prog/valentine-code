/** Formatos de impressão do mapa de estrelas (300dpi). */

export type PrintFormat = 'a4' | 'a3' | 'poster' | 'quadrado'

export interface FormatSpec {
  label: string
  /** px @300dpi (PNG) */
  pngW: number
  pngH: number
  /** pontos (PDF; 1pt = 1/72") */
  ptW: number
  ptH: number
  /** razão altura/largura */
  aspect: number
}

export const PRINT_FORMATS: Record<PrintFormat, FormatSpec> = {
  a4: { label: 'A4', pngW: 2480, pngH: 3508, ptW: 595.28, ptH: 841.89, aspect: 3508 / 2480 },
  a3: { label: 'A3', pngW: 3508, pngH: 4961, ptW: 841.89, ptH: 1190.55, aspect: 4961 / 3508 },
  poster: { label: 'Pôster 30×40cm', pngW: 3543, pngH: 4724, ptW: 850.39, ptH: 1133.86, aspect: 4724 / 3543 },
  quadrado: { label: 'Quadrado 30cm', pngW: 3543, pngH: 3543, ptW: 850.39, ptH: 850.39, aspect: 1 },
}

export function isPrintFormat(v: string | null): v is PrintFormat {
  return v !== null && v in PRINT_FORMATS
}
