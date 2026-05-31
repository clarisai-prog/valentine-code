import { defineConfig } from 'vite'

// base relativo ('./') porque o jogo roda dentro de um <iframe> e em deploy
// estático (jogo.espacoamori.com). Mantém os assets com caminho relativo.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1500, // Phaser é grande; evita warning desnecessário
  },
})
