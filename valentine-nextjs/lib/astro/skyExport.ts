/**
 * Conversão do SVG do céu (modo impressão) → PDF vetorial e PNG 300dpi.
 * Server-only (deps nativas/fs). As fontes Cardo (OFL) ficam em lib/astro/fonts
 * e são incluídas no deploy via `outputFileTracingIncludes` (next.config).
 *
 * Decisão do POC: PDF via pdfkit+svg-to-pdfkit exige FUNDO SÓLIDO (gradiente
 * radial não sobrevive) → o renderSkySvg no modo `print` já usa sólido.
 */
import { join } from 'node:path'
import PDFDocument from 'pdfkit'
import SVGtoPDF from 'svg-to-pdfkit'
import { Resvg } from '@resvg/resvg-js'

const FONTS_DIR = join(process.cwd(), 'lib', 'astro', 'fonts')
const CARDO_REGULAR = join(FONTS_DIR, 'Cardo-Regular.ttf')
const CARDO_ITALIC = join(FONTS_DIR, 'Cardo-Italic.ttf')

export function svgToPng(svg: string, widthPx: number): Buffer {
  const resvg = new Resvg(svg, {
    font: { fontFiles: [CARDO_REGULAR, CARDO_ITALIC], defaultFontFamily: 'Cardo', loadSystemFonts: false },
    fitTo: { mode: 'width', value: widthPx },
  })
  return Buffer.from(resvg.render().asPng())
}

export function svgToPdf(svg: string, ptW: number, ptH: number): Promise<Buffer> {
  // svg-to-pdfkit: removendo width/height da raiz (mantendo o viewBox) e passando só
  // `width` em pt, ele escala o viewBox p/ a largura e deriva a altura pelo aspect →
  // preenche a página sem overflow nem sobra (validado no POC; aspect do viewBox == página).
  const noSize = svg.replace(/<svg([^>]*?)\swidth="[^"]*"\s+height="[^"]*"/, '<svg$1')
  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: [ptW, ptH], margin: 0 })
      doc.registerFont('Cardo', CARDO_REGULAR)
      doc.registerFont('Cardo-Italic', CARDO_ITALIC)
      const chunks: Buffer[] = []
      doc.on('data', (c: Buffer) => chunks.push(c))
      doc.on('end', () => resolve(Buffer.concat(chunks)))
      doc.on('error', reject)
      SVGtoPDF(doc, noSize, 0, 0, {
        width: ptW,
        fontCallback: (_family: string, _bold: boolean, italicWanted: boolean) =>
          italicWanted ? 'Cardo-Italic' : 'Cardo',
      })
      doc.end()
    } catch (err) {
      reject(err)
    }
  })
}
