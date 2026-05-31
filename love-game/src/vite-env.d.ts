interface ImportMetaEnv {
  /** Origin do app pai (Espaço AmOri) que recebe o postMessage do jogo. */
  readonly VITE_PARENT_ORIGIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
