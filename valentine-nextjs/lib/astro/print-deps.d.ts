// Tipos mínimos p/ pdfkit + svg-to-pdfkit (não publicam .d.ts). Cobre só o
// que lib/astro/skyExport.ts usa.
declare module 'pdfkit' {
  interface PDFDocumentOptions {
    size?: [number, number] | string
    margin?: number
  }
  class PDFDocument {
    constructor(options?: PDFDocumentOptions)
    registerFont(name: string, src: Buffer | string): this
    on(event: 'data', cb: (chunk: Buffer) => void): this
    on(event: 'end', cb: () => void): this
    on(event: 'error', cb: (err: unknown) => void): this
    end(): void
  }
  export default PDFDocument
}

declare module 'svg-to-pdfkit' {
  interface SVGtoPDFOptions {
    width?: number
    height?: number
    fontCallback?: (family: string, bold: boolean, italic: boolean) => string
    [key: string]: unknown
  }
  function SVGtoPDF(doc: unknown, svg: string, x?: number, y?: number, options?: SVGtoPDFOptions): void
  export default SVGtoPDF
}
